import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { processImage, processVideo, ensureUploadDir } from '@/lib/media'
import { existsSync } from 'fs'
import { unlink } from 'fs/promises'
import { randomUUID } from 'crypto'

export const maxDuration = 300
export const dynamic = 'force-dynamic'

const LIMITS = {
  image: 15 * 1024 * 1024,
  video: 200 * 1024 * 1024,
}

const ALLOWED = {
  image: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  video: ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'],
}

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  if (!token) return null
  return getSession(token)
}

export async function POST(req: NextRequest) {
  console.log('[upload] POST request received')

  const session = await checkAuth(req)
  if (!session) {
    console.log('[upload] AUTH FAILED')
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
  }
  console.log('[upload] AUTH OK for', session.username)

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'فشل قراءة البيانات' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'لم يتم استلام ملف صالح' }, { status: 400 })
  }

  const kind: 'image' | 'video' = file.type.startsWith('image/') ? 'image' : 'video'

  if (!ALLOWED[kind].includes(file.type)) {
    return NextResponse.json({ error: `نوع غير مدعوم: ${file.type}` }, { status: 415 })
  }

  if (file.size > LIMITS[kind]) {
    const mb = Math.round(LIMITS[kind] / 1024 / 1024)
    return NextResponse.json({ error: `الملف كبير جداً. الحد الأقصى ${mb}MB` }, { status: 413 })
  }

  const subdir = kind === 'video' ? 'videos' : 'images'
  const uploadDir = await ensureUploadDir(subdir)

  try {
    const result = kind === 'image'
      ? await processImage(file, uploadDir)
      : await processVideo(file, uploadDir)

    console.log('[upload] Success:', result.url)
    return NextResponse.json({
      success: true,
      url: result.url,
      type: kind,
      fileSize: result.fileSize,
      width: result.width || null,
      height: result.height || null,
      originalName: file.name,
      message: kind === 'image' ? 'تم ضغط الصورة بنجاح' : 'تم رفع الفيديو بنجاح',
    })
  } catch (err: any) {
    console.error('[upload] error:', err)
    return NextResponse.json({ error: err?.message || 'فشل رفع الملف' }, { status: 500 })
  }
}
