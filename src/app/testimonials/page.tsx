'use client'

import SectionPageWrapper from '@/components/sections/SectionPageWrapper'
import Testimonials from '@/components/sections/Testimonials'
import { useState, useEffect } from 'react'

export default function TestimonialsPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error(e))
  }, [])

  const settings = data?.settings || {}
  const testimonials = data?.testimonials || []
  const backgrounds = data?.backgrounds || {}

  return (
    <SectionPageWrapper title="آراء العملاء" badge={settings.testimonials_badge || 'شهادات'}>
      <Testimonials testimonials={testimonials} settings={settings} backgrounds={backgrounds} />
    </SectionPageWrapper>
  )
}
