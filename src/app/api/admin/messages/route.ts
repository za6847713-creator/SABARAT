import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return await getSession(token || '')
}

// GET /api/admin/messages - list all messages
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const messages = await db.message.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ messages })
}

// PATCH /api/admin/messages - update status or delete
export async function PATCH(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { id, status, action } = await req.json()
  if (!id) return NextResponse.json({ error: 'معرف مطلوب' }, { status: 400 })

  if (action === 'delete') {
    await db.message.delete({ where: { id } })
    return NextResponse.json({ success: true })
  }

  if (status) {
    const updated = await db.message.update({ where: { id }, data: { status } })
    return NextResponse.json({ success: true, message: updated })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}
