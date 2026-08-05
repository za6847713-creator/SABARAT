import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { processImage, processVideo, ensureUploadDir } from '@/lib/media'
import { existsSync } from 'fs'
import { unlink } from 'fs/promises'
import { randomUUID } from 'crypto'

// مهلة أطول للملفات الكبيرة
export const maxDuration = 300

// تعطيل الكاش - الرفع ديناميكي دائماً
export const dynamic = 'force-dynamic'

const LIMITS = {
  image: 15 * 1024 * 1024,   // 15 MB
  video: 200 * 1024 * 1024,  // 200 MB
} as const

const ALLOWED = {
  image: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  video: ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'],
} as const

async function checkAuth(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  console.log('[upload] checkAuth: token from cookie:', token ? `${token.substring(0, 8)}...` : 'NONE')
  if (!token) {
    console.log('[upload] checkAuth: no admin_token cookie found')
    console.log('[upload] all cookies:', req.cookies.getAll().map(c => c.name))
    return null
  }
  const session = getSession(token)
  console.log('[upload] checkAuth: session result:', session ? `${session.username} (${session.role})` : 'NULL')
  return session
}

export async function POST(req: NextRequest) {
  console.log('[upload] POST request received')
  console.log('[upload] Content-Type:', req.headers.get('content-type'))

  const session = await checkAuth(req)
  if (!session) {
    console.log('[upload] AUTH FAILED - returning 401')
    return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
  }
  console.log('[upload] AUTH OK for', session.username)

  // قراءة FormData
  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json(
      { error: 'فشل قراءة البيانات. تأكد من إرسال multipart/form-data' },
      { status: 400 }
    )
  }

  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: 'لم يتم استلام ملف صالح' },
      { status: 400 }
    )
  }

  // تحديد نوع الملف
  const kind: 'image' | 'video' = file.type.startsWith('image/') ? 'image' : 'video'
  const allowed = ALLOWED[kind]

  if (!allowed.includes(file.type as any)) {
    return NextResponse.json(
      { error: `نوع غير مدعوم: ${file.type}. الأنواع المدعومة: ${allowed.join(', ')}` },
      { status: 415 }
    )
  }

  // التحقق من الحجم
  if (file.size > LIMITS[kind]) {
    const mb = Math.round(LIMITS[kind] / 1024 / 1024)
    const fileMb = (file.size / 1024 / 1024).toFixed(1)
    return NextResponse.json(
      { error: `الملف كبير جداً (${fileMb}MB). الحد الأقصى ${mb}MB` },
      { status: 413 }
    )
  }

  // التأكد من وجود مجلد الرفعات
  const subdir = kind === 'video' ? 'videos' : 'images'
  const uploadDir = await ensureUploadDir(subdir)

  try {
    const result = kind === 'image'
      ? await processImage(file, uploadDir)
      : await processVideo(file, uploadDir)

    return NextResponse.json({
      success: true,
      url: result.url,
      type: kind,
      thumbnail: result.thumbnail || null,
      width: result.width || null,
      height: result.height || null,
      fileSize: result.fileSize,
      originalSize: file.size,
      originalName: file.name,
      cacheBust: Date.now(),
      message: kind === 'image' ? 'تم ضغط الصورة وتحسينها بنجاح' : 'تم رفع الفيديو بنجاح',
    })
  } catch (err: any) {
    console.error('[upload] error:', err)

    // تنظيف الملفات الجزئية
    const ext = kind === 'video' ? (file.name.split('.').pop()?.toLowerCase() || 'mp4') : 'webp'
    const partialPath = `${uploadDir}/${randomUUID()}.${ext}`
    if (existsSync(partialPath)) {
      await unlink(partialPath).catch(() => {})
    }

    return NextResponse.json(
      { error: err?.message || 'فشلت معالجة الملف. حاول مرة أخرى.' },
      { status: 500 }
    )
  }
}
