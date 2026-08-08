import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return await getSession(token || '')
}

// GET - list gallery items (optionally filter by type: image | video)
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')

  const where: any = {}
  if (type) where.type = type

  const items = await (db as any).galleryItem.findMany({
    where,
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  })

  return NextResponse.json({ items })
}

// POST - create/update/delete gallery item
export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  if (!(db as any).galleryItem) {
    return NextResponse.json({ error: 'النظام قيد التحديث. أعد تشغيل الخادم.' }, { status: 503 })
  }

  const { action, id, data } = await req.json()

  try {
    if (action === 'create') {
      const item = await (db as any).galleryItem.create({ data })
      return NextResponse.json({ success: true, item })
    }
    if (action === 'update' && id) {
      const item = await (db as any).galleryItem.update({ where: { id }, data })
      return NextResponse.json({ success: true, item })
    }
    if (action === 'delete' && id) {
      await (db as any).galleryItem.delete({ where: { id } })
      return NextResponse.json({ success: true })
    }
    if (action === 'toggle' && id) {
      const item = await (db as any).galleryItem.findUnique({ where: { id } })
      if (!item) return NextResponse.json({ error: 'غير موجود' }, { status: 404 })
      const updated = await (db as any).galleryItem.update({ where: { id }, data: { active: !item.active } })
      return NextResponse.json({ success: true, item: updated })
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
  } catch (e: any) {
    console.error('[gallery] error:', e)
    return NextResponse.json({ error: e?.message || 'فشلت العملية' }, { status: 500 })
  }
}
