import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return getSession(token || '')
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

  // إبطال الكاش لعرض التغييرات (الشعار، النصوص، إلخ) فوراً
  revalidatePath('/')
  revalidatePath('/gallery')
  revalidatePath('/videos')
  revalidatePath('/services')
  revalidatePath('/contact')
  revalidatePath('/testimonials')
  revalidatePath('/case-study')
  revalidatePath('/comments')
  revalidatePath('/api/public')

  return NextResponse.json({ success: true })
}
