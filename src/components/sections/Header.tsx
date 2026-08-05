'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Sparkles } from 'lucide-react'
import Link from 'next/link'

interface HeaderProps {
  settings: Record<string, string>
}

export default function Header({ settings }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [logoExpanded, setLogoExpanded] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: '/services', label: 'خدماتنا' },
    { href: '/case-study', label: 'دراسة حالة' },
    { href: '/gallery', label: 'معرض الصور' },
    { href: '/videos', label: 'الفيديوهات' },
    { href: '/testimonials', label: 'آراء العملاء' },
    { href: '/contact', label: 'تواصل معنا' },
    { href: '/comments', label: 'التعليقات' },
  ]

  const logoText = settings.logo_text || 'سبرت'
  const logoSubtitle = settings.logo_subtitle || 'وكالة سبرت للتسويق الرقمي'
  const logoBgColor = settings.logo_bg_color || '#0066ff'
  const logoImage = settings.logo_image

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
          {/* Logo - click to expand (NOT navigate) */}
          <motion.button
            onClick={() => setLogoExpanded(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 group"
          >
            <motion.div>
              {logoImage ? (
                <motion.img
                  src={logoImage}
                  alt={logoText}
                  className="w-10 h-10 object-contain rounded-lg"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                />
              ) : (
                <motion.div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30"
                  style={{ background: `linear-gradient(135deg, ${logoBgColor}, ${logoBgColor}cc)` }}
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <span className="text-white font-black text-xl">
                    {logoText.charAt(0)}
                  </span>
                </motion.div>
              )}
            </motion.div>
            <div className="text-right">
              <div className={`font-black text-xl transition-colors ${
                scrolled ? 'text-slate-900' : 'text-slate-900'
              }`}>
                {logoText}
              </div>
              {logoSubtitle && (
                <div className="text-[10px] text-slate-500 leading-tight">{logoSubtitle}</div>
              )}
            </div>
            <Sparkles className="w-4 h-4 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-all font-medium text-sm animated-underline"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="btn-blue mr-2 px-5 py-2 rounded-lg text-sm font-bold"
            >
              ابدأ الآن
            </Link>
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
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 rounded-lg text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="block btn-blue text-center px-5 py-2 rounded-lg font-bold"
                >
                  ابدأ الآن
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      {/* === EXPANDED LOGO MODAL (يكبر عند الضغط) === */}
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
                className="w-48 h-48 mx-auto mb-8 flex items-center justify-center relative"
              >
                {logoImage ? (
                  <img src={logoImage} alt={logoText} className="w-full h-full object-contain" />
                ) : (
                  <div
                    className="w-full h-full rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/50"
                    style={{ background: `linear-gradient(135deg, ${logoBgColor}, ${logoBgColor}cc)` }}
                  >
                    <span className="text-white font-black text-9xl">{logoText.charAt(0)}</span>
                  </div>
                )}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-400 to-cyan-300 blur-2xl opacity-50 -z-10" />
              </motion.div>

              {/* Logo text (big) */}
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-6xl font-black gradient-text mb-4"
              >
                {logoText}
              </motion.h1>

              {/* Logo subtitle (the text under logo) */}
              {logoSubtitle && (
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-xl text-white/80 mb-2"
                >
                  {logoSubtitle}
                </motion.p>
              )}

              {/* Quick nav links */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="flex flex-wrap gap-2 justify-center max-w-md mx-auto mb-6 mt-8"
              >
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setLogoExpanded(false)}
                    className="px-4 py-2 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all text-sm"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/"
                  onClick={() => setLogoExpanded(false)}
                  className="px-4 py-2 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-all text-sm"
                >
                  الرئيسية
                </Link>
              </motion.div>

              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.9 }}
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
