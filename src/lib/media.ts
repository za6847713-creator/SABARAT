import sharp from 'sharp'
import { writeFile, unlink, rename, stat, access, constants } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'

export interface ProcessResult {
  url: string
  thumbnail?: string | null
  width?: number
  height?: number
  fileSize: number
}

const MAX_WIDTH = 1920
const MAX_HEIGHT = 1080

/**
 * معالجة الصور: ضغط + تحويل لـ WebP + تغيير الحجم
 */
export async function processImage(
  file: File,
  uploadDir: string
): Promise<ProcessResult> {
  const buffer = Buffer.from(await file.arrayBuffer())

  const metadata = await sharp(buffer).metadata()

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
  const tmpPath = filepath + '.part'

  pipeline = pipeline.webp({
    quality: 80,
    effort: 4,
    alphaQuality: 80,
  })

  const outputBuffer = await pipeline.toBuffer()

  // Atomic write: write to .part first, then rename
  await writeFile(tmpPath, outputBuffer)
  await rename(tmpPath, filepath)

  // Verify file was written correctly
  const fileStat = await stat(filepath)
  if (fileStat.size !== outputBuffer.length) {
    await unlink(filepath).catch(() => {})
    throw new Error('فشل كتابة الصورة بشكل صحيح')
  }

  const finalMeta = await sharp(outputBuffer).metadata()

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
 * معالجة الفيديو: Atomic Write + التحقق من الاكتمال
 */
export async function processVideo(
  file: File,
  uploadDir: string
): Promise<ProcessResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4'
  const filename = `${randomUUID()}.${ext}`
  const filepath = path.join(uploadDir, filename)
  const tmpPath = filepath + '.part'

  // قراءة الملف كـ Buffer
  const buffer = Buffer.from(await file.arrayBuffer())

  // Atomic write: write to .part first
  await writeFile(tmpPath, buffer)

  // التحقق من الحجم
  const fileStat = await stat(tmpPath)
  if (fileStat.size === 0) {
    await unlink(tmpPath).catch(() => {})
    throw new Error('الملف فارغ')
  }
  if (fileStat.size !== buffer.length) {
    await unlink(tmpPath).catch(() => {})
    throw new Error('الملف غير مكتمل')
  }

  // Rename to final path (atomic operation)
  await rename(tmpPath, filepath)

  // Verify final file exists
  try {
    await access(filepath, constants.R_OK)
  } catch {
    throw new Error('فشل حفظ الملف')
  }

  const publicPath = path.join(process.cwd(), 'public')
  const relativeUrl = filepath.replace(publicPath, '').replace(/\\/g, '/')

  return {
    url: relativeUrl,
    thumbnail: null,
    fileSize: buffer.length,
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
