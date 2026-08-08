import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import ServiceDetailClient from './ServiceDetailClient'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { id } = await params

  // Fetch service
  const service = await db.service.findUnique({ where: { id } })
  if (!service || !service.active) {
    notFound()
  }

  // Fetch detail (if exists)
  let detail = null
  try {
    detail = await (db as any).serviceDetail.findUnique({ where: { serviceId: id } })
  } catch (e) {
    // ServiceDetail might not be ready
  }

  // Parse JSON fields
  const parseJSON = (str: string | null | undefined, fallback: any = []) => {
    if (!str) return fallback
    try { return JSON.parse(str) } catch { return fallback }
  }

  const data = {
    service,
    detail: detail ? {
      ...detail,
      features: parseJSON(detail.features, []),
      process: parseJSON(detail.process, []),
      portfolio: parseJSON(detail.portfolio, []),
      faqs: parseJSON(detail.faqs, []),
    } : null,
  }

  return <ServiceDetailClient data={data} />
}
