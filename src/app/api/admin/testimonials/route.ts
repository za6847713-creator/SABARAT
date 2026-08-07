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

  const testimonials = await db.testimonial.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ testimonials })
}

export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { action, id, data } = await req.json()

  if (action === 'create') {
    const t = await db.testimonial.create({ data })
    return NextResponse.json({ success: true, testimonial: t })
  }

  if (action === 'update' && id) {
    const t = await db.testimonial.update({ where: { id }, data })
    return NextResponse.json({ success: true, testimonial: t })
  }

  if (action === 'delete' && id) {
    await db.testimonial.delete({ where: { id } })
    return NextResponse.json({ success: true })
  }

  if (action === 'toggle' && id) {
    const t = await db.testimonial.findUnique({ where: { id } })
    if (!t) return NextResponse.json({ error: 'غير موجود' }, { status: 404 })
    const updated = await db.testimonial.update({ where: { id }, data: { active: !t.active } })
    return NextResponse.json({ success: true, testimonial: updated })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}
