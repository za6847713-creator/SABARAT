import { db } from '../src/lib/db'

async function update() {
  // Change "Saudi Arabia" to "Yemen" in all relevant settings
  await db.setting.upsert({
    where: { key: 'footer_made_with' },
    update: { value: 'صُنع بإتقان في اليمن' },
    create: { key: 'footer_made_with', value: 'صُنع بإتقان في اليمن' },
  })
  console.log('✅ Updated footer_made_with to Yemen')

  // Update address if it mentions Saudi Arabia
  const address = await db.setting.findUnique({ where: { key: 'address' } })
  if (address && address.value.includes('السعودية')) {
    await db.setting.update({
      where: { key: 'address' },
      data: { value: address.value.replace('السعودية', 'اليمن') },
    })
    console.log('✅ Updated address to Yemen')
  }
}

update().finally(() => process.exit(0))
