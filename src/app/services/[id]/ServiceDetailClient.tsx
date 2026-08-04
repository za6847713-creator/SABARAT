'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Check, Clock, ChevronDown, MessageCircle, Sparkles, Home, Menu, X
} from 'lucide-react'
import * as LucideIcons from 'lucide-react'
import Header from '@/components/sections/Header'

interface ServiceDetailData {
  service: {
    id: string
    title: string
    description: string
    icon: string
  }
  detail: {
    heroTitle: string | null
    heroSubtitle: string | null
    overview: string | null
    features: Array<{ title: string; description: string; icon?: string }>
    process: Array<{ title: string; description: string; duration?: string }>
    portfolio: Array<{ url: string; type: string; caption?: string }>
    faqs: Array<{ question: string; answer: string }>
    ctaText: string | null
    bgColor: string | null
    textColor: string | null
  } | null
}

export default function ServiceDetailClient({ data }: { data: ServiceDetailData }) {
  const { service, detail } = data
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [menuOpen, setMenuOpen] = useState(false)

  // Load settings
  useEffect(() => {
    fetch('/api/public')
      .then(r => r.json())
      .then(d => setSettings(d.settings || {}))
      .catch(() => {})
  }, [])

  const IconComponent = (LucideIcons as any)[service.icon] || LucideIcons.Sparkles

  const heroTitle = detail?.heroTitle || service.title
  const heroSubtitle = detail?.heroSubtitle || service.description
  const overview = detail?.overview || service.description
  const features = detail?.features || []
  const process = detail?.process || []
  const portfolio = detail?.portfolio || []
  const faqs = detail?.faqs || []
  const ctaText = detail?.ctaText || `ابدأ مشروع ${service.title} معنا`

  const navLinks = [
    { href: '/#services', label: 'خدماتنا' },
    { href: '/#case-study', label: 'دراسة حالة' },
    { href: '/#gallery', label: 'معرض الصور' },
    { href: '/#videos', label: 'الفيديوهات' },
    { href: '/#testimonials', label: 'آراء العملاء' },
    { href: '/#contact', label: 'تواصل معنا' },
  ]

  return (
    <main className="min-h-screen bg-white">
      <Header settings={settings} />

      {/* === HERO === */}
      <section
        className="relative min-h-[80vh] flex items-center justify-center overflow-hidden py-20"
        style={{
          backgroundColor: detail?.bgColor || '#f0f7ff',
          color: detail?.textColor || '#0a1929',
        }}
      >
        {/* Animated background */}
        <div className="absolute inset-0 mesh-bg opacity-50" />
        <motion.div
          className="absolute top-20 right-20 w-72 h-72 rounded-full blur-3xl floating"
          style={{ background: 'radial-gradient(circle, rgba(0,102,255,0.3) 0%, transparent 70%)' }}
          animate={{ x: [0, 50, 0], y: [0, 30, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-20 left-20 w-96 h-96 rounded-full blur-3xl floating"
          style={{ background: 'radial-gradient(circle, rgba(0,184,255,0.3) 0%, transparent 70%)' }}
          animate={{ x: [0, -50, 0], y: [0, -30, 0], scale: [1, 1.3, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="container mx-auto px-6 relative z-10 text-center pt-20">
          {/* Back to home button - subtle */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm text-blue-700 text-sm font-medium border border-blue-200 hover:bg-white transition-all"
          >
            <Home className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          {/* Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, type: 'spring' }}
            className="w-24 h-24 rounded-3xl gradient-bg-modern flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/40 glow-pulse"
          >
            <IconComponent className="w-12 h-12 text-white" />
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-5xl md:text-7xl font-black mb-6 leading-tight"
          >
            <span className="gradient-text-animated">{heroTitle}</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-xl md:text-2xl text-slate-600 max-w-3xl mx-auto leading-relaxed mb-10"
          >
            {heroSubtitle}
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link
              href="/#contact"
              className="btn-blue px-8 py-4 rounded-xl text-lg font-bold flex items-center gap-2 group"
            >
              <span>{ctaText}</span>
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#overview"
              className="px-8 py-4 rounded-xl text-lg font-bold border-2 border-blue-200 text-blue-700 hover:bg-blue-50 transition-all"
            >
              تعرف على التفاصيل
            </Link>
          </motion.div>
        </div>
      </section>

      {/* === OVERVIEW === */}
      {overview && (
        <section id="overview" className="py-20 bg-white snap-start">
          <div className="container mx-auto px-6 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
                نظرة عامة
              </span>
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                <span className="gradient-text">عن الخدمة</span>
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl p-8 md:p-12 border border-blue-100 shadow-lg"
            >
              <p className="text-lg md:text-xl text-slate-700 leading-loose whitespace-pre-line">
                {overview}
              </p>
            </motion.div>
          </div>
        </section>
      )}

      {/* === FEATURES === */}
      {features.length > 0 && (
        <section className="py-20 bg-gradient-to-b from-white to-blue-50 snap-start">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
                المميزات
              </span>
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                <span className="gradient-text">ماذا نقدم لك؟</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {features.map((feature, i) => {
                const FIcon = (LucideIcons as any)[feature.icon || 'Check'] || LucideIcons.Check
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    whileHover={{ y: -8 }}
                    className="bg-white rounded-2xl p-6 border border-blue-100 shadow-sm card-hover"
                  >
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center mb-4">
                      <FIcon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                    <p className="text-slate-600">{feature.description}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* === PROCESS === */}
      {process.length > 0 && (
        <section className="py-20 bg-white snap-start">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
                آلية العمل
              </span>
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                <span className="gradient-text">كيف نعمل؟</span>
              </h2>
            </motion.div>

            <div className="max-w-4xl mx-auto relative">
              <div className="absolute right-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-200 via-blue-400 to-blue-200" />

              {process.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.2 }}
                  className="relative flex items-start mb-12 pr-24"
                >
                  <div className="absolute right-0 w-16 h-16 rounded-full gradient-bg-modern flex items-center justify-center shadow-lg border-4 border-white glow-pulse">
                    <span className="text-white font-black text-2xl">{i + 1}</span>
                  </div>
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 flex-1 card-hover">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold">{step.title}</h3>
                      {step.duration && (
                        <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {step.duration}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600">{step.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* === PORTFOLIO === */}
      {portfolio.length > 0 && (
        <section className="py-20 bg-gradient-to-b from-blue-50 to-white snap-start">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
                أعمالنا
              </span>
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                <span className="gradient-text">نماذج من أعمالنا</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {portfolio.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="aspect-square rounded-2xl overflow-hidden shadow-lg card-hover"
                >
                  {item.type === 'video' ? (
                    <video src={item.url} controls className="w-full h-full object-cover" />
                  ) : (
                    <img src={item.url} alt={item.caption || ''} className="w-full h-full object-cover" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* === FAQs === */}
      {faqs.length > 0 && (
        <section className="py-20 bg-white snap-start">
          <div className="container mx-auto px-6 max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
                الأسئلة الشائعة
              </span>
              <h2 className="text-4xl md:text-5xl font-black mb-4">
                <span className="gradient-text">أسئلة متكررة</span>
              </h2>
            </motion.div>

            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full p-4 flex items-center justify-between text-right hover:bg-slate-50 transition-all"
                  >
                    <span className="font-bold text-slate-900">{faq.question}</span>
                    <ChevronDown className={`w-5 h-5 text-blue-600 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="p-4 pt-0 text-slate-600 border-t border-slate-100"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* === FINAL CTA === */}
      <section className="py-20 gradient-bg-modern relative overflow-hidden snap-start">
        <div className="absolute inset-0 opacity-10">
          <div className="w-full h-full" style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '30px 30px',
          }} />
        </div>

        <div className="container mx-auto px-6 relative text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              {ctaText}؟
            </h2>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              تواصل معنا اليوم واحصل على استشارة مجانية وعرض سعر مخصص خلال 24 ساعة
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/#contact"
                className="bg-white text-blue-600 px-8 py-4 rounded-xl text-lg font-bold hover:bg-blue-50 transition-all flex items-center gap-2 group"
              >
                <MessageCircle className="w-5 h-5" />
                <span>تواصل معنا الآن</span>
              </Link>
              <Link
                href="/#services"
                className="bg-white/20 backdrop-blur-sm text-white border border-white/30 px-8 py-4 rounded-xl text-lg font-bold hover:bg-white/30 transition-all"
              >
                تصفح خدمات أخرى
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8 text-center">
        <p className="text-slate-400 text-sm">© 2026 سبرت. جميع الحقوق محفوظة.</p>
      </footer>
    </main>
  )
}
