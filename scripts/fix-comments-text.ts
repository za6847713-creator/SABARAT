import { db } from '../src/lib/db'

async function fixCommentsText() {
  await db.setting.upsert({
    where: { key: 'comments_subtitle' },
    update: { value: 'شاركنا رأيك!' },
    create: { key: 'comments_subtitle', value: 'شاركنا رأيك!' },
  })
  console.log('✅ Updated comments_subtitle')
}

fixCommentsText().finally(() => process.exit(0))
