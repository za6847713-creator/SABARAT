import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  verifyPassword, createSession, hashPassword,
  DEFAULT_SUPER, DEFAULT_USER,
  getClientIP, checkRateLimit, recordFailedAttempt, clearAttempts,
  getAttemptCount,
} from '@/lib/auth'

export async function POST(req: NextRequest) {
  const ip = getClientIP(req)

  // === Rate limiting ===
  const limit = checkRateLimit(ip)
  if (!limit.allowed) {
    const minutesLeft = Math.ceil((limit.lockedUntil! - Date.now()) / 60000)
    return NextResponse.json(
      { error: `تم قفل الوصول. حاول بعد ${minutesLeft} دقيقة.` },
      { status: 429 }
    )
  }

  try {
    const body = await req.json()
    const username = (body.username || '').toString().trim()
    const password = (body.password || '').toString().trim()

    if (!password) {
      return NextResponse.json({ error: 'الرمز مطلوب' }, { status: 400 })
    }

    // Try to find a user by username first
    let user = username ? await db.adminUser.findUnique({ where: { username } }) : null

    // If no user found, try matching the password against any user
    if (!user) {
      const allUsers = await db.adminUser.findMany()
      for (const u of allUsers) {
        if (verifyPassword(password, u.password)) {
          user = u
          break
        }
      }
    }

    // Fallback to default credentials
    if (!user) {
      if (password === DEFAULT_SUPER.password) {
        user = await db.adminUser.upsert({
          where: { username: DEFAULT_SUPER.username },
          update: {},
          create: {
            username: DEFAULT_SUPER.username,
            password: hashPassword(DEFAULT_SUPER.password),
            role: 'super',
          },
        })
      } else if (password === DEFAULT_USER.password) {
        user = await db.adminUser.upsert({
          where: { username: DEFAULT_USER.username },
          update: {},
          create: {
            username: DEFAULT_USER.username,
            password: hashPassword(DEFAULT_USER.password),
            role: 'user',
          },
        })
      }
    }

    if (!user || !verifyPassword(password, user.password)) {
      // Log failed attempt
      const result = recordFailedAttempt(ip)
      // db.loginAttempt may not be available if Prisma client wasn't regenerated
      try {
        if (db.loginAttempt) {
          await db.loginAttempt.create({
            data: {
              ip,
              success: false,
              code: password.substring(0, 4),
            },
          })
        }
      } catch (e) {
        // Ignore logging errors - rate limiting still works in-memory
      }

      if (result.locked) {
        return NextResponse.json(
          { error: 'تم قفل الوصول لمدة 30 دقيقة بسبب محاولات خاطئة متكررة.' },
          { status: 429 }
        )
      }

      const remaining = 5 - (getAttemptCount(ip) || 0)
      return NextResponse.json(
        { error: `رمز خاطئ. محاولات متبقية: ${remaining}` },
        { status: 401 }
      )
    }

    // Success - clear attempts
    clearAttempts(ip)
    try {
      if (db.loginAttempt) {
        await db.loginAttempt.create({
          data: { ip, success: true, code: null },
        })
      }
    } catch (e) {
      // Ignore logging errors
    }

    const token = createSession(user.username, user.role as 'super' | 'user' | 'commenter')

    const res = NextResponse.json({
      success: true,
      token,
      user: { username: user.username, role: user.role },
    })
    res.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60,
      path: '/',
    })
    return res
  } catch (e) {
    console.error('Login error:', e)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
