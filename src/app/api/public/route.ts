import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const [services, testimonials, stats, settings, posts] = await Promise.all([
      db.service.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
      db.testimonial.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } }),
      db.stat.findMany(),
      db.setting.findMany(),
      db.blogPost.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' } }),
    ])

    const settingsObj = settings.reduce((acc, s) => {
      acc[s.key] = s.value
      return acc
    }, {} as Record<string, string>)

    return NextResponse.json({
      services,
      testimonials,
      stats,
      settings: settingsObj,
      posts,
    })
  } catch (e) {
    console.error('Public API error:', e)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
