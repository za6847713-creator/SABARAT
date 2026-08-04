import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'
import sharp from 'sharp'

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
      return NextResponse.json({ error: 'نوع الملف غير مدعوم. الأنواع المدعومة: JPG, PNG, WebP, GIF, MP4, WebM' }, { status: 400 })
    }

    const isVideo = file.type.startsWith('video/')
    const dir = isVideo ? 'videos' : 'images'
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', dir)
    await mkdir(uploadDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    let finalBuffer = buffer
    let width: number | undefined
    let height: number | undefined

    // === Image optimization with sharp ===
    if (!isVideo) {
      try {
        const metadata = await sharp(buffer).metadata()
        width = metadata.width
        height = metadata.height

        // Resize if larger than 1920px wide, convert to WebP for better compression
        if (width && width > 1920) {
          finalBuffer = await sharp(buffer)
            .resize(1920, null, { fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 85 })
            .toBuffer()
        } else {
          // Just compress to WebP
          finalBuffer = await sharp(buffer)
            .webp({ quality: 85 })
            .toBuffer()
        }
      } catch (e) {
        console.log('Sharp processing failed, using original:', e)
        finalBuffer = buffer
      }
    }

    // Generate filename
    const ext = isVideo ? (file.name.split('.').pop() || 'mp4') : 'webp'
    const filename = `${randomUUID()}.${ext}`
    const filepath = path.join(uploadDir, filename)

    await writeFile(filepath, finalBuffer)

    const url = `/uploads/${dir}/${filename}`
    const fileSize = finalBuffer.length

    return NextResponse.json({
      success: true,
      url,
      type: isVideo ? 'video' : 'image',
      fileSize,
      width,
      height,
      originalName: file.name,
    })
  } catch (e) {
    console.error('Upload error:', e)
    return NextResponse.json({ error: 'فشل رفع الملف: ' + (e as Error).message }, { status: 500 })
  }
}
