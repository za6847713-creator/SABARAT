import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return await getSession(token || '')
}

// GET - fetch service detail by serviceId
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const serviceId = searchParams.get('serviceId')

  if (!serviceId) {
    // Return all services + their details
    const services = await db.service.findMany({ orderBy: { order: 'asc' } })
    let details: any[] = []
    try {
      details = await (db as any).serviceDetail.findMany()
    } catch (e) {}
    return NextResponse.json({ services, details })
  }

  let detail = null
  try {
    detail = await (db as any).serviceDetail.findUnique({ where: { serviceId } })
  } catch (e) {}

  return NextResponse.json({ detail })
}

// POST - create or update service detail
export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  if (!(db as any).serviceDetail) {
    return NextResponse.json({ error: 'النظام قيد التحديث' }, { status: 503 })
  }

  const body = await req.json()
  const { serviceId, ...data } = body

  if (!serviceId) {
    return NextResponse.json({ error: 'serviceId مطلوب' }, { status: 400 })
  }

  // Stringify JSON fields
  const fieldsToJSON = ['features', 'process', 'portfolio', 'faqs']
  const cleanData: any = {}
  for (const [key, value] of Object.entries(data)) {
    if (fieldsToJSON.includes(key) && Array.isArray(value)) {
      cleanData[key] = JSON.stringify(value)
    } else if (typeof value === 'string') {
      cleanData[key] = value || null
    } else {
      cleanData[key] = value
    }
  }

  try {
    const existing = await (db as any).serviceDetail.findUnique({ where: { serviceId } })
    if (existing) {
      const updated = await (db as any).serviceDetail.update({
        where: { serviceId },
        data: cleanData,
      })
      return NextResponse.json({ success: true, detail: updated })
    } else {
      const created = await (db as any).serviceDetail.create({
        data: { serviceId, ...cleanData },
      })
      return NextResponse.json({ success: true, detail: created })
    }
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'فشل' }, { status: 500 })
  }
}
