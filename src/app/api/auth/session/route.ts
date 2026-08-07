import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  if (!token) return NextResponse.json({ authenticated: false })
  const session = await getSession(token)
  if (!session) return NextResponse.json({ authenticated: false })
  return NextResponse.json({
    authenticated: true,
    user: { username: session.username, role: session.role },
  })
}
