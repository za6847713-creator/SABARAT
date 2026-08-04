'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, User, Phone, MessageSquare, CheckCircle, Loader2 } from 'lucide-react'

interface Service {
  id: string
  title: string
}

export default function Contact({ services, settings, backgrounds }: { services: Service[]; settings: Record<string, string>; backgrounds?: Record<string, any> }) {
  const [form, setForm] = useState({ name: '', phone: '', service: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [autoReply, setAutoReply] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.service || !form.message) return

    setStatus('loading')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (data.success) {
        setStatus('success')
        setAutoReply(data.autoReply)
        setForm({ name: '', phone: '', service: '', message: '' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  const bg = backgrounds?.contact
  const bgStyle: React.CSSProperties = {}
  if (bg?.bgColor) bgStyle.backgroundColor = bg.bgColor
  if (bg?.bgImage) {
    bgStyle.backgroundImage = `url(${bg.bgImage})`
    bgStyle.backgroundSize = 'cover'
    bgStyle.backgroundPosition = 'center'
  }

  return (
    <section id="contact" className="py-14 bg-gradient-to-b from-white to-blue-50 relative overflow-hidden snap-start" style={bgStyle}>
      {bg?.bgImage && bg?.overlay && (
        <div className="absolute inset-0" style={{ backgroundColor: bg.overlay }} />
      )}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-blue-200 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-cyan-200 blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 border border-blue-200">
            {settings.contact_badge || 'تواصل معنا'}
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">{settings.contact_title || 'جاهزون لبدء مشروعك'}</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {settings.contact_subtitle || 'املأ النموذج وسيتواصل معك فريقنا خلال 24 ساعة'}
          </p>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-3xl p-8 md:p-10 shadow-2xl border border-blue-100"
          >
            {status === 'success' && autoReply ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-12 h-12 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2 text-slate-900">
                  {settings.contact_success_title || 'تم استلام رسالتك بنجاح!'}
                </h3>
                <p className="text-slate-600 mb-6">{settings.contact_success_desc || 'سيتواصل معك فريقنا قريباً'}</p>
                <div className="bg-blue-50 rounded-xl p-6 text-right border border-blue-200">
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{autoReply}</p>
                </div>
                <button
                  onClick={() => { setStatus('idle'); setAutoReply('') }}
                  className="mt-6 btn-blue px-6 py-3 rounded-xl font-medium"
                >
                  إرسال رسالة أخرى
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{settings.contact_label_name || 'الاسم الكامل'}</label>
                    <div className="relative">
                      <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder={settings.contact_placeholder_name || 'اكتب اسمك'}
                        className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">{settings.contact_label_phone || 'رقم الهاتف'}</label>
                    <div className="relative">
                      <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder={settings.contact_placeholder_phone || '05xxxxxxxx'}
                        className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{settings.contact_label_service || 'الخدمة المطلوبة'}</label>
                  <select
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none bg-white"
                    required
                  >
                    <option value="">اختر الخدمة</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>{s.title}</option>
                    ))}
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">{settings.contact_label_message || 'رسالتك'}</label>
                  <div className="relative">
                    <MessageSquare className="absolute right-3 top-4 w-5 h-5 text-slate-400" />
                    <textarea
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={settings.contact_placeholder_message || 'اكتب تفاصيل مشروعك أو استفسارك'}
                      rows={5}
                      className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none resize-none"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full btn-blue py-4 rounded-xl text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      جاري الإرسال...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      {settings.contact_submit || 'إرسال الرسالة'}
                    </>
                  )}
                </button>

                {status === 'error' && (
                  <p className="text-red-600 text-center text-sm">حدث خطأ، يرجى المحاولة مرة أخرى</p>
                )}
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
