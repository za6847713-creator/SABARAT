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
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl gradient-bg flex items-center justify-center animate-pulse">
            <span className="text-white font-black text-2xl">س</span>
          </div>
          <div className="w-8 h-8 mx-auto border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="mt-4 text-slate-600">جاري التحميل...</p>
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
