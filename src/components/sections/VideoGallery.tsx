'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Play, Video as VideoIcon } from 'lucide-react'

interface GalleryItem {
  id: string
  type: string
  url: string
  thumbnail: string | null
  title: string | null
  description: string | null
}

export default function VideoGallery({ items, settings }: { items: GalleryItem[]; settings: Record<string, string> }) {
  const [selected, setSelected] = useState<GalleryItem | null>(null)

  // Only show videos
  const videos = items.filter(i => i.type === 'video')

  if (videos.length === 0) return null

  return (
    <section id="videos" className="py-14 bg-white relative overflow-hidden snap-start">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 border border-blue-200">
            {settings.videos_badge || 'معرض الفيديوهات'}
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">{settings.videos_title || 'شاهدنا في العمل'}</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {settings.videos_subtitle || 'مجموعة من فيديوهاتنا الإبداعية'}
          </p>
        </motion.div>

        {/* Video grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {videos.map((video, i) => (
            <motion.div
              key={video.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              onClick={() => setSelected(video)}
              className="group cursor-pointer bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow border border-slate-200"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video bg-slate-900 overflow-hidden">
                {video.thumbnail ? (
                  <img
                    src={video.thumbnail}
                    alt={video.title || ''}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <video
                    src={video.url}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    preload="metadata"
                    muted
                  />
                )}
                {/* Play button overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                  <div className="w-16 h-16 rounded-full bg-white/90 group-hover:bg-white flex items-center justify-center transition-all group-hover:scale-110">
                    <Play className="w-7 h-7 text-blue-600 mr-[-3px]" fill="currentColor" />
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                {video.title && (
                  <h3 className="font-bold text-lg text-slate-900 mb-1 line-clamp-1">{video.title}</h3>
                )}
                {video.description && (
                  <p className="text-sm text-slate-600 line-clamp-2">{video.description}</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Video Modal Player */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4"
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all z-10"
            >
              <X className="w-6 h-6" />
            </button>

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full"
            >
              <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
                <video
                  src={selected.url}
                  controls
                  autoPlay
                  className="w-full h-full"
                />
              </div>
              {(selected.title || selected.description) && (
                <div className="text-center mt-4">
                  {selected.title && <h3 className="text-white text-xl font-bold mb-1">{selected.title}</h3>}
                  {selected.description && <p className="text-white/70 text-sm">{selected.description}</p>}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
