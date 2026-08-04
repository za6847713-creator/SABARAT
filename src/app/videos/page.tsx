'use client'

import SectionPageWrapper from '@/components/sections/SectionPageWrapper'
import VideoGallery from '@/components/sections/VideoGallery'
import { useState, useEffect } from 'react'

export default function VideosPage() {
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error(e))
  }, [])

  const settings = data?.settings || {}
  const galleryItems = data?.galleryItems || []

  return (
    <SectionPageWrapper title="معرض الفيديوهات" badge={settings.videos_badge || 'فيديو'}>
      <VideoGallery items={galleryItems} settings={settings} />
    </SectionPageWrapper>
  )
}
