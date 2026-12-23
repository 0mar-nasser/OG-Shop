import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { setSessionCookie, verifyPassword } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(6).max(128),
  rememberMe: z.boolean().optional().default(true),
});

export async function POST(request: NextRequest) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'بيانات تسجيل الدخول غير صحيحة' }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !user.password || !(await verifyPassword(parsed.data.password, user.password))) {
    return NextResponse.json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }, { status: 401 });
  }

  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, avatar: user.avatar, role: user.role, createdAt: user.createdAt } });
  setSessionCookie(response, { userId: user.id, email: user.email, role: user.role }, parsed.data.rememberMe);
  return response;
}
