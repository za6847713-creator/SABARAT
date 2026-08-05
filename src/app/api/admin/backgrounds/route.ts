import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  return getSession(token || '')
}

// GET - list all section backgrounds
export async function GET(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const bgs = await db.sectionBackground.findMany()
  return NextResponse.json({ backgrounds: bgs })
}

// POST - update section background
export async function POST(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { sectionKey, bgImage, bgColor, textColor, overlay } = await req.json()
  if (!sectionKey) return NextResponse.json({ error: 'sectionKey required' }, { status: 400 })

  const bg = await db.sectionBackground.upsert({
    where: { sectionKey },
    update: {
      bgImage: bgImage ?? null,
      bgColor: bgColor ?? null,
      textColor: textColor ?? null,
      overlay: overlay ?? null,
    },
    create: {
      sectionKey,
      bgImage: bgImage ?? null,
      bgColor: bgColor ?? null,
      textColor: textColor ?? null,
      overlay: overlay ?? null,
    },
  })

  // إبطال الكاش لعرض الخلفية الجديدة فوراً
  revalidatePath('/')
  revalidatePath('/gallery')
  revalidatePath('/videos')
  revalidatePath('/contact')
  revalidatePath('/testimonials')
  revalidatePath('/case-study')
  revalidatePath('/comments')
  revalidatePath('/api/public')

  return NextResponse.json({ success: true, background: bg })
}

// DELETE - reset section background to default
export async function DELETE(req: NextRequest) {
  const session = await checkAuth(req)
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const sectionKey = searchParams.get('sectionKey')
  if (!sectionKey) return NextResponse.json({ error: 'sectionKey required' }, { status: 400 })

  await db.sectionBackground.deleteMany({ where: { sectionKey } })

  // إبطال الكاش
  revalidatePath('/')
  revalidatePath('/api/public')

  return NextResponse.json({ success: true })
}
