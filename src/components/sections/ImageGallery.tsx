'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, ZoomIn, Loader2, ImageOff } from 'lucide-react'

interface GalleryItem {
  id: string
  type: string
  url: string
  title: string | null
  description: string | null
}

export default function ImageGallery({ items, settings }: { items: GalleryItem[]; settings: Record<string, string> }) {
  const [selected, setSelected] = useState<number | null>(null)
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set())

  // Only show images
  const images = items.filter(i => i.type === 'image')

  if (images.length === 0) return null

  const openLightbox = (index: number) => setSelected(index)
  const closeLightbox = () => setSelected(null)
  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelected(prev => prev === null ? null : (prev + 1) % images.length)
  }
  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelected(prev => prev === null ? null : (prev - 1 + images.length) % images.length)
  }

  const handleImageLoad = (url: string) => {
    setLoadedImages(prev => new Set(prev).add(url))
  }

  const handleImageError = (url: string) => {
    setFailedImages(prev => new Set(prev).add(url))
  }

  return (
    <section id="gallery" className="py-14 bg-gradient-to-b from-white to-blue-50 relative overflow-hidden snap-start">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-2 rounded-full modern-badge text-blue-700 text-sm font-medium mb-4">
            {settings.gallery_badge || 'معرض الصور'}
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">{settings.gallery_title || 'لحظات من أعمالنا'}</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {settings.gallery_subtitle || 'مجموعة من الصور التي تعكس جودة عملنا'}
          </p>
        </motion.div>

        {/* Image grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-w-6xl mx-auto">
          {images.map((img, i) => (
            <motion.div
              key={img.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              whileHover={{ y: -5, scale: 1.02 }}
              onClick={() => openLightbox(i)}
              className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-shadow bg-slate-100"
            >
              {/* Loading spinner */}
              {!loadedImages.has(img.url) && !failedImages.has(img.url) && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-100 z-10">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                </div>
              )}

              {/* Error state */}
              {failedImages.has(img.url) ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 text-slate-400">
                  <ImageOff className="w-8 h-8 mb-1" />
                  <span className="text-xs">تعذر تحميل الصورة</span>
                </div>
              ) : (
                <img
                  src={img.url}
                  alt={img.title || `صورة ${i + 1}`}
                  className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${
                    loadedImages.has(img.url) ? 'opacity-100' : 'opacity-0'
                  }`}
                  onLoad={() => handleImageLoad(img.url)}
                  onError={() => handleImageError(img.url)}
                />
              )}

              {/* Overlay on hover */}
              {!failedImages.has(img.url) && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 pointer-events-none">
                  {img.title && <p className="text-white text-sm font-bold">{img.title}</p>}
                  <div className="flex items-center gap-1 text-white/80 text-xs mt-1">
                    <ZoomIn className="w-3 h-3" />
                    <span>اضغط للتكبير</span>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4"
          >
            {/* Close button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all z-10"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Previous */}
            {images.length > 1 && (
              <button
                onClick={goPrev}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all z-10"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}

            {/* Image */}
            <motion.div
              key={selected}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl max-h-[85vh] flex flex-col items-center"
            >
              <img
                src={images[selected].url}
                alt={images[selected].title || ''}
                className="max-w-full max-h-[75vh] rounded-lg shadow-2xl object-contain"
              />
              {(images[selected].title || images[selected].description) && (
                <div className="text-center mt-4">
                  {images[selected].title && (
                    <h3 className="text-white text-xl font-bold mb-1">{images[selected].title}</h3>
                  )}
                  {images[selected].description && (
                    <p className="text-white/70 text-sm">{images[selected].description}</p>
                  )}
                </div>
              )}
              <div className="text-white/50 text-xs mt-2">
                {selected + 1} / {images.length}
              </div>
            </motion.div>

            {/* Next */}
            {images.length > 1 && (
              <button
                onClick={goNext}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all z-10"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
