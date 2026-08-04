import crypto from 'crypto'

// Simple hash function using Node's crypto (no external dependencies)
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}

export type AdminRole = 'super' | 'user'

export interface AdminSession {
  username: string
  role: AdminRole
  loginAt: number
}

// Simple session store in memory (resets on server restart)
const sessions = new Map<string, AdminSession>()

export function createSession(username: string, role: AdminRole): string {
  const token = crypto.randomBytes(32).toString('hex')
  sessions.set(token, { username, role, loginAt: Date.now() })
  return token
}

export function getSession(token: string): AdminSession | null {
  const session = sessions.get(token)
  if (!session) return null
  // Sessions expire after 24 hours
  if (Date.now() - session.loginAt > 24 * 60 * 60 * 1000) {
    sessions.delete(token)
    return null
  }
  return session
}

export function destroySession(token: string): void {
  sessions.delete(token)
}

// Default credentials — used only if no admin user exists in DB
export const DEFAULT_SUPER = { username: 'محمد', password: 'MUHAMMED781', role: 'super' as const }
export const DEFAULT_USER = { username: 'admin', password: 'spert2026', role: 'user' as const }
