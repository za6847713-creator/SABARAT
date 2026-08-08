'use client'

import SectionPageWrapper from '@/components/sections/SectionPageWrapper'
import ImageGallery from '@/components/sections/ImageGallery'
import { useState, useEffect } from 'react'

export default function GalleryPage() {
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
    <SectionPageWrapper title="معرض الصور" badge={settings.gallery_badge || 'معرض'}>
      <ImageGallery items={galleryItems} settings={settings} />
    </SectionPageWrapper>
  )
}
