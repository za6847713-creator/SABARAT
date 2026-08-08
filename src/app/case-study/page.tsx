'use client'

import SectionPageWrapper from '@/components/sections/SectionPageWrapper'
import CaseStudy from '@/components/sections/CaseStudy'
import { useState, useEffect } from 'react'

export default function CaseStudyPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error(e))
  }, [])

  const settings = data?.settings || {}
  const backgrounds = data?.backgrounds || {}

  return (
    <SectionPageWrapper title="دراسة حالة" badge={settings.case_study_badge || 'دراسة'}>
      <CaseStudy settings={settings} backgrounds={backgrounds} />
    </SectionPageWrapper>
  )
}
