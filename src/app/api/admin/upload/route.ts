import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'

export async function POST(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  const session = getSession(token || '')
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    if (!file) return NextResponse.json({ error: 'لا يوجد ملف' }, { status: 400 })

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: 'نوع الملف غير مدعوم' }, { status: 400 })
    }

    const isVideo = file.type.startsWith('video/')
    const dir = isVideo ? 'videos' : 'images'
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', dir)
    await mkdir(uploadDir, { recursive: true })

    const ext = file.name.split('.').pop() || (isVideo ? 'mp4' : 'jpg')
    const filename = `${randomUUID()}.${ext}`
    const filepath = path.join(uploadDir, filename)

    const buffer = Buffer.from(await file.arrayBuffer())
    await writeFile(filepath, buffer)

    return NextResponse.json({
      success: true,
      url: `/uploads/${dir}/${filename}`,
      type: isVideo ? 'video' : 'image',
    })
  } catch (e) {
    console.error('Upload error:', e)
    return NextResponse.json({ error: 'فشل رفع الملف' }, { status: 500 })
  }
}
