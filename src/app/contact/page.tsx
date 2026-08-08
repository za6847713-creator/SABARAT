'use client'

import SectionPageWrapper from '@/components/sections/SectionPageWrapper'
import Contact from '@/components/sections/Contact'
import { useState, useEffect } from 'react'

export default function ContactPage() {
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
    <SectionPageWrapper title="تواصل معنا" badge={settings.contact_badge || 'تواصل'}>
      <Contact services={services} settings={settings} backgrounds={backgrounds} />
    </SectionPageWrapper>
  )
}
