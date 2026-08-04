'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/sections/Header'
import Hero from '@/components/sections/Hero'
import Stats from '@/components/sections/Stats'
import Services from '@/components/sections/Services'
import CaseStudy from '@/components/sections/CaseStudy'
import Testimonials from '@/components/sections/Testimonials'
import Contact from '@/components/sections/Contact'
import Comments from '@/components/sections/Comments'
import CustomSectionRenderer from '@/components/sections/CustomSectionRenderer'
import MediaBlockRenderer from '@/components/sections/MediaBlockRenderer'
import Footer from '@/components/sections/Footer'
import Chatbot from '@/components/chatbot/Chatbot'
import AdminPanel from '@/components/admin/AdminPanel'

export default function Home() {
  const [data, setData] = useState<any>(null)
  const [adminOpen, setAdminOpen] = useState(false)

  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => setData(d))
      .catch(e => console.error('Failed to load data:', e))
  }, [])

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-bg flex items-center justify-center animate-pulse">
            <span className="text-white font-black text-2xl">س</span>
          </div>
          <div className="w-8 h-8 mx-auto border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="mt-4 text-slate-600">جاري تحميل سبرت...</p>
        </div>
      </div>
    )
  }

  const s = data.settings || {}
  const show = (key: string) => s[key] !== '0'
  const mediaBlocks = data.mediaBlocks || []
  const pageMode = s.page_mode || 'scroll'
  const isSnap = pageMode === 'snap'

  return (
    <main className={isSnap ? 'snap-y snap-mandatory h-screen overflow-y-scroll bg-white' : 'bg-white'}>
      <Header settings={s} />

      {show('show_hero') && <Hero settings={s} />}
      <MediaBlockRenderer blocks={mediaBlocks} position="after_hero" />

      {show('show_stats') && <Stats stats={data.stats || []} settings={s} backgrounds={data.backgrounds || {}} />}
      <MediaBlockRenderer blocks={mediaBlocks} position="after_stats" />

      {show('show_services') && <Services services={data.services || []} settings={s} backgrounds={data.backgrounds || {}} />}
      <MediaBlockRenderer blocks={mediaBlocks} position="after_services" />

      {show('show_case_study') && <CaseStudy settings={s} backgrounds={data.backgrounds || {}} />}
      <MediaBlockRenderer blocks={mediaBlocks} position="after_case_study" />

      {/* Render custom sections in their defined order */}
      {data.customSections?.map((cs: any) => (
        <CustomSectionRenderer key={cs.id} section={cs} />
      ))}

      {show('show_testimonials') && <Testimonials testimonials={data.testimonials || []} settings={s} backgrounds={data.backgrounds || {}} />}
      <MediaBlockRenderer blocks={mediaBlocks} position="after_testimonials" />

      <MediaBlockRenderer blocks={mediaBlocks} position="before_contact" />
      {show('show_contact') && <Contact services={data.services || []} settings={s} backgrounds={data.backgrounds || {}} />}
      <MediaBlockRenderer blocks={mediaBlocks} position="after_contact" />

      <MediaBlockRenderer blocks={mediaBlocks} position="before_comments" />
      {show('show_comments') && <Comments comments={data.comments || []} settings={s} backgrounds={data.backgrounds || {}} />}
      <MediaBlockRenderer blocks={mediaBlocks} position="after_comments" />

      <MediaBlockRenderer blocks={mediaBlocks} position="before_footer" />
      <Footer settings={s} onOpenAdmin={() => setAdminOpen(true)} />

      {show('show_chatbot') && <Chatbot settings={s} />}
      <AdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
    </main>
  )
}
