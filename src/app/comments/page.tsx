'use client'

import SectionPageWrapper from '@/components/sections/SectionPageWrapper'
import Comments from '@/components/sections/Comments'
import { useState, useEffect } from 'react'

export default function CommentsPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error(e))
  }, [])

  const settings = data?.settings || {}
  const comments = data?.comments || []
  const backgrounds = data?.backgrounds || {}

  return (
    <SectionPageWrapper title="التعليقات" badge={settings.comments_badge || 'تعليقات'}>
      <Comments comments={comments} settings={settings} backgrounds={backgrounds} />
    </SectionPageWrapper>
  )
}
