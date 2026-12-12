import { cookies } from 'next/headers';
import { createHmac, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Role } from '@prisma/client';

const scrypt = promisify(nodeScrypt);
export const AUTH_COOKIE_NAME = 'og_upgrade_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export interface AuthSession {
  userId: string;
  email: string;
  role: Role;
  exp: number;
}

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET || process.env.ADMIN_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET (or ADMIN_SECRET during local transition) must be configured with at least 16 characters');
  }
  return secret;
}

function sign(value: string) {
  return createHmac('sha256', getAuthSecret()).update(value).digest('base64url');
}

export function createSessionToken(session: Omit<AuthSession, 'exp'>, rememberMe = true) {
  const payload: AuthSession = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + (rememberMe ? SESSION_TTL_SECONDS : 60 * 60 * 8),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token: string | undefined): AuthSession | null {
  if (!token) return null;
  const [encoded, signature] = token.split('.');
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString()) as AuthSession;
    if (!payload.userId || !payload.email || !payload.role || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function getAdminSession() {
  const session = await getSession();
  return session?.role === 'ADMIN' ? session : null;
}

export function setSessionCookie(response: { cookies: { set: (name: string, value: string, options: Record<string, unknown>) => void } }, session: Omit<AuthSession, 'exp'>, rememberMe = true) {
  response.cookies.set(AUTH_COOKIE_NAME, createSessionToken(session, rememberMe), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: rememberMe ? SESSION_TTL_SECONDS : 60 * 60 * 8,
  });
}

export function clearSessionCookie(response: { cookies: { set: (name: string, value: string, options: Record<string, unknown>) => void } }) {
  response.cookies.set(AUTH_COOKIE_NAME, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt:${salt}:${derivedKey.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string | null | undefined) {
  if (!storedHash?.startsWith('scrypt:')) return false;
  const [, salt, storedKey] = storedHash.split(':');
  if (!salt || !storedKey) return false;
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  const expected = Buffer.from(storedKey, 'hex');
  return expected.length === derivedKey.length && timingSafeEqual(expected, derivedKey);
}

