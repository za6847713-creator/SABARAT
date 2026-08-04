'use client'

import { motion } from 'framer-motion'
import { Image as ImageIcon, Video, FileText } from 'lucide-react'

interface CustomSection {
  id: string
  title: string
  subtitle: string | null
  content: string
  layout: string
  bgImage: string | null
  bgColor: string | null
  textColor: string | null
  mediaUrls: string | null
  order: number
}

export default function CustomSectionRenderer({ section }: { section: CustomSection }) {
  const media: string[] = section.mediaUrls ? JSON.parse(section.mediaUrls) : []
  const isVideo = (url: string) => url.toLowerCase().endsWith('.mp4') || url.toLowerCase().endsWith('.webm')

  return (
    <section
      className="py-20 relative overflow-hidden snap-start"
      style={{
        backgroundColor: section.bgColor || '#ffffff',
        color: section.textColor || '#0f172a',
        backgroundImage: section.bgImage ? `url(${section.bgImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {section.bgImage && (
        <div className="absolute inset-0 bg-black/40" />
      )}

      <div className="container mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          {section.subtitle && (
            <span className="inline-block px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-white text-sm font-medium mb-4 border border-white/30">
              {section.subtitle}
            </span>
          )}
          <h2 className={`text-4xl md:text-5xl font-black mb-4 ${section.bgImage ? 'text-white' : 'gradient-text'}`}>
            {section.title}
          </h2>
        </motion.div>

        {/* Standard layout */}
        {section.layout === 'standard' && (
          <div className={`max-w-4xl mx-auto ${section.bgImage ? 'bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20' : ''}`}>
            <p className={`text-lg leading-relaxed whitespace-pre-line ${section.bgImage ? 'text-white' : 'text-slate-700'}`}>
              {section.content}
            </p>
          </div>
        )}

        {/* Split layout: text + media */}
        {section.layout === 'split' && media.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto items-center">
            <div className={`${section.bgImage ? 'bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20' : ''}`}>
              <p className={`text-lg leading-relaxed whitespace-pre-line ${section.bgImage ? 'text-white' : 'text-slate-700'}`}>
                {section.content}
              </p>
            </div>
            <div>
              {media.slice(0, 1).map((url, i) => (
                isVideo(url) ? (
                  <video key={i} src={url} controls className="w-full rounded-2xl shadow-lg" />
                ) : (
                  <img key={i} src={url} alt={section.title} className="w-full rounded-2xl shadow-lg object-cover" />
                )
              ))}
            </div>
          </div>
        )}

        {/* Cards layout: media grid */}
        {section.layout === 'cards' && (
          <div className="max-w-6xl mx-auto">
            <div className={`${section.bgImage ? 'bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 mb-8' : 'mb-8'}`}>
              <p className={`text-lg leading-relaxed whitespace-pre-line ${section.bgImage ? 'text-white' : 'text-slate-700'}`}>
                {section.content}
              </p>
            </div>
            {media.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {media.map((url, i) => (
                  <div key={i} className="aspect-square rounded-xl overflow-hidden shadow-lg">
                    {isVideo(url) ? (
                      <video src={url} controls className="w-full h-full object-cover" />
                    ) : (
                      <img src={url} alt={`${section.title} ${i+1}`} className="w-full h-full object-cover" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Video layout */}
        {section.layout === 'video' && media.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <div className={`${section.bgImage ? 'bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 mb-6' : 'mb-6'}`}>
              <p className={`text-lg leading-relaxed whitespace-pre-line ${section.bgImage ? 'text-white' : 'text-slate-700'}`}>
                {section.content}
              </p>
            </div>
            <div className="aspect-video rounded-2xl overflow-hidden shadow-2xl">
              {isVideo(media[0]) ? (
                <video src={media[0]} controls className="w-full h-full" />
              ) : (
                <img src={media[0]} alt={section.title} className="w-full h-full object-cover" />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
