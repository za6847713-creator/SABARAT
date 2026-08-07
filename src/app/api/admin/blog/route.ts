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

  const posts = await db.blogPost.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ posts })
}

export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { action, id, data } = await req.json()

  if (action === 'create') {
    const p = await db.blogPost.create({ data })
    return NextResponse.json({ success: true, post: p })
  }

  if (action === 'update' && id) {
    const p = await db.blogPost.update({ where: { id }, data })
    return NextResponse.json({ success: true, post: p })
  }

  if (action === 'delete' && id) {
    await db.blogPost.delete({ where: { id } })
    return NextResponse.json({ success: true })
  }

  if (action === 'toggle' && id) {
    const p = await db.blogPost.findUnique({ where: { id } })
    if (!p) return NextResponse.json({ error: 'غير موجود' }, { status: 404 })
    const updated = await db.blogPost.update({ where: { id }, data: { published: !p.published } })
    return NextResponse.json({ success: true, post: updated })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}
