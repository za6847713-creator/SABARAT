import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyPassword, createSession, hashPassword, DEFAULT_SUPER, DEFAULT_USER } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const username = (body.username || '').toString().trim()
    const password = (body.password || '').toString().trim()

    if (!password) {
      return NextResponse.json({ error: 'الرمز مطلوب' }, { status: 400 })
    }

    // Try to find a user by username first (if provided)
    let user = username ? await db.adminUser.findUnique({ where: { username } }) : null

    // If no user found by username, try matching the password against any user
    // This allows login with just the code (code = password)
    if (!user) {
      const allUsers = await db.adminUser.findMany()
      for (const u of allUsers) {
        if (verifyPassword(password, u.password)) {
          user = u
          break
        }
      }
    }

    // Fallback to default credentials if not found in DB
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
      return NextResponse.json({ error: 'بيانات الدخول غير صحيحة' }, { status: 401 })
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
