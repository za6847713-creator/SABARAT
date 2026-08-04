import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { verifyPassword, createSession, hashPassword, DEFAULT_SUPER, DEFAULT_USER } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()

    if (!username || !password) {
      return NextResponse.json({ error: 'يرجى إدخال اسم المستخدم وكلمة المرور' }, { status: 400 })
    }

    // Find user in DB
    let user = await db.adminUser.findUnique({ where: { username } })

    // Fallback to default credentials if not found
    if (!user) {
      if (username === DEFAULT_SUPER.username && password === DEFAULT_SUPER.password) {
        user = await db.adminUser.upsert({
          where: { username: DEFAULT_SUPER.username },
          update: {},
          create: {
            username: DEFAULT_SUPER.username,
            password: hashPassword(DEFAULT_SUPER.password),
            role: 'super',
          },
        })
      } else if (username === DEFAULT_USER.username && password === DEFAULT_USER.password) {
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

    const token = createSession(user.username, user.role as 'super' | 'user')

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
