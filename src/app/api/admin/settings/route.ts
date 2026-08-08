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

  const settings = await db.setting.findMany()
  const stats = await db.stat.findMany()
  return NextResponse.json({ settings, stats })
}

export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { settings, stats } = await req.json()

  try {
    if (settings) {
      for (const [key, value] of Object.entries(settings)) {
        await db.setting.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        })
      }
    }

    if (stats) {
      for (const stat of stats) {
        await db.stat.upsert({
          where: { key: stat.key },
          update: { value: stat.value, label: stat.label, icon: stat.icon },
          create: stat,
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (e: any) {
    console.error('[settings] error:', e)
    return NextResponse.json({ error: e?.message || 'فشل الحفظ' }, { status: 500 })
  }
}
