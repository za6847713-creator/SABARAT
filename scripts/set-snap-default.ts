import { db } from '../src/lib/db'

async function setDefaultSnap() {
  console.log('🔄 Setting snap as default page mode...')
  await db.setting.upsert({
    where: { key: 'page_mode' },
    update: { value: 'snap' },
    create: { key: 'page_mode', value: 'snap' },
  })
  console.log('✅ page_mode = snap (short pages with transitions)')
}

setDefaultSnap()
  .catch(console.error)
  .finally(() => process.exit(0))
