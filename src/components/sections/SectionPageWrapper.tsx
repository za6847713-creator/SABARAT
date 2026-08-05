'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/sections/Header'
import Footer from '@/components/sections/Footer'
import AdminPanel from '@/components/admin/AdminPanel'
import Chatbot from '@/components/chatbot/Chatbot'
import Link from 'next/link'
import { Home } from 'lucide-react'

interface SectionPageWrapperProps {
  children: React.ReactNode
  title: string
  badge?: string
}

export default function SectionPageWrapper({ children, title, badge }: SectionPageWrapperProps) {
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
      <div className="min-h-screen flex items-center justify-center bg-white relative overflow-hidden">
        <div className="absolute inset-0 mesh-premium opacity-50" />
        <div className="absolute inset-0 aurora-bg opacity-5" />
        <div className="text-center relative z-10">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-2xl gradient-bg-modern blur-xl opacity-50 animate-pulse" />
            <div className="relative w-20 h-20 rounded-2xl gradient-bg-modern flex items-center justify-center shadow-2xl shadow-blue-500/40 animate-glow">
              <span className="text-white font-black text-3xl">س</span>
            </div>
          </div>
          <h1 className="text-3xl font-black gradient-text mb-2">سبرت</h1>
          <p className="text-sm text-slate-500 mb-6">وكالة سبرت للتسويق الرقمي</p>
          <div className="w-48 h-1 bg-slate-200 rounded-full overflow-hidden mx-auto">
            <div className="h-full gradient-bg-modern rounded-full progress-2026" />
          </div>
          <p className="mt-4 text-slate-400 text-sm">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  const s = data.settings || {}

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header settings={s} />

      {/* Page title section */}
      <section className="pt-32 pb-8 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-6 text-center">
          {/* Back to home button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-white text-blue-700 text-sm font-medium border border-blue-200 hover:bg-blue-50 transition-all shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          {badge && (
            <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
              {badge}
            </span>
          )}
          <h1 className="text-4xl md:text-6xl font-black mb-2">
            <span className="gradient-text">{title}</span>
          </h1>
        </div>
      </section>

      {/* Page content */}
      <div className="flex-1">
        {children}
      </div>

      <Footer settings={s} onOpenAdmin={() => setAdminOpen(true)} />

      {s.show_chatbot !== '0' && <Chatbot settings={s} />}
      <AdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} settings={s} />
    </div>
  )
}
