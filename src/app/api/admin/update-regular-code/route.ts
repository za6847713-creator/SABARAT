import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession, hashPassword } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  const session = await getSession(token || '')
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  // ONLY super admin can change the regular admin code
  if (session.role !== 'super') {
    return NextResponse.json({ error: 'فقط السلطة العليا يمكنها تغيير رمز المدير العادي' }, { status: 403 })
  }

  const { code } = await req.json()
  if (!code || code.length < 6) {
    return NextResponse.json({ error: 'الرمز يجب أن يكون 6 أحرف على الأقل' }, { status: 400 })
  }

  // Find the regular admin user and update password
  const adminUser = await db.adminUser.findUnique({ where: { username: 'admin' } })
  if (!adminUser) {
    // Create if doesn't exist
    await db.adminUser.create({
      data: {
        username: 'admin',
        password: hashPassword(code),
        role: 'user',
      },
    })
  } else {
    await db.adminUser.update({
      where: { username: 'admin' },
      data: { password: hashPassword(code) },
    })
  }

  // Also save the code in settings (for display in admin)
  await db.setting.upsert({
    where: { key: 'regular_admin_code' },
    update: { value: code },
    create: { key: 'regular_admin_code', value: code },
  })

  return NextResponse.json({ success: true })
}
