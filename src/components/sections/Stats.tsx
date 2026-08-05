'use client'

import { motion } from 'framer-motion'
import { useInView, useCountUp } from '@/hooks/use-count-up'
import * as LucideIcons from 'lucide-react'

interface Stat {
  id: string
  key: string
  label: string
  value: number
  icon: string | null
}

export default function Stats({ stats, settings, backgrounds }: { stats: Stat[]; settings: Record<string, string>; backgrounds?: Record<string, any> }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.3)

  const bg = backgrounds?.stats
  const hasCustomBg = bg && (bg.bgColor || bg.bgImage)
  const bgStyle: React.CSSProperties = {}
  if (hasCustomBg) {
    if (bg.bgColor) bgStyle.backgroundColor = bg.bgColor
    if (bg.bgImage) {
      bgStyle.backgroundImage = `url(${bg.bgImage})`
      bgStyle.backgroundSize = 'cover'
      bgStyle.backgroundPosition = 'center'
    }
  }
  const textStyle: React.CSSProperties = bg?.textColor ? { color: bg.textColor } : {}

  return (
    <section
      ref={ref}
      className={`py-12 relative overflow-hidden snap-start ${!hasCustomBg ? 'bg-gradient-to-b from-white to-blue-50' : ''}`}
      style={bgStyle}
    >
      {bg?.bgImage && bg?.overlay && (
        <div className="absolute inset-0" style={{ backgroundColor: bg.overlay }} />
      )}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full"
          style={{
            backgroundImage: 'radial-gradient(circle, #0066ff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="container mx-auto px-6 relative" style={textStyle}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 border border-blue-200">
            {settings.stats_badge || 'إنجازاتنا'}
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">{settings.stats_title || 'أرقام تتحدث عن نجاحنا'}</span>
          </h2>
          <p className="text-xl text-slate-600">{settings.stats_subtitle || 'إنجازات حقيقية بأرقام حقيقية'}</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCard key={stat.id} stat={stat} index={index} inView={inView} />
          ))}
        </div>
      </div>
    </section>
  )
}

function StatCard({ stat, index, inView }: { stat: Stat; index: number; inView: boolean }) {
  const count = useCountUp(stat.value, 1800, inView)
  const IconComponent = stat.icon ? (LucideIcons as any)[stat.icon] : null

  const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M'
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
    return n.toLocaleString('en-US')
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -8, scale: 1.03 }}
      className="relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
      <div className="relative bg-white rounded-2xl p-8 border border-blue-100 shadow-lg card-hover">
        {IconComponent && (
          <div className="w-14 h-14 rounded-xl gradient-bg flex items-center justify-center mb-4 mx-auto">
            <IconComponent className="w-7 h-7 text-white" />
          </div>
        )}
        <div className="text-4xl md:text-5xl font-black gradient-text mb-2 text-center">
          {formatNumber(count)}
        </div>
        <div className="text-lg text-slate-600 text-center font-medium">{stat.label}</div>
      </div>
    </motion.div>
  )
}
