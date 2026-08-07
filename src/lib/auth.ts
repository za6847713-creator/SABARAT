import crypto from 'crypto'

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

// === Sessions (using globalThis for dev, works on Vercel with PostgreSQL) ===
const globalForSessions = globalThis as unknown as {
  __adminSessions: Map<string, AdminSession> | undefined
}

if (!globalForSessions.__adminSessions) {
  globalForSessions.__adminSessions = new Map<string, AdminSession>()
}

const sessions = globalForSessions.__adminSessions

export function createSession(username: string, role: AdminRole): string {
  const token = crypto.randomBytes(32).toString('hex')
  sessions.set(token, { username, role, loginAt: Date.now() })
  return token
}

export function getSession(token: string): AdminSession | null {
  if (!token) return null
  const session = sessions.get(token)
  if (!session) return null
  if (Date.now() - session.loginAt > 24 * 60 * 60 * 1000) {
    sessions.delete(token)
    return null
  }
  return session
}

export function destroySession(token: string): void {
  sessions.delete(token)
}

// === Simple rate limiting ===
const globalForAttempts = globalThis as unknown as {
  __adminAttempts: Map<string, any> | undefined
}

if (!globalForAttempts.__adminAttempts) {
  globalForAttempts.__adminAttempts = new Map<string, any>()
}

const attemptCache = globalForAttempts.__adminAttempts

const MAX_ATTEMPTS = 5
const WINDOW_MS = 10 * 60 * 1000
const LOCK_TIME = 30 * 60 * 1000

export function getClientIP(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return 'unknown'
}

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; lockedUntil?: number } {
  const now = Date.now()
  const record = attemptCache.get(ip)
  if (!record) return { allowed: true, remaining: MAX_ATTEMPTS }
  if (record.lockedUntil > now) return { allowed: false, remaining: 0, lockedUntil: record.lockedUntil }
  if (now - record.firstAttempt > WINDOW_MS) {
    attemptCache.delete(ip)
    return { allowed: true, remaining: MAX_ATTEMPTS }
  }
  return { allowed: true, remaining: MAX_ATTEMPTS - record.count }
}

export function recordFailedAttempt(ip: string): { locked: boolean; lockedUntil?: number } {
  const now = Date.now()
  let record = attemptCache.get(ip)
  if (!record || now - record.firstAttempt > WINDOW_MS) {
    record = { count: 1, firstAttempt: now, lockedUntil: 0 }
  } else {
    record.count += 1
    if (record.count >= MAX_ATTEMPTS) {
      record.lockedUntil = now + LOCK_TIME
      attemptCache.set(ip, record)
      return { locked: true, lockedUntil: record.lockedUntil }
    }
  }
  attemptCache.set(ip, record)
  return { locked: false }
}

export function clearAttempts(ip: string): void {
  attemptCache.delete(ip)
}

export function getAttemptCount(ip: string): number {
  const record = attemptCache.get(ip)
  if (!record) return 0
  if (Date.now() - record.firstAttempt > WINDOW_MS) return 0
  return record.count
}

// === Default credentials ===
export const DEFAULT_SUPER = { username: 'محمد', password: 'MUHAMMED781', role: 'super' as const }
export const DEFAULT_USER = { username: 'admin', password: 'spert2026', role: 'user' as const }
