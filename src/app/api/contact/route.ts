import { NextRequest, NextResponse } from 'next/server';
import { sendContactMessageEmail } from '@/lib/mail';
import { z } from 'zod';

const contactSchema = z.object({ name: z.string().trim().min(1).max(100), email: z.string().trim().email().max(254), phone: z.string().trim().max(30).optional(), subject: z.string().trim().max(150).optional(), message: z.string().trim().min(1).max(5000) });

export async function POST(req: NextRequest) {
  try {
    const parsed = contactSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'يرجى مراجعة بيانات الرسالة' }, { status: 400 });
    const { name, email, phone, subject, message } = parsed.data;

    const emailResult = await sendContactMessageEmail({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : undefined,
      subject: subject ? subject.trim() : 'استفسار عام',
      message: message.trim(),
    });

    if (!emailResult.success) {
      console.error('[Contact API] Failed to send email:', emailResult.error);
      return NextResponse.json(
        { error: emailResult.error || 'تعذر إرسال الرسالة حالياً، يرجى المحاولة لاحقاً أو التواصل عبر واتساب.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'تم استلام رسالتك وإرسالها بنجاح إلى فريق الدعم.',
      simulated: emailResult.simulated,
    });
  } catch (error) {
    console.error('[Contact API] Internal error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع أثناء معالجة الطلب.' },
      { status: 500 }
    );
  }
}
