import crypto from 'crypto'
import { db } from '@/lib/db'

// === Password hashing ===
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}

export type AdminRole = 'super' | 'user' | 'commenter'

export interface AdminSession {
  username: string
  role: AdminRole
  loginAt: number
}

// === Database-backed Sessions (works on Vercel serverless) ===
export async function createSession(username: string, role: AdminRole): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

  // Store in Setting table as key-value (simple, no schema change needed)
  await db.setting.upsert({
    where: { key: `session_${token}` },
    update: { value: JSON.stringify({ username, role, loginAt: Date.now(), expiresAt: expiresAt.toISOString() }) },
    create: { key: `session_${token}`, value: JSON.stringify({ username, role, loginAt: Date.now(), expiresAt: expiresAt.toISOString() }) },
  })

  console.log(`[auth] Session created for ${username}`)
  return token
}

export async function getSession(token: string): Promise<AdminSession | null> {
  if (!token) {
    console.log('[auth] getSession: no token provided')
    return null
  }

  try {
    const record = await db.setting.findUnique({
      where: { key: `session_${token}` },
    })

    if (!record) {
      console.log('[auth] getSession: token not found in DB')
      return null
    }

    const data = JSON.parse(record.value)
    if (new Date(data.expiresAt) < new Date()) {
      await db.setting.delete({ where: { key: `session_${token}` } }).catch(() => {})
      console.log('[auth] getSession: session expired')
      return null
    }

    console.log(`[auth] getSession: valid session for ${data.username}`)
    return { username: data.username, role: data.role, loginAt: data.loginAt }
  } catch (e) {
    console.error('[auth] getSession error:', e)
    return null
  }
}

export async function destroySession(token: string): Promise<void> {
  try {
    await db.setting.delete({ where: { key: `session_${token}` } })
  } catch {}
}

// === Login attempts (rate limiting using DB) ===
const MAX_ATTEMPTS = 5
const WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const LOCK_TIME = 30 * 60 * 1000 // 30 minutes

export function getClientIP(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  const realIP = req.headers.get('x-real-ip')
  if (realIP) return realIP
  return 'unknown'
}

export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; remaining: number; lockedUntil?: number }> {
  try {
    const record = await db.setting.findUnique({ where: { key: `attempts_${ip}` } })
    if (!record) return { allowed: true, remaining: MAX_ATTEMPTS }

    const data = JSON.parse(record.value)
    if (data.lockedUntil > Date.now()) {
      return { allowed: false, remaining: 0, lockedUntil: data.lockedUntil }
    }
    if (Date.now() - data.firstAttempt > WINDOW_MS) {
      await db.setting.delete({ where: { key: `attempts_${ip}` } }).catch(() => {})
      return { allowed: true, remaining: MAX_ATTEMPTS }
    }
    return { allowed: true, remaining: MAX_ATTEMPTS - data.count }
  } catch {
    return { allowed: true, remaining: MAX_ATTEMPTS }
  }
}

export async function recordFailedAttempt(ip: string): Promise<{ locked: boolean; lockedUntil?: number }> {
  try {
    const record = await db.setting.findUnique({ where: { key: `attempts_${ip}` } })
    let data: any

    if (!record || Date.now() - JSON.parse(record.value).firstAttempt > WINDOW_MS) {
      data = { count: 1, firstAttempt: Date.now(), lockedUntil: 0 }
    } else {
      data = JSON.parse(record.value)
      data.count += 1
      if (data.count >= MAX_ATTEMPTS) {
        data.lockedUntil = Date.now() + LOCK_TIME
        await db.setting.upsert({
          where: { key: `attempts_${ip}` },
          update: { value: JSON.stringify(data) },
          create: { key: `attempts_${ip}`, value: JSON.stringify(data) },
        })
        return { locked: true, lockedUntil: data.lockedUntil }
      }
    }

    await db.setting.upsert({
      where: { key: `attempts_${ip}` },
      update: { value: JSON.stringify(data) },
      create: { key: `attempts_${ip}`, value: JSON.stringify(data) },
    })
    return { locked: false }
  } catch {
    return { locked: false }
  }
}

export async function clearAttempts(ip: string): Promise<void> {
  try {
    await db.setting.delete({ where: { key: `attempts_${ip}` } })
  } catch {}
}

export async function getAttemptCount(ip: string): Promise<number> {
  try {
    const record = await db.setting.findUnique({ where: { key: `attempts_${ip}` } })
    if (!record) return 0
    const data = JSON.parse(record.value)
    if (Date.now() - data.firstAttempt > WINDOW_MS) return 0
    return data.count
  } catch {
    return 0
  }
}

// === Default credentials ===
export const DEFAULT_SUPER = { username: 'محمد', password: 'MUHAMMED781', role: 'super' as const }
export const DEFAULT_USER = { username: 'admin', password: 'spert2026', role: 'user' as const }
