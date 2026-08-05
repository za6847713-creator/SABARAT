import { db } from '../src/lib/db'

async function update() {
  await db.setting.upsert({
    where: { key: 'footer_made_with' },
    update: { value: 'صُنع بإتقان في المملكة العربية السعودية' },
    create: { key: 'footer_made_with', value: 'صُنع بإتقان في المملكة العربية السعودية' },
  })
  console.log('✅ Updated footer_made_with')
}

update().finally(() => process.exit(0))
