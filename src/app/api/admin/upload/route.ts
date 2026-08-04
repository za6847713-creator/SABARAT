import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { writeFile, mkdir, stat } from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'
import sharp from 'sharp'

// Size limits
const MAX_IMAGE_SIZE = 15 * 1024 * 1024 // 15MB for images
const MAX_VIDEO_SIZE = 100 * 1024 * 1024 // 100MB for videos

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']

export async function POST(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  const session = getSession(token || '')
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'لم يتم اختيار ملف' }, { status: 400 })
    }

    // Validate file type
    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type)
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type)

    if (!isImage && !isVideo) {
      return NextResponse.json({
        error: `نوع الملف غير مدعوم: ${file.type}. الأنواع المدعومة: JPG, PNG, WebP, GIF, MP4, WebM`
      }, { status: 400 })
    }

    // Validate file size
    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE
    if (file.size > maxSize) {
      const maxMB = Math.floor(maxSize / 1024 / 1024)
      return NextResponse.json({
        error: `حجم الملف كبير جداً. الحد الأقصى: ${maxMB}MB. حجم ملفك: ${(file.size / 1024 / 1024).toFixed(1)}MB`
      }, { status: 400 })
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'الملف فارغ' }, { status: 400 })
    }

    const dir = isVideo ? 'videos' : 'images'
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', dir)

    // Ensure directory exists
    try {
      await mkdir(uploadDir, { recursive: true })
    } catch (e) {
      // Directory might already exist
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    let finalBuffer = buffer
    let width: number | undefined
    let height: number | undefined
    let finalExt = isVideo ? (file.name.split('.').pop()?.toLowerCase() || 'mp4') : 'webp'

    // === Image optimization with sharp ===
    if (isImage) {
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
        finalExt = 'webp'
      } catch (e) {
        console.log('Sharp processing failed, using original:', e)
        finalBuffer = buffer
        // Keep original extension if sharp fails
        finalExt = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      }
    }

    // Generate unique filename
    const filename = `${randomUUID()}.${finalExt}`
    const filepath = path.join(uploadDir, filename)

    // Write file
    await writeFile(filepath, finalBuffer)

    // Verify file was written
    try {
      const fileStat = await stat(filepath)
      if (fileStat.size === 0) {
        return NextResponse.json({ error: 'فشل كتابة الملف' }, { status: 500 })
      }
    } catch (e) {
      return NextResponse.json({ error: 'فشل التحقق من الملف' }, { status: 500 })
    }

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
      message: isImage ? 'تم ضغط الصورة وتحسينها بنجاح' : 'تم رفع الفيديو بنجاح',
    })
  } catch (e) {
    console.error('Upload error:', e)
    return NextResponse.json({
      error: 'فشل رفع الملف. تأكد من صحة الملف وحاول مرة أخرى.'
    }, { status: 500 })
  }
}
