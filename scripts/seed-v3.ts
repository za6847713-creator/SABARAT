import { db } from '../src/lib/db'
import { hashPassword } from '../src/lib/auth'

async function seedV3() {
  console.log('🌱 Seeding v3 (Comments + Custom Sections + Backgrounds)...')

  // Update settings: add page_mode, show_comments, comments settings
  const newSettings: Record<string, string> = {
    'page_mode': 'scroll', // 'scroll' (default) or 'snap'
    'show_comments': '1',
    'comments_badge': 'مشاركة الزوار',
    'comments_title': 'تعليقات الزوار',
    'comments_subtitle': 'شاركنا رأيك! تظهر التعليقات بعد موافقة الإدارة.',
  }

  for (const [key, value] of Object.entries(newSettings)) {
    await db.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  }
  console.log(`✅ ${Object.keys(newSettings).length} new settings added`)

  // Create a few sample approved comments
  await db.comment.deleteMany({})
  const sampleComments = [
    { name: 'سارة المالكي', message: 'تعاملت مع سبرت وكانت تجربة رائعة! المحتوى احترافي والنتائج فاقت توقعاتي.', status: 'approved' as const },
    { name: 'عبدالله الحربي', message: 'فريق محترف ومتعاون، أنصح بالتعامل معهم بشدة.', status: 'approved' as const },
    { name: 'مها العنزي', message: 'السرعة في التنفيذ والجودة العالية تميز سبرت عن غيرها.', status: 'approved' as const },
  ]
  for (const c of sampleComments) {
    await db.comment.create({ data: c })
  }
  console.log(`✅ ${sampleComments.length} sample comments created`)

  // Create a sample custom section to show how it works
  const existingCustom = await db.customSection.count()
  if (existingCustom === 0) {
    await db.customSection.create({
      data: {
        title: 'لماذا تختار سبرت؟',
        subtitle: 'مميزاتنا',
        content: 'في سبرت، نؤمن أن النجاح يبدأ بفهم عميق لاحتياجاتك. نمتلك فريقاً من المبدعين السعوديين المتخصصين في كل مجال: من صناعة المحتوى إلى التسويق الرقمي. ما يميزنا هو الجمع بين الإبداع والبيانات - لا نقدم محتوى جميلاً فقط، بل نقدم نتائج قابلة للقياس. مع أكثر من 10 سنوات خبرة و120+ حملة ناجحة، نضمن لك نمواً حقيقياً ومستداماً لعلامتك التجارية.',
        layout: 'standard',
        bgColor: '#f0f7ff',
        textColor: '#0a1929',
        order: 1,
        active: true,
      },
    })
    console.log('✅ Sample custom section created')
  }

  console.log('\n🎉 Seeding v3 complete!')
}

seedV3()
  .catch((e) => { console.error('❌ Seed error:', e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
