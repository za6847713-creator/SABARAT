'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Sparkles, Grid3x3 } from 'lucide-react'
import Link from 'next/link'

interface HeaderProps {
  settings: Record<string, string>
}

export default function Header({ settings }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [logoExpanded, setLogoExpanded] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [quickNavOpen, setQuickNavOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: '#services', label: 'خدماتنا', icon: '🎯' },
    { href: '#case-study', label: 'دراسة حالة', icon: '📊' },
    { href: '#gallery', label: 'معرض الصور', icon: '🖼️' },
    { href: '#videos', label: 'الفيديوهات', icon: '🎬' },
    { href: '#testimonials', label: 'آراء العملاء', icon: '⭐' },
    { href: '#contact', label: 'تواصل معنا', icon: '📞' },
    { href: '#comments', label: 'التعليقات', icon: '💬' },
  ]

  const quickNavLinks = [
    { href: '#hero', label: 'البداية', icon: '🏠', color: 'from-blue-500 to-cyan-500' },
    { href: '#services', label: 'الخدمات', icon: '🎯', color: 'from-purple-500 to-pink-500' },
    { href: '#gallery', label: 'الصور', icon: '🖼️', color: 'from-orange-500 to-red-500' },
    { href: '#videos', label: 'الفيديو', icon: '🎬', color: 'from-green-500 to-emerald-500' },
    { href: '#contact', label: 'تواصل', icon: '📞', color: 'from-yellow-500 to-orange-500' },
  ]

  return (
    <>
      {/* Top Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-md py-2' : 'bg-transparent py-4'
        }`}
      >
        <div className="container mx-auto px-6 flex items-center justify-between">
          {/* Logo - click to expand */}
          <motion.button
            onClick={() => setLogoExpanded(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 group"
          >
            {settings.logo_image ? (
              <motion.img
                src={settings.logo_image}
                alt={settings.logo_text || 'Logo'}
                className="w-10 h-10 object-contain rounded-lg"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
              />
            ) : (
              <motion.div
                className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
                style={{ background: `linear-gradient(135deg, ${settings.logo_bg_color || '#0066ff'}, ${settings.logo_bg_color ? settings.logo_bg_color + 'cc' : '#00b8ff'})` }}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
              >
                <span className="text-white font-black text-xl">
                  {(settings.logo_text || 'س').charAt(0)}
                </span>
              </motion.div>
            )}
            <span className={`font-black text-xl transition-colors ${
              scrolled ? 'text-slate-900' : 'text-slate-900'
            }`}>
              {settings.logo_text || 'سبرت'}
            </span>
            <Sparkles className="w-4 h-4 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-all font-medium text-sm flex items-center gap-1"
              >
                <span className="text-xs">{link.icon}</span>
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              className="btn-blue mr-2 px-5 py-2 rounded-lg text-sm font-bold"
            >
              ابدأ الآن
            </a>
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden bg-white border-t border-slate-100 overflow-hidden"
            >
              <div className="container mx-auto px-6 py-4 space-y-2">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <span>{link.icon}</span>
                    {link.label}
                  </a>
                ))}
                <a
                  href="#contact"
                  onClick={() => setMenuOpen(false)}
                  className="block btn-blue text-center px-5 py-2 rounded-lg font-bold"
                >
                  ابدأ الآن
                </a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      {/* === Floating Quick Navigation === */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1 }}
        onClick={() => setQuickNavOpen(!quickNavOpen)}
        className="fixed left-6 bottom-24 z-40 w-14 h-14 rounded-full gradient-bg-modern flex items-center justify-center shadow-2xl shadow-blue-500/40 hover:scale-110 transition-transform"
        aria-label="التنقل السريع"
      >
        <motion.div
          animate={{ rotate: quickNavOpen ? 90 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <Grid3x3 className="w-6 h-6 text-white" />
        </motion.div>
      </motion.button>

      {/* Quick Nav Menu */}
      <AnimatePresence>
        {quickNavOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed left-6 bottom-44 z-40 bg-white rounded-2xl shadow-2xl border border-blue-100 p-3 w-56"
          >
            <p className="text-xs text-slate-500 mb-2 px-2 font-medium">التنقل السريع</p>
            <div className="space-y-1">
              {quickNavLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setQuickNavOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 transition-all group"
                >
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${link.color} flex items-center justify-center text-sm`}>
                    {link.icon}
                  </div>
                  <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700">
                    {link.label}
                  </span>
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Logo Modal */}
      <AnimatePresence>
        {logoExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLogoExpanded(false)}
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.6 }}
              className="text-center"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Large animated logo */}
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 10, 0],
                  scale: [1, 1.05, 1],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-48 h-48 mx-auto mb-8 rounded-3xl gradient-bg-modern flex items-center justify-center shadow-2xl shadow-blue-500/50 relative"
              >
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-400 to-cyan-300 blur-2xl opacity-50" />
                <span className="relative text-white font-black text-9xl">س</span>
              </motion.div>

              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-6xl font-black gradient-text mb-4"
              >
                {settings.logo_text || 'سبرت'}
              </motion.h1>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-xl text-white/80 mb-2"
              >
                {settings.hero_badge || 'وكالة سبرت للتسويق الرقمي'}
              </motion.p>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-lg text-white/60 mb-8"
              >
                {settings.hero_title || 'نصنع المحتوى الذي يصنع الفرق'}
              </motion.p>

              {/* Quick links from logo modal */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="flex flex-wrap gap-2 justify-center max-w-md mx-auto mb-6"
              >
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setLogoExpanded(false)}
                    className="px-4 py-2 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all text-sm flex items-center gap-1"
                  >
                    <span>{link.icon}</span>
                    {link.label}
                  </a>
                ))}
              </motion.div>

              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.1 }}
                onClick={() => setLogoExpanded(false)}
                className="px-8 py-3 rounded-xl bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all font-medium"
              >
                إغلاق
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
