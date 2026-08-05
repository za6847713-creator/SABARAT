import sharp from 'sharp'
import { writeFile, unlink } from 'fs/promises'
import { createWriteStream } from 'fs'
import { pipeline } from 'stream/promises'
import { Readable } from 'stream'
import path from 'path'
import { randomUUID } from 'crypto'
import { existsSync } from 'fs'

export interface ProcessResult {
  url: string
  thumbnail?: string | null
  width?: number
  height?: number
  fileSize: number
}

const MAX_WIDTH = 1920
const MAX_HEIGHT = 1080
const THUMB_SIZE = 400

/**
 * معالجة الصور: ضغط + تحويل لـ WebP + تغيير الحجم
 * uploadDir should be the specific subdirectory (e.g., .../uploads/images)
 */
export async function processImage(
  file: File,
  uploadDir: string
): Promise<ProcessResult> {
  const buffer = Buffer.from(await file.arrayBuffer())

  // قراءة البيانات الوصفية
  const metadata = await sharp(buffer).metadata()

  // إنشاء pipeline للمعالجة
  let pipeline = sharp(buffer, {
    failOn: 'truncated',
    animated: metadata.hasAlpha && file.type === 'image/gif',
  })
    .rotate()
    .resize(MAX_WIDTH, MAX_HEIGHT, {
      fit: 'inside',
      withoutEnlargement: true,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })

  const ext = 'webp'
  const filename = `${randomUUID()}.${ext}`
  const filepath = path.join(uploadDir, filename)

  // ضغط لـ WebP
  pipeline = pipeline.webp({
    quality: 80,
    effort: 4,
    alphaQuality: 80,
  })

  const outputBuffer = await pipeline.toBuffer()
  await writeFile(filepath, outputBuffer)

  const finalMeta = await sharp(outputBuffer).metadata()

  // استخراج المسار النسبي من public/
  const publicPath = path.join(process.cwd(), 'public')
  const relativeUrl = filepath.replace(publicPath, '').replace(/\\/g, '/')

  return {
    url: relativeUrl,
    width: finalMeta.width || metadata.width,
    height: finalMeta.height || metadata.height,
    fileSize: outputBuffer.length,
  }
}

/**
 * معالجة الفيديو: streaming للحفاظ على الذاكرة
 * uploadDir should be the specific subdirectory (e.g., .../uploads/videos)
 */
export async function processVideo(
  file: File,
  uploadDir: string
): Promise<ProcessResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4'
  const filename = `${randomUUID()}.${ext}`
  const filepath = path.join(uploadDir, filename)

  // streaming لكتابة الفيديو مباشرة للقرص
  const readable = Readable.fromWeb(file.stream() as any)
  const writable = createWriteStream(filepath)

  let bytesWritten = 0
  readable.on('data', (chunk) => { bytesWritten += chunk.length })

  try {
    await pipeline(readable, writable)
  } catch (err) {
    // تنظيف الملف الجزئي
    if (existsSync(filepath)) {
      await unlink(filepath).catch(() => {})
    }
    throw err
  }

  // استخراج المسار النسبي من public/
  const publicPath = path.join(process.cwd(), 'public')
  const relativeUrl = filepath.replace(publicPath, '').replace(/\\/g, '/')

  return {
    url: relativeUrl,
    thumbnail: null,
    fileSize: bytesWritten,
  }
}

/**
 * التأكد من وجود مجلد الرفعات
 */
export async function ensureUploadDir(subdir: string = ''): Promise<string> {
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', subdir)
  if (!existsSync(uploadDir)) {
    const { mkdir } = await import('fs/promises')
    await mkdir(uploadDir, { recursive: true })
  }
  return uploadDir
}
