'use client'

import { motion } from 'framer-motion'
import { useInView } from '@/hooks/use-count-up'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import * as LucideIcons from 'lucide-react'
import Link from 'next/link'

interface Service {
  id: string
  title: string
  description: string
  icon: string
}

export default function Services({ services, settings, backgrounds }: { services: Service[]; settings: Record<string, string>; backgrounds?: Record<string, any> }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.1)

  const bg = backgrounds?.services
  const bgStyle: React.CSSProperties = {}
  if (bg?.bgColor) bgStyle.backgroundColor = bg.bgColor
  if (bg?.bgImage) {
    bgStyle.backgroundImage = `url(${bg.bgImage})`
    bgStyle.backgroundSize = 'cover'
    bgStyle.backgroundPosition = 'center'
  }
  const textStyle: React.CSSProperties = bg?.textColor ? { color: bg.textColor } : {}

  return (
    <section id="services" ref={ref} className="py-14 bg-white relative overflow-hidden snap-start" style={bgStyle}>
      {bg?.bgImage && bg?.overlay && (
        <div className="absolute inset-0" style={{ backgroundColor: bg.overlay }} />
      )}
      {/* Modern mesh background */}
      <div className="absolute inset-0 mesh-bg opacity-30 pointer-events-none" />

      <div className="container mx-auto px-6 relative" style={textStyle}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
            {settings.services_badge || 'خدماتنا'}
          </span>
          <h2 className="text-4xl md:text-6xl font-black mb-4">
            <span className="gradient-text">{settings.services_title || 'حلول متكاملة لنمو علامتك'}</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {settings.services_subtitle || 'اضغط على أي خدمة لتتعرف عليها بالتفصيل'}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {services.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} inView={inView} ctaText={settings.services_cta || 'احصل على عرض سعر'} />
          ))}
        </div>

        {/* Modern hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 1 }}
          className="text-center mt-8"
        >
          <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span>اضغط على أي بطاقة للانتقال لصفحة الخدمة التفصيلية</span>
          </p>
        </motion.div>
      </div>
    </section>
  )
}

function ServiceCard({ service, index, inView, ctaText }: { service: Service; index: number; inView: boolean; ctaText: string }) {
  const IconComponent = (LucideIcons as any)[service.icon] || LucideIcons.Sparkles

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
            <Link href={`/services/${service.id}`} className="block h-full">
            <div
              whileHover={{ y: -10 }}
              className="group relative bg-white rounded-2xl p-8 border-2 border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-300 hover:border-blue-400 cursor-pointer h-full service-card-2026"
            >
              {/* Glow effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-cyan-400/0 group-hover:from-blue-500/5 group-hover:to-cyan-400/5 rounded-2xl transition-all duration-500" />

              <div className="relative">
                {/* Icon with animated gradient */}
                <div className="w-16 h-16 rounded-2xl gradient-bg-modern flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg shadow-blue-500/30">
                  <IconComponent className="w-8 h-8 text-white" />
                </div>

                {/* Title */}
                <h3 className="text-2xl font-bold mb-3 text-slate-900 group-hover:text-blue-700 transition-colors">
                  {service.title}
                </h3>

                {/* Description */}
                <p className="text-slate-600 mb-6 leading-relaxed">{service.description}</p>

                {/* CTA with arrow */}
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 transition-all group-hover:gap-3">
                  <span>اعرف المزيد</span>
                  <ArrowLeft className="w-4 h-4" />
                </div>
              </div>
            </div>
            </Link>
    </motion.div>
  )
}
