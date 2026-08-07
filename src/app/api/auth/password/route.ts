import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, verifyPassword, hashPassword } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('admin_token')?.value
    const session = await getSession(token || '')
    if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

    const { currentPassword, newPassword } = await req.json()
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'يرجى إدخال كلمة المرور الحالية والجديدة' }, { status: 400 })
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'كلمة المرور الجديدة قصيرة جداً (6 أحرف على الأقل)' }, { status: 400 })
    }

    const user = await db.adminUser.findUnique({ where: { username: session.username } })
    if (!user || !verifyPassword(currentPassword, user.password)) {
      return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة' }, { status: 401 })
    }

    await db.adminUser.update({
      where: { username: session.username },
      data: { password: hashPassword(newPassword) },
    })

    return NextResponse.json({ success: true, message: 'تم تغيير كلمة المرور بنجاح' })
  } catch (e) {
    console.error('Password change error:', e)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
