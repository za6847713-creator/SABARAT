import { db } from '../src/lib/db'

async function test() {
  // Try to create a background
  const bg = await db.sectionBackground.upsert({
    where: { sectionKey: 'stats' },
    update: { bgColor: '#ff0000', textColor: '#ffffff' },
    create: { sectionKey: 'stats', bgColor: '#ff0000', textColor: '#ffffff' },
  })
  console.log('Created:', bg)

  // Verify
  const all = await db.sectionBackground.findMany()
  console.log(`Total now: ${all.length}`)
}

test().finally(() => process.exit(0))
