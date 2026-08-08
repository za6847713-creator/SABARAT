import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return await getSession(token || '')
}

// GET - list all AI responses (with pagination for performance)
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''

  const where: any = {}
  if (search) where.keyword = { contains: search }
  if (category) where.category = category

  const responses = await db.chatbotResponse.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
  })

  const categories = await db.chatbotResponse.findMany({
    select: { category: true },
    distinct: ['category'],
  })

  return NextResponse.json({
    responses,
    categories: categories.map(c => c.category),
    total: responses.length,
  })
}

// POST - create/update/delete AI response
export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { action, id, data } = await req.json()

  if (action === 'create') {
    try {
      const r = await db.chatbotResponse.create({ data })
      return NextResponse.json({ success: true, response: r })
    } catch (e: any) {
      if (e.code === 'P2002') {
        return NextResponse.json({ error: 'هذه الكلمة المفتاحية موجودة بالفعل' }, { status: 400 })
      }
      throw e
    }
  }
  if (action === 'update' && id) {
    try {
      const r = await db.chatbotResponse.update({ where: { id }, data })
      return NextResponse.json({ success: true, response: r })
    } catch (e: any) {
      if (e.code === 'P2002') {
        return NextResponse.json({ error: 'هذه الكلمة المفتاحية موجودة بالفعل' }, { status: 400 })
      }
      throw e
    }
  }
  if (action === 'delete' && id) {
    await db.chatbotResponse.delete({ where: { id } })
    return NextResponse.json({ success: true })
  }
  if (action === 'bulk_delete' && data.ids) {
    await db.chatbotResponse.deleteMany({ where: { id: { in: data.ids } } })
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 })
}
