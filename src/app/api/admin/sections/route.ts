import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return await getSession(token || '')
}

// GET - list all custom sections
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const sections = await db.customSection.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json({ sections })
}

// POST - create/update/delete custom section
export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { action, id, data } = await req.json()

  if (action === 'create') {
    const s = await db.customSection.create({ data })
    return NextResponse.json({ success: true, section: s })
  }
  if (action === 'update' && id) {
    const s = await db.customSection.update({ where: { id }, data })
    return NextResponse.json({ success: true, section: s })
  }
  if (action === 'delete' && id) {
    await db.customSection.delete({ where: { id } })
    return NextResponse.json({ success: true })
  }
  if (action === 'toggle' && id) {
    const s = await db.customSection.findUnique({ where: { id } })
    if (!s) return NextResponse.json({ error: 'غير موجود' }, { status: 404 })
    const updated = await db.customSection.update({ where: { id }, data: { active: !s.active } })
    return NextResponse.json({ success: true, section: updated })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}
