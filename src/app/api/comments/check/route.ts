import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - check status of specific comment IDs (for users to see if their comment was approved)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const idsParam = searchParams.get('ids')

    if (!idsParam) {
      return NextResponse.json({ statuses: [] })
    }

    const ids = idsParam.split(',').filter(Boolean)
    if (ids.length === 0) {
      return NextResponse.json({ statuses: [] })
    }

    const comments = await db.comment.findMany({
      where: { id: { in: ids } },
      select: { id: true, status: true },
    })

    return NextResponse.json({
      statuses: comments.map(c => ({ id: c.id, status: c.status })),
    })
  } catch (e) {
    return NextResponse.json({ statuses: [] })
  }
}
