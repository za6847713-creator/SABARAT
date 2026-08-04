'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react'

interface Testimonial {
  id: string
  name: string
  role: string
  content: string
  image: string | null
  rating: number
}

export default function Testimonials({ testimonials, settings, backgrounds }: { testimonials: Testimonial[]; settings: Record<string, string>; backgrounds?: Record<string, any> }) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(0)

  useEffect(() => {
    if (testimonials.length === 0) return
    const interval = setInterval(() => {
      setDirection(1)
      setIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [testimonials.length])

  if (testimonials.length === 0) return null

  const current = testimonials[index]

  const goTo = (newIndex: number, dir: number) => {
    setDirection(dir)
    setIndex(newIndex)
  }

  const goNext = () => goTo((index + 1) % testimonials.length, 1)
  const goPrev = () => goTo((index - 1 + testimonials.length) % testimonials.length, -1)

  const bg = backgrounds?.testimonials
  const bgStyle: React.CSSProperties = {}
  if (bg?.bgColor) bgStyle.backgroundColor = bg.bgColor
  if (bg?.bgImage) {
    bgStyle.backgroundImage = `url(${bg.bgImage})`
    bgStyle.backgroundSize = 'cover'
    bgStyle.backgroundPosition = 'center'
  }

  return (
    <section id="testimonials" className="py-14 bg-white relative overflow-hidden snap-start" style={bgStyle}>
      {bg?.bgImage && bg?.overlay && (
        <div className="absolute inset-0" style={{ backgroundColor: bg.overlay }} />
      )}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-72 h-72 rounded-full bg-blue-100/50 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-72 h-72 rounded-full bg-cyan-100/50 blur-3xl pointer-events-none" />

      <div className="container mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 border border-blue-200">
            {settings.testimonials_badge || 'آراء عملائنا'}
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">{settings.testimonials_title || 'ماذا يقول عملاؤنا عنا'}</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {settings.testimonials_subtitle || 'ثقة عملائنا هي أكبر إنجازاتنا'}
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto relative">
          <div className="relative h-[400px] md:h-[300px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 100 : -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -100 : 100 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl p-8 md:p-12 border border-blue-100 shadow-xl"
              >
                <Quote className="absolute top-6 right-6 w-16 h-16 text-blue-200" />

                <div className="flex flex-col md:flex-row gap-6 items-center">
                  <div className="flex-shrink-0">
                    {current.image ? (
                      <img src={current.image} alt={current.name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg" />
                    ) : (
                      <div className="w-24 h-24 rounded-full gradient-bg flex items-center justify-center text-white text-3xl font-black border-4 border-white shadow-lg">
                        {current.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 text-center md:text-right">
                    <div className="flex gap-1 justify-center md:justify-start mb-3">
                      {Array.from({ length: current.rating }).map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-lg md:text-xl text-slate-700 mb-4 leading-relaxed italic">
                      "{current.content}"
                    </p>
                    <div>
                      <div className="font-bold text-lg text-slate-900">{current.name}</div>
                      <div className="text-blue-600 text-sm">{current.role}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={goPrev}
              className="w-12 h-12 rounded-full bg-white border border-blue-200 flex items-center justify-center hover:bg-blue-50 transition-all shadow-md"
              aria-label="السابق"
            >
              <ChevronRight className="w-6 h-6 text-blue-600" />
            </button>

            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                  className={`h-3 rounded-full transition-all ${
                    i === index ? 'w-8 gradient-bg' : 'w-3 bg-blue-200 hover:bg-blue-300'
                  }`}
                  aria-label={`الانتقال للشهادة ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={goNext}
              className="w-12 h-12 rounded-full bg-white border border-blue-200 flex items-center justify-center hover:bg-blue-50 transition-all shadow-md"
              aria-label="التالي"
            >
              <ChevronLeft className="w-6 h-6 text-blue-600" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
