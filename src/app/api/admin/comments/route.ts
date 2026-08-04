import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return getSession(token || '')
}

// GET - list all comments (any auth level)
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const comments = await db.comment.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ comments })
}

// PATCH - approve/reject/delete (only super admin can approve)
export async function PATCH(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { id, action } = await req.json()
  if (!id || !action) return NextResponse.json({ error: 'مطلوب' }, { status: 400 })

  // Only super admin can approve/reject comments
  if (session.role !== 'super') {
    return NextResponse.json({ error: 'السلطة الأعلى فقط يمكنها الموافقة على التعليقات' }, { status: 403 })
  }

  if (action === 'approve') {
    await db.comment.update({
      where: { id },
      data: { status: 'approved', approvedBy: session.username },
    })
  } else if (action === 'reject') {
    await db.comment.update({
      where: { id },
      data: { status: 'rejected', approvedBy: session.username },
    })
  } else if (action === 'delete') {
    await db.comment.delete({ where: { id } })
  } else {
    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
  }

  return NextResponse.json({ success: true })
}
