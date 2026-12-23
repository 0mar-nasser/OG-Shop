import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null }, { status: 401 });
  if (session.userId === 'env-admin' && session.role === 'ADMIN') {
    return NextResponse.json({ user: { id: session.userId, name: 'مدير المتجر', email: session.email, role: 'ADMIN' } });
  }
  const user = await prisma.user.findUnique({ where: { id: session.userId }, select: { id: true, name: true, email: true, phone: true, avatar: true, role: true, createdAt: true } });
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user });
}
