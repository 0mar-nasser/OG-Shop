import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { setSessionCookie, verifyPassword } from '@/lib/auth';

const attempts = new Map<string, { count: number; resetAt: number }>();
const schema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(6).max(128), rememberMe: z.boolean().optional().default(true) });

function isRateLimited(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  current.count += 1;
  return current.count > 5;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (isRateLimited(ip)) return NextResponse.json({ error: 'محاولات دخول كثيرة، حاول لاحقاً' }, { status: 429 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'بيانات الدخول غير صحيحة' }, { status: 400 });

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  const configuredEmail = (process.env.ADMIN_EMAIL || 'admin@ecommerce.com').toLowerCase();
  const validEmail = user?.role === 'ADMIN' ? user.email === email : email === configuredEmail;
  const validPassword = user?.role === 'ADMIN' && user.password
    ? await verifyPassword(parsed.data.password, user.password)
    : Boolean(process.env.ADMIN_PASSWORD_HASH && await verifyPassword(parsed.data.password, process.env.ADMIN_PASSWORD_HASH));
  const legacySecretAllowed = !process.env.ADMIN_PASSWORD_HASH && Boolean(process.env.ADMIN_SECRET) && parsed.data.password === process.env.ADMIN_SECRET;

  if (!validEmail || (!validPassword && !legacySecretAllowed)) return NextResponse.json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }, { status: 401 });
  attempts.delete(ip);
  const userId = user?.role === 'ADMIN' ? user.id : 'env-admin';
  const response = NextResponse.json({ success: true, user: { id: userId, name: user?.name || 'مدير المتجر', email, role: 'ADMIN' } });
  setSessionCookie(response, { userId, email, role: 'ADMIN' }, parsed.data.rememberMe);
  return response;
}
