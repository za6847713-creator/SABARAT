import { db } from '../src/lib/db'

async function check() {
  const bgs = await db.sectionBackground.findMany()
  console.log(`Total backgrounds in DB: ${bgs.length}`)
  for (const b of bgs) {
    console.log(`  ${b.sectionKey}: bgColor=${b.bgColor}, textColor=${b.textColor}, bgImage=${b.bgImage ? 'YES' : 'NO'}`)
  }
}

check().finally(() => process.exit(0))
