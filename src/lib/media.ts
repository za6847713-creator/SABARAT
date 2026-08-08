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

// تأكد من أننا في بيئة تشغيل (Runtime) وليس بناء (Build)
function isRuntime(): boolean {
  return typeof window === 'undefined' && process.env.NEXT_RUNTIME === 'nodejs'
}

// مسار التخزين - في Vercel نستخدم /tmp، محلياً نستخدم public/uploads
function getUploadDir(subdir: string = ''): string {
  if (process.env.VERCEL) {
    // على Vercel، نستخدم /tmp للكتابة المؤقتة
    return path.join('/tmp', 'uploads', subdir)
  }
  return path.join(process.cwd(), 'public', 'uploads', subdir)
}

export async function ensureUploadDir(subdir: string = ''): Promise<string> {
  const uploadDir = getUploadDir(subdir)
  if (!existsSync(uploadDir)) {
    const { mkdir } = await import('fs/promises')
    await mkdir(uploadDir, { recursive: true })
  }
  return uploadDir
}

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

  await writeFile(tmpPath, outputBuffer)
  await rename(tmpPath, filepath)

  const fileStat = await stat(filepath)
  if (fileStat.size !== outputBuffer.length) {
    await unlink(filepath).catch(() => {})
    throw new Error('فشل كتابة الصورة')
  }

  const finalMeta = await sharp(outputBuffer).metadata()

  // في Vercel، نرجع URL نسبي (لأن الملف في /tmp)
  // في المحلي، نرجع المسار من public/
  let relativeUrl: string
  if (process.env.VERCEL) {
    relativeUrl = `/api/file/${subdir}/${filename}`
  } else {
    const publicPath = path.join(process.cwd(), 'public')
    relativeUrl = filepath.replace(publicPath, '').replace(/\\/g, '/')
  }

  return {
    url: relativeUrl,
    width: finalMeta.width || metadata.width,
    height: finalMeta.height || metadata.height,
    fileSize: outputBuffer.length,
  }
}

export async function processVideo(
  file: File,
  uploadDir: string
): Promise<ProcessResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4'
  const filename = `${randomUUID()}.${ext}`
  const filepath = path.join(uploadDir, filename)
  const tmpPath = filepath + '.part'

  const buffer = Buffer.from(await file.arrayBuffer())

  await writeFile(tmpPath, buffer)

  const fileStat = await stat(tmpPath)
  if (fileStat.size === 0) {
    await unlink(tmpPath).catch(() => {})
    throw new Error('الملف فارغ')
  }

  await rename(tmpPath, filepath)

  let relativeUrl: string
  if (process.env.VERCEL) {
    relativeUrl = `/api/file/videos/${filename}`
  } else {
    const publicPath = path.join(process.cwd(), 'public')
    relativeUrl = filepath.replace(publicPath, '').replace(/\\/g, '/')
  }

  return {
    url: relativeUrl,
    thumbnail: null,
    fileSize: buffer.length,
  }
}
