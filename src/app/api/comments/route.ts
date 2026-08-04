import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - fetch approved comments
export async function GET() {
  try {
    const comments = await db.comment.findMany({
      where: { status: 'approved' },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return NextResponse.json({ comments })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// POST - submit a new comment (pending approval)
export async function POST(req: NextRequest) {
  try {
    const { name, message } = await req.json()
    if (!name || !message) {
      return NextResponse.json({ error: 'الاسم والرسالة مطلوبة' }, { status: 400 })
    }
    if (message.length < 3 || message.length > 500) {
      return NextResponse.json({ error: 'الرسالة يجب أن تكون بين 3 و 500 حرف' }, { status: 400 })
    }
    if (name.length < 2 || name.length > 50) {
      return NextResponse.json({ error: 'الاسم يجب أن يكون بين 2 و 50 حرف' }, { status: 400 })
    }

    const comment = await db.comment.create({
      data: {
        name: name.trim(),
        message: message.trim(),
        status: 'pending',
      },
    })

    return NextResponse.json({
      success: true,
      message: 'تم استلام تعليقك! سيظهر بعد موافقة الإدارة. 🌟',
    })
  } catch (e) {
    console.error('Comment submit error:', e)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
