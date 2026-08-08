import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value
  const session = await getSession(token || '')
  if (!session) return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })

  const [totalMessages, newMessages, followUpMessages, closedMessages, services, leads] = await Promise.all([
    db.message.count(),
    db.message.count({ where: { status: 'new' } }),
    db.message.count({ where: { status: 'follow_up' } }),
    db.message.count({ where: { status: 'closed' } }),
    db.service.findMany({ orderBy: { order: 'asc' } }),
    db.chatbotLead.count(),
  ])

  // Most requested service
  const allMessages = await db.message.findMany()
  const serviceCount: Record<string, number> = {}
  for (const m of allMessages) {
    serviceCount[m.service] = (serviceCount[m.service] || 0) + 1
  }
  const topService = Object.entries(serviceCount).sort((a, b) => b[1] - a[1])[0]

  // Recent activity
  const recentMessages = await db.message.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({
    totalMessages,
    newMessages,
    followUpMessages,
    closedMessages,
    totalLeads: leads,
    topService: topService ? { name: topService[0], count: topService[1] } : null,
    services,
    recentMessages,
    user: { username: session.username, role: session.role },
  })
}
