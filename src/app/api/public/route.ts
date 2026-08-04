import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Use individual try/catch for new models that might not exist in cached Prisma client
    const [services, testimonials, stats, settings, posts, comments, customSections, backgrounds] = await Promise.all([
      db.service.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
      db.testimonial.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } }),
      db.stat.findMany(),
      db.setting.findMany(),
      db.blogPost.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' } }),
      db.comment.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' }, take: 30 }),
      db.customSection.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
      db.sectionBackground.findMany(),
    ])

    // mediaBlocks may fail if Prisma client wasn't regenerated - wrap in try/catch
    let mediaBlocks: any[] = []
    try {
      if ((db as any).mediaBlock) {
        mediaBlocks = await (db as any).mediaBlock.findMany({
          where: { active: true },
          orderBy: [{ position: 'asc' }, { order: 'asc' }],
        })
      }
    } catch (e) {
      console.log('mediaBlock not available yet, using empty array')
    }

    const settingsObj = settings.reduce((acc, s) => {
      acc[s.key] = s.value
      return acc
    }, {} as Record<string, string>)

    const bgObj = backgrounds.reduce((acc, b) => {
      acc[b.sectionKey] = {
        bgImage: b.bgImage,
        bgColor: b.bgColor,
        textColor: b.textColor,
        overlay: b.overlay,
      }
      return acc
    }, {} as Record<string, any>)

    return NextResponse.json({
      services,
      testimonials,
      stats,
      settings: settingsObj,
      posts,
      comments,
      customSections,
      backgrounds: bgObj,
      mediaBlocks,
    })
  } catch (e) {
    console.error('Public API error:', e)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
