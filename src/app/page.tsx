'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/sections/Header'
import Hero from '@/components/sections/Hero'
import Stats from '@/components/sections/Stats'
import Services from '@/components/sections/Services'
import CaseStudy from '@/components/sections/CaseStudy'
import Testimonials from '@/components/sections/Testimonials'
import ImageGallery from '@/components/sections/ImageGallery'
import Contact from '@/components/sections/Contact'
import Comments from '@/components/sections/Comments'
import CustomSectionRenderer from '@/components/sections/CustomSectionRenderer'
import Footer from '@/components/sections/Footer'
import Chatbot from '@/components/chatbot/Chatbot'
import AdminPanel from '@/components/admin/AdminPanel'

export default function Home() {
  const [data, setData] = useState<any>(null)
  const [preloaderSettings, setPreloaderSettings] = useState<Record<string, string> | null>(null)
  const [adminOpen, setAdminOpen] = useState(false)

  // Fetch settings immediately for the preloader
  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => {
        setData(d)
        setPreloaderSettings(d.settings || {})
      })
      .catch(e => console.error('Failed to load data:', e))
  }, [])

  if (!data) {
    // Use preloader settings if available, otherwise default
    const settings = preloaderSettings || {}
    const logoImage = settings.logo_image
    const logoText = settings.logo_text || 'سبرت'
    const logoSubtitle = settings.logo_subtitle || 'وكالة سبرت للتسويق الرقمي'
    const logoBgColor = settings.logo_bg_color || '#0066ff'

    return (
      <div className="min-h-screen flex items-center justify-center bg-white relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 mesh-premium opacity-50" />
        <div className="absolute inset-0 aurora-bg opacity-5" />

        <div className="text-center relative z-10">
          {/* Animated logo with glow - uses settings */}
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-2xl blur-xl opacity-50 animate-pulse" style={{ background: `linear-gradient(135deg, ${logoBgColor}, ${logoBgColor}cc)` }} />
            {logoImage ? (
              <img src={logoImage} alt={logoText} className="relative w-20 h-20 object-contain rounded-2xl shadow-2xl" />
            ) : (
              <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/40 animate-glow" style={{ background: `linear-gradient(135deg, ${logoBgColor}, ${logoBgColor}cc)` }}>
                <span className="text-white font-black text-3xl">{logoText.charAt(0)}</span>
              </div>
            )}
          </div>

          {/* Brand name */}
          <h1 className="text-3xl font-black gradient-text mb-2">{logoText}</h1>
          {logoSubtitle && <p className="text-sm text-slate-500 mb-6">{logoSubtitle}</p>}

          {/* Modern loading bar */}
          <div className="w-48 h-1 bg-slate-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full gradient-bg-modern rounded-full progress-2026" />
          </div>

          <p className="mt-4 text-slate-400 text-sm">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  const s = data.settings || {}
  const show = (key: string) => s[key] !== '0'
  const galleryItems = data.galleryItems || []
  // Default: snap (short pages with transitions) - can switch to scroll (long page) from admin
  const pageMode = s.page_mode || 'snap'
  const isSnap = pageMode === 'snap'

  return (
    <main className={isSnap ? 'snap-y snap-mandatory h-screen overflow-y-scroll bg-white' : 'bg-white'}>
      <Header settings={s} />

      {show('show_hero') && <Hero settings={s} />}

      {show('show_stats') && <Stats stats={data.stats || []} settings={s} backgrounds={data.backgrounds || {}} />}

      {show('show_services') && <Services services={data.services || []} settings={s} backgrounds={data.backgrounds || {}} />}

      {show('show_case_study') && <CaseStudy settings={s} backgrounds={data.backgrounds || {}} />}

      {/* Render custom sections in their defined order */}
      {data.customSections?.map((cs: any) => (
        <CustomSectionRenderer key={cs.id} section={cs} />
      ))}

      {/* === Image Gallery === */}
      {show('show_gallery') && <ImageGallery items={galleryItems} settings={s} />}

      {show('show_testimonials') && <Testimonials testimonials={data.testimonials || []} settings={s} backgrounds={data.backgrounds || {}} />}

      {show('show_contact') && <Contact services={data.services || []} settings={s} backgrounds={data.backgrounds || {}} />}

      {show('show_comments') && <Comments comments={data.comments || []} settings={s} backgrounds={data.backgrounds || {}} />}

      <Footer settings={s} onOpenAdmin={() => setAdminOpen(true)} />

      {show('show_chatbot') && <Chatbot settings={s} />}
      <AdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} settings={s} />
    </main>
  )
}
