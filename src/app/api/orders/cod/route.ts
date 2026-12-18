import { NextRequest, NextResponse } from 'next/server';
import { createCodOrder } from '@/lib/orders';
import { z } from 'zod';
import { getSession } from '@/lib/auth';

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(100), customerEmail: z.string().trim().email().max(254).optional().or(z.literal('')),
  customerPhone: z.string().trim().min(5).max(30), address: z.string().trim().min(2).max(300).optional(), city: z.string().trim().max(100).optional(),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(50), size: z.string().max(50).optional(), color: z.string().max(80).optional() })).min(1).max(50), couponCode: z.string().trim().max(40).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً لإتمام الطلب.' }, { status: 401 });
    const parsed = orderSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'بيانات الطلب غير صحيحة' }, { status: 400 });
    const { customerName, customerEmail, customerPhone, address, city, items, couponCode } = parsed.data;

    const email = (customerEmail && customerEmail.trim()) || `${customerPhone}@raqi-store.com`;

    const { order } = await createCodOrder({
      customerName,
      customerEmail: email,
      customerPhone,
      addressDetails: {
        city: city || 'دبي',
        street: address || 'العنوان المسجل',
      },
      items,
      couponCode,
      userId: session.userId === 'env-admin' ? undefined : session.userId,
      paymentMethod: 'COD',
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      order,
    });
  } catch (error: any) {
    console.error('[API /api/orders/cod] Error creating COD order:', error);
    return NextResponse.json(
      {
        error: error.message || 'حدث خطأ أثناء تسجيل الطلب. يرجى المحاولة مرة أخرى.',
      },
      { status: 500 }
    );
  }
}
