import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, service, message } = body

    if (!name || !phone || !service || !message) {
      return NextResponse.json({ error: 'يرجى تعبئة جميع الحقول' }, { status: 400 })
    }

    const msg = await db.message.create({
      data: { name, phone, service, message, status: 'new' },
    })

    // Auto-reply message
    const autoReply = `شكراً ${name}! 🌟\n\n`
      + `تم استلام رسالتك بنجاح. لديك اهتمام بخدمة: ${service}\n\n`
      + `سيتواصل معك فريق سبرت خلال 24 ساعة على الرقم: ${phone}\n\n`
      + `خطوات التواصل:\n`
      + `1. سيتصل بك مستشار خلال 24 ساعة\n`
      + `2. سنناقش تفاصيل مشروعك\n`
      + `3. سنرسل لك عرض سعر مفصل\n`
      + `4. نبدأ التنفيذ فور الموافقة\n\n`
      + `للتواصل الفوري على واتساب: استخدم زر الواتساب في الأسفل\n`
      + `أو راسلنا على: info@spert.sa\n\n`
      + `نتطلع لشراكة ناجحة معك! 🚀`

    return NextResponse.json({ success: true, message: msg, autoReply })
  } catch (e) {
    console.error('Contact error:', e)
    return NextResponse.json({ error: 'خطأ في إرسال الرسالة' }, { status: 500 })
  }
}
