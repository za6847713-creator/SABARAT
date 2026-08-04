'use client'

import { useState, useEffect } from 'react'
import Hero from '@/components/sections/Hero'
import Stats from '@/components/sections/Stats'
import Services from '@/components/sections/Services'
import CaseStudy from '@/components/sections/CaseStudy'
import Testimonials from '@/components/sections/Testimonials'
import Contact from '@/components/sections/Contact'
import Footer from '@/components/sections/Footer'
import Chatbot from '@/components/chatbot/Chatbot'
import AdminPanel from '@/components/admin/AdminPanel'

interface Service {
  id: string
  title: string
  description: string
  icon: string
}

interface Testimonial {
  id: string
  name: string
  role: string
  content: string
  image: string | null
  rating: number
}

interface Stat {
  id: string
  key: string
  label: string
  value: number
  icon: string | null
}

export default function Home() {
  const [data, setData] = useState<{
    services: Service[]
    testimonials: Testimonial[]
    stats: Stat[]
    settings: Record<string, string>
  } | null>(null)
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

  return (
    <main className="min-h-screen flex flex-col bg-white">
      <Hero settings={data.settings} />
      <Stats stats={data.stats} />
      <Services services={data.services} />
      <CaseStudy />
      <Testimonials testimonials={data.testimonials} />
      <Contact services={data.services} />
      <Footer settings={data.settings} onOpenAdmin={() => setAdminOpen(true)} />
      <Chatbot />
      <AdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
    </main>
  )
}
