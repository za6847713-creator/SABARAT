import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import crypto from 'crypto'

// GET - returns EMPTY array publicly (privacy: users don't see others' comments)
// Each user sees only their own comments (stored in their localStorage)
export async function GET() {
  try {
    // For privacy: return empty array - users see only their own comments from localStorage
    return NextResponse.json({ comments: [] })
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

// POST - submit a new comment (pending approval)
// Returns the created comment so the user can see it locally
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

    // Generate a unique user token for this browser (anonymous identification)
    const userToken = crypto.randomBytes(16).toString('hex')

    const comment = await db.comment.create({
      data: {
        name: name.trim(),
        message: message.trim(),
        status: 'pending',
      },
    })

    return NextResponse.json({
      success: true,
      message: 'تم استلام تعليقك! سيظهر لك أدناه. الإدارة ستراجعه قريباً. 🌟',
      comment: {
        id: comment.id,
        name: comment.name,
        message: comment.message,
        status: comment.status,
        createdAt: comment.createdAt,
      },
      userToken, // client stores this to identify their own comments
    })
  } catch (e) {
    console.error('Comment submit error:', e)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
