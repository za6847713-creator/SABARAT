import { db } from '../src/lib/db'

async function checkGallery() {
  const items = await (db as any).galleryItem.findMany({
    orderBy: { createdAt: 'desc' },
  })
  console.log(`Total items in DB: ${items.length}`)
  for (const item of items) {
    console.log(`  id: ${item.id}`)
    console.log(`  type: ${item.type}`)
    console.log(`  url: ${item.url}`)
    console.log(`  title: ${item.title}`)
    console.log(`  active: ${item.active}`)
    console.log(`  fileSize: ${item.fileSize}`)
    console.log('---')
  }
}

checkGallery().finally(() => process.exit(0))
