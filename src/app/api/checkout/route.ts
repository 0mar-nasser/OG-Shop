import { NextRequest, NextResponse } from 'next/server';
import { stripe, toStripeAmount } from '@/lib/stripe';
import { createPendingOrder, attachStripeSessionToOrder } from '@/lib/orders';
import { getSession } from '@/lib/auth';
import { z } from 'zod';
import Stripe from 'stripe';

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(100), customerEmail: z.string().trim().email().max(254).optional().or(z.literal('')),
  customerPhone: z.string().trim().min(5).max(30), address: z.string().trim().min(2).max(300).optional(), city: z.string().trim().max(100).optional(),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(50), size: z.string().max(50).optional(), color: z.string().max(80).optional() })).min(1).max(50), couponCode: z.string().trim().max(40).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً لإتمام الطلب.' }, { status: 401 });
    const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'بيانات الطلب غير صحيحة' }, { status: 400 });
    const { customerName, customerEmail, customerPhone, address, city, items, couponCode } = parsed.data;

    const email = (customerEmail && customerEmail.trim()) || `customer-${Date.now()}@example.com`;

    // 2. Create pending order with server-verified prices and totals
    const { order, validatedItems, totals } = await createPendingOrder({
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
      paymentMethod: 'STRIPE',
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // 3. Build line items for Stripe Checkout
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = validatedItems.map((item) => {
      // If there is a discount on the order, apply proportional unit discount or display raw unit price
      const unitAmountInAed = item.price;
      return {
        price_data: {
          currency: 'aed',
          product_data: {
            name: item.name,
            images: item.image && item.image.startsWith('http') ? [item.image] : undefined,
            description: `المقاس: ${item.size} | اللون: ${item.color}`,
          },
          unit_amount: toStripeAmount(unitAmountInAed),
        },
        quantity: item.quantity,
      };
    });

    // Add shipping fee if applicable
    if (totals.shipping > 0) {
      lineItems.push({
        price_data: {
          currency: 'aed',
          product_data: {
            name: 'رسوم الشحن والتوصيل السريع',
            description: 'توصيل لباب المنزل (3-5 أيام عمل)',
          },
          unit_amount: toStripeAmount(totals.shipping),
        },
        quantity: 1,
      });
    }

    // 4. Create Stripe Checkout Session
    const stripeSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: email,
      client_reference_id: order.id,
      line_items: lineItems,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/cancel`,
    });

    if (!stripeSession.url) {
      throw new Error('Failed to generate Stripe Checkout URL');
    }

    // 5. Save session ID to order
    await attachStripeSessionToOrder(order.id, stripeSession.id);

    console.log(`[Stripe Checkout] Created session ${stripeSession.id} for order ${order.orderNumber}`);

    return NextResponse.json({
      url: stripeSession.url,
      orderId: order.id,
      orderNumber: order.orderNumber,
    });
  } catch (error: any) {
    console.error('[API /api/checkout] Error creating checkout session:', error);
    return NextResponse.json(
      {
        error: error.message || 'حدث خطأ أثناء إنشاء جلسة الدفع. يرجى المحاولة مرة أخرى.',
      },
      { status: 500 }
    );
  }
}
