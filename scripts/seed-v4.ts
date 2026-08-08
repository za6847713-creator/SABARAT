import { db } from '../src/lib/db'

async function seedV4() {
  console.log('🌱 Seeding v4 (Media blocks + stealth mode + regular code)...')

  // Update settings: ensure regular_admin_code is set
  await db.setting.upsert({
    where: { key: 'regular_admin_code' },
    update: {},
    create: { key: 'regular_admin_code', value: 'spert2026' },
  })

  // Update page_mode to scroll (short page) by default
  await db.setting.upsert({
    where: { key: 'page_mode' },
    update: { value: 'scroll' },
    create: { key: 'page_mode', value: 'scroll' },
  })

  console.log('✅ Settings updated')

  // Create a sample media block to demonstrate
  const existingBlocks = await db.mediaBlock.count()
  if (existingBlocks === 0) {
    await db.mediaBlock.create({
      data: {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800',
        caption: 'فريق سبرت في العمل',
        position: 'after_stats',
        size: 'large',
        alignment: 'center',
        order: 1,
        active: false, // disabled by default - admin can enable
      },
    })
    console.log('✅ Sample media block created (disabled)')
  }

  console.log('\n🎉 Seeding v4 complete!')
}

seedV4()
  .catch((e) => { console.error('❌ Seed error:', e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
