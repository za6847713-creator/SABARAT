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

  try {
    const blocks = (db as any).mediaBlock
      ? await (db as any).mediaBlock.findMany({ orderBy: [{ position: 'asc' }, { order: 'asc' }] })
      : []
    return NextResponse.json({ blocks })
  } catch (e) {
    return NextResponse.json({ blocks: [] })
  }
}

export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  if (!(db as any).mediaBlock) {
    return NextResponse.json({ error: 'النظام قيد التحديث. أعد تشغيل الخادم.' }, { status: 503 })
  }

  const { action, id, data } = await req.json()

  if (action === 'create') {
    const b = await (db as any).mediaBlock.create({ data })
    return NextResponse.json({ success: true, block: b })
  }
  if (action === 'update' && id) {
    const b = await (db as any).mediaBlock.update({ where: { id }, data })
    return NextResponse.json({ success: true, block: b })
  }
  if (action === 'delete' && id) {
    await (db as any).mediaBlock.delete({ where: { id } })
    return NextResponse.json({ success: true })
  }
  if (action === 'toggle' && id) {
    const b = await (db as any).mediaBlock.findUnique({ where: { id } })
    if (!b) return NextResponse.json({ error: 'غير موجود' }, { status: 404 })
    const updated = await (db as any).mediaBlock.update({ where: { id }, data: { active: !b.active } })
    return NextResponse.json({ success: true, block: updated })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}
