import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return await getSession(token || '')
}

export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const services = await db.service.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json({ services })
}

export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { action, id, data } = await req.json()

  if (action === 'create') {
    const svc = await db.service.create({ data: { ...data } })
    return NextResponse.json({ success: true, service: svc })
  }

  if (action === 'update' && id) {
    const svc = await db.service.update({ where: { id }, data })
    return NextResponse.json({ success: true, service: svc })
  }

  if (action === 'delete' && id) {
    await db.service.delete({ where: { id } })
    return NextResponse.json({ success: true })
  }

  if (action === 'toggle' && id) {
    const svc = await db.service.findUnique({ where: { id } })
    if (!svc) return NextResponse.json({ error: 'غير موجود' }, { status: 404 })
    const updated = await db.service.update({ where: { id }, data: { active: !svc.active } })
    return NextResponse.json({ success: true, service: updated })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}
