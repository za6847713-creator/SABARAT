import { db } from '../src/lib/db'

async function seedV5() {
  console.log('🌱 Seeding v5 (Gallery + new settings)...')

  const newSettings: Record<string, string> = {
    'show_gallery': '1',
    'show_videos': '1',
    'gallery_badge': 'معرض الصور',
    'gallery_title': 'لحظات من أعمالنا',
    'gallery_subtitle': 'مجموعة من الصور التي تعكس جودة عملنا',
    'videos_badge': 'معرض الفيديوهات',
    'videos_title': 'شاهدنا في العمل',
    'videos_subtitle': 'مجموعة من فيديوهاتنا الإبداعية',
  }

  for (const [key, value] of Object.entries(newSettings)) {
    await db.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  }
  console.log(`✅ ${Object.keys(newSettings).length} new settings added`)

  // Add a few sample gallery items (using Unsplash free images)
  const existingItems = await (db as any).galleryItem?.count?.() ?? 0
  if (existingItems === 0 && (db as any).galleryItem) {
    const sampleImages = [
      { type: 'image', url: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80', title: 'اجتماع فريق العمل', description: 'فريق سبرت في اجتماع تخطيطي', category: 'team', order: 1 },
      { type: 'image', url: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80', title: 'جلسة تصوير', description: 'خلف الكواليس في جلسة تصوير', category: 'behind', order: 2 },
      { type: 'image', url: 'https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?w=800&q=80', title: 'مكتبنا', description: 'بيئة عمل محفزة للإبداع', category: 'office', order: 3 },
      { type: 'image', url: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&q=80', title: 'اجتماع عملاء', description: 'نقاش استراتيجي مع العميل', category: 'meetings', order: 4 },
    ]

    for (const img of sampleImages) {
      await (db as any).galleryItem.create({ data: { ...img, active: true } })
    }
    console.log(`✅ ${sampleImages.length} sample gallery images created`)
  } else {
    console.log('ℹ️ Gallery items already exist or model not ready')
  }

  console.log('\n🎉 Seeding v5 complete!')
}

seedV5()
  .catch((e) => { console.error('❌ Seed error:', e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
