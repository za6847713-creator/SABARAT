'use client'

import { useState, useEffect } from 'react'
import { Instagram, Twitter, Youtube, MessageCircle, Mail, Phone, MapPin, Shield, ExternalLink } from 'lucide-react'

interface FooterProps {
  settings: Record<string, string>
  onOpenAdmin: () => void
}

export default function Footer({ settings, onOpenAdmin }: FooterProps) {
  const [clickCount, setClickCount] = useState(0)
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a' || e.key === 'ش')) {
        e.preventDefault()
        onOpenAdmin()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onOpenAdmin])

  // 3 clicks to open admin (was 2)
  const handleSecretClick = () => {
    const next = clickCount + 1
    if (next >= 3) {
      setClickCount(0)
      onOpenAdmin()
    } else {
      setClickCount(next)
      setShowHint(true)
      setTimeout(() => setShowHint(false), 2000)
    }
  }

  // Social links - only show if URL is set and not '#'
  const socialLinks = [
    { icon: Instagram, url: settings.instagram, label: 'إنستغرام', color: 'hover:bg-pink-500', showKey: 'show_instagram' },
    { icon: Twitter, url: settings.twitter, label: 'تويتر', color: 'hover:bg-blue-400', showKey: 'show_twitter' },
    { icon: Youtube, url: settings.youtube, label: 'يوتيوب', color: 'hover:bg-red-500', showKey: 'show_youtube' },
  ].filter(s => s.url && s.url !== '#' && s.url.trim() !== '')

  const whatsappNumber = settings.whatsapp || '966500000000'
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent('مرحباً، أريد الاستفسار عن خدماتكم')}`

  return (
    <footer className="relative bg-gradient-to-b from-slate-900 to-blue-950 text-white pt-20 pb-8 overflow-hidden snap-start">
      <div className="absolute inset-0 opacity-5">
        <div className="w-full h-full"
          style={{
            backgroundImage: 'radial-gradient(circle, #00b8ff 1px, transparent 1px)',
            backgroundSize: '30px 30px',
          }}
        />
      </div>

      {/* WhatsApp floating button */}
      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 z-40 w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center shadow-lg shadow-green-500/40 transition-all hover:scale-110 animate-glow"
        aria-label="تواصل عبر واتساب"
      >
        <MessageCircle className="w-7 h-7 text-white" />
      </a>

      <div className="container mx-auto px-6 relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-2">
              {settings.logo_image ? (
                <img src={settings.logo_image} alt={settings.logo_text || 'Logo'} className="w-10 h-10 object-contain rounded-lg" />
              ) : (
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${settings.logo_bg_color || '#0066ff'}, ${settings.logo_bg_color ? settings.logo_bg_color + 'cc' : '#00b8ff'})` }}
                >
                  <span className="text-white font-black text-xl">
                    {(settings.logo_text || 'س').charAt(0)}
                  </span>
                </div>
              )}
              <span className="text-2xl font-black">{settings.logo_text || 'سبرت'}</span>
            </div>
            {/* Logo subtitle (النص تحت الشعار) */}
            {settings.logo_subtitle && (
              <p className="text-blue-300 text-sm mb-4 font-medium">{settings.logo_subtitle}</p>
            )}
            <p className="text-slate-400 leading-relaxed mb-4">
              {settings.footer_about || 'وكالة متخصصة في صناعة المحتوى والتسويق الرقمي'}
            </p>
            <div className="flex gap-2">
              {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-10 h-10 rounded-lg bg-white/10 hover:text-white flex items-center justify-center transition-all ${social.color}`}
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-blue-300">{settings.footer_quick_links || 'روابط سريعة'}</h3>
            <ul className="space-y-2">
              <li><a href="/services" className="text-slate-400 hover:text-blue-300 transition-colors">خدماتنا</a></li>
              <li><a href="/case-study" className="text-slate-400 hover:text-blue-300 transition-colors">دراسة حالة</a></li>
              <li><a href="/testimonials" className="text-slate-400 hover:text-blue-300 transition-colors">آراء العملاء</a></li>
              <li><a href="/contact" className="text-slate-400 hover:text-blue-300 transition-colors">تواصل معنا</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-blue-300">{settings.footer_services || 'خدماتنا'}</h3>
            <ul className="space-y-2">
              <li><a href="/services" className="text-slate-400 hover:text-blue-300 transition-colors">صناعة المحتوى</a></li>
              <li><a href="/services" className="text-slate-400 hover:text-blue-300 transition-colors">إدارة السوشيال ميديا</a></li>
              <li><a href="/services" className="text-slate-400 hover:text-blue-300 transition-colors">تسويق المؤثرين</a></li>
              <li><a href="/services" className="text-slate-400 hover:text-blue-300 transition-colors">الإعلانات الممولة</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-blue-300">{settings.footer_contact_info || 'معلومات التواصل'}</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-slate-400">
                <Phone className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <span dir="ltr">{settings.phone || '+966500000000'}</span>
              </li>
              <li className="flex items-center gap-3 text-slate-400">
                <Mail className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <span>{settings.email || 'info@spert.sa'}</span>
              </li>
              <li className="flex items-center gap-3 text-slate-400">
                <MapPin className="w-5 h-5 text-blue-400 flex-shrink-0" />
                <span>{settings.address || 'الرياض، المملكة العربية السعودية'}</span>
              </li>
              <li>
                <a
                  href={settings.instagram || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors text-sm"
                >
                  <Instagram className="w-4 h-4" />
                  <span>@sabaratye</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 text-sm">
            {settings.footer_copyright || '© 2026 سبرت. جميع الحقوق محفوظة.'}
          </p>

          {/* Hidden admin button - 3 clicks
              الموقع: في الفوتر السفلي، بين "© 2026 سبرت..." و "صُنع بحب..."
              دائرة صغيرة جداً (•) بدون أي نص — تتحول للأزرق عند مرور الماوس */}
          <button
            onClick={handleSecretClick}
            className="relative w-2.5 h-2.5 rounded-full bg-slate-600/40 hover:bg-blue-500 hover:scale-150 transition-all cursor-pointer opacity-50 hover:opacity-100"
            aria-label="·"
            title=""
          >
            {showHint && (
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-blue-600 text-xs text-white whitespace-nowrap shadow-lg pointer-events-none">
                {clickCount === 1 ? '٢' : clickCount === 2 ? '١' : '٣'}
              </span>
            )}
          </button>

          <p className="text-slate-500 text-xs flex items-center gap-1">
            {settings.footer_made_with || 'صُنع بإتقان في المملكة العربية السعودية'}
            <span className="inline-block">🇸🇦</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
