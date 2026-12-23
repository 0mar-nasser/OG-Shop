import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { hashPassword, setSessionCookie } from '@/lib/auth';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  phone: z.string().trim().max(30).optional(),
});

export async function POST(request: NextRequest) {
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'يرجى إدخال بيانات صحيحة وكلمة مرور من 8 أحرف على الأقل' }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return NextResponse.json({ error: 'هذا البريد الإلكتروني مستخدم بالفعل' }, { status: 409 });

  const user = await prisma.user.create({
    data: { name: parsed.data.name, email, password: await hashPassword(parsed.data.password), phone: parsed.data.phone || null },
  });
  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt } }, { status: 201 });
  setSessionCookie(response, { userId: user.id, email: user.email, role: user.role });
  return response;
}
