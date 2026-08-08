import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Smart chatbot: matches user message against 1000+ keyword responses
export async function POST(req: NextRequest) {
  try {
    const { message, name, phone } = await req.json()
    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'رسالة فارغة' }, { status: 400 })
    }

    const normalized = message.trim().toLowerCase()
    const words = normalized.split(/\s+/).filter(Boolean)

    // Fetch all responses
    const allResponses = await db.chatbotResponse.findMany()
    const responseMap = new Map(allResponses.map(r => [r.keyword.toLowerCase(), r.response]))

    // Try to find best matching keyword
    let bestResponse: string | null = null
    let bestScore = 0

    for (const [keyword, response] of responseMap) {
      // Exact match
      if (normalized === keyword) {
        bestResponse = response
        bestScore = 100
        break
      }
      // Keyword contained in message
      if (normalized.includes(keyword) && keyword.length > bestScore) {
        bestResponse = response
        bestScore = keyword.length
      }
      // Word match
      for (const w of words) {
        if (w === keyword && keyword.length > bestScore) {
          bestResponse = response
          bestScore = keyword.length
          break
        }
        // Partial word match (for Arabic)
        if (w.length > 2 && (w.includes(keyword) || keyword.includes(w)) && Math.min(w.length, keyword.length) > bestScore) {
          bestResponse = response
          bestScore = Math.min(w.length, keyword.length)
        }
      }
    }

    if (!bestResponse) {
      bestResponse = `مرحباً! 🤝 لم أفهم سؤالك تماماً.\n\nيمكنني مساعدتك في:\n• الاستفسار عن خدماتنا (صناعة محتوى، سوشيال ميديا، مؤثرين، إعلانات، مواقع)\n• الأسعار والتكلفة\n• طريقة البدء والتواصل\n• مدة التنفيذ\n• وغيرها الكثير!\n\nجرّب صياغة سؤالك بشكل مختلف، أو املأ نموذج التواصل وسيتواصل معك فريقنا قريباً. 📞`
    }

    // Save lead if contact info provided
    if (name || phone) {
      await db.chatbotLead.create({
        data: {
          name: name || null,
          phone: phone || null,
          message,
        },
      })
    }

    return NextResponse.json({
      success: true,
      response: bestResponse,
    })
  } catch (e) {
    console.error('Chatbot error:', e)
    return NextResponse.json({ error: 'خطأ في الخادم' }, { status: 500 })
  }
}
