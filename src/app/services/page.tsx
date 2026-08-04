'use client'

import SectionPageWrapper from '@/components/sections/SectionPageWrapper'
import Services from '@/components/sections/Services'
import { useState, useEffect } from 'react'

export default function ServicesPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error(e))
  }, [])

  const settings = data?.settings || {}
  const services = data?.services || []
  const backgrounds = data?.backgrounds || {}

  return (
    <SectionPageWrapper title="خدماتنا" badge={settings.services_badge || 'خدمات'}>
      <Services services={services} settings={settings} backgrounds={backgrounds} />
    </SectionPageWrapper>
  )
}
