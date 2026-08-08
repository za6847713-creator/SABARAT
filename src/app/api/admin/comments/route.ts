import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return await getSession(token || '')
}

// GET - list all comments
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const comments = await db.comment.findMany({ orderBy: { createdAt: 'desc' } })

  // Stealth mode: hide super admin's identity from regular admins
  // If the logged-in user is NOT super, mask the super admin's username
  const sanitizedComments = comments.map(c => {
    if (session.role !== 'super') {
      return {
        ...c,
        preApprovedBy: c.preApprovedBy ? 'مدير' : null,
        approvedBy: c.approvedBy ? 'الإدارة' : null,
      }
    }
    return c
  })

  return NextResponse.json({ comments: sanitizedComments })
}

// PATCH - approve/reject/delete
// - Regular admin: can only "pre_approve" (status: pre_approved)
// - Super admin: can "approve" (publish) or "reject"
export async function PATCH(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { id, action } = await req.json()
  if (!id || !action) return NextResponse.json({ error: 'مطلوب' }, { status: 400 })

  // === Permission rules ===
  // - "pre_approve": regular admin OR super admin (sets status to pre_approved)
  // - "approve": ONLY super admin (publishes comment - visible to public)
  // - "reject": either regular or super admin
  // - "delete": only super admin (or regular admin can delete their own pre-approval?)

  if (action === 'approve') {
    if (session.role !== 'super') {
      return NextResponse.json({
        error: 'فقط السلطة العليا يمكنها نشر التعليقات نهائياً. يمكنك الموافقة المبدئية فقط.'
      }, { status: 403 })
    }
    await db.comment.update({
      where: { id },
      data: { status: 'approved', approvedBy: session.username },
    })
  } else if (action === 'pre_approve') {
    if (session.role !== 'super' && session.role !== 'user') {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 403 })
    }
    // If super admin pre-approves, also auto-approve
    if (session.role === 'super') {
      await db.comment.update({
        where: { id },
        data: { status: 'approved', preApprovedBy: session.username, approvedBy: session.username },
      })
    } else {
      await db.comment.update({
        where: { id },
        data: { status: 'pre_approved', preApprovedBy: session.username },
      })
    }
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
