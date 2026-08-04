'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Send, Loader2, CheckCircle, User, Clock, Eye, EyeOff } from 'lucide-react'

interface Comment {
  id: string
  name: string
  message: string
  status: string
  createdAt: string
}

interface CommentsProps {
  comments: Comment[]
  settings: Record<string, string>
  backgrounds?: Record<string, any>
}

const STORAGE_KEY = 'spert_my_comments'

export default function Comments({ comments: serverComments, settings, backgrounds }: CommentsProps) {
  const [form, setForm] = useState({ name: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [myComments, setMyComments] = useState<Comment[]>([])

  // Load user's own comments from localStorage on mount (using lazy initializer pattern)
  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    if (hasLoaded) return
    const loadComments = async () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMyComments(parsed)
          }
        }
      } catch (e) {
        console.error('Failed to load comments:', e)
      } finally {
        setHasLoaded(true)
      }
    }
    // Defer to next tick to avoid setState during effect
    const id = setTimeout(loadComments, 0)
    return () => clearTimeout(id)
  }, [hasLoaded])

  // Save comments to localStorage
  const saveToLocalStorage = (comments: Comment[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(comments))
    } catch (e) {
      console.error('Failed to save comments:', e)
    }
  }

  // Check for status updates from server (every 30s)
  useEffect(() => {
    const checkStatus = async () => {
      if (myComments.length === 0) return
      try {
        // Get my comment IDs
        const ids = myComments.map(c => c.id).join(',')
        const res = await fetch(`/api/comments/check?ids=${ids}`)
        if (res.ok) {
          const data = await res.json()
          if (data.statuses && Array.isArray(data.statuses)) {
            // Update statuses
            const updated = myComments.map(c => {
              const found = data.statuses.find((s: any) => s.id === c.id)
              return found ? { ...c, status: found.status } : c
            })
            // Only update if changed
            const changed = JSON.stringify(updated) !== JSON.stringify(myComments)
            if (changed) {
              setMyComments(updated)
              saveToLocalStorage(updated)
            }
          }
        }
      } catch (e) {
        // Silent fail
      }
    }

    const interval = setInterval(checkStatus, 30000)
    return () => clearInterval(interval)
  }, [myComments])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.message.trim()) return

    setStatus('loading')
    setErrorMsg('')

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (data.success && data.comment) {
        // Add the new comment to the BEGINNING of the list
        const newComment = data.comment as Comment
        const updated = [newComment, ...myComments]
        setMyComments(updated)
        saveToLocalStorage(updated)

        setStatus('success')
        setForm({ name: '', message: '' })
        // Clear success message after 5s
        setTimeout(() => setStatus('idle'), 5000)
      } else {
        setStatus('error')
        setErrorMsg(data.error || 'حدث خطأ')
        setTimeout(() => setStatus('idle'), 5000)
      }
    } catch {
      setStatus('error')
      setErrorMsg('خطأ في الاتصال')
      setTimeout(() => setStatus('idle'), 5000)
    }
  }

  const bg = backgrounds?.comments

  return (
    <section
      id="comments"
      className="py-14 relative overflow-hidden snap-start"
      style={{
        backgroundColor: bg?.bgColor || '#f8fafc',
        color: bg?.textColor || '#0f172a',
        backgroundImage: bg?.bgImage ? `url(${bg.bgImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {bg?.bgImage && bg?.overlay && (
        <div className="absolute inset-0" style={{ backgroundColor: bg.overlay }} />
      )}

      <div className="container mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 border border-blue-200">
            {settings.comments_badge || 'مشاركة الزوار'}
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">{settings.comments_title || 'تعليقات الزوار'}</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {settings.comments_subtitle || 'شاركنا رأيك! تعليقك سيظهر لك، والإدارة ستراجعه.'}
          </p>
        </motion.div>

        {/* Privacy notice */}
        <div className="max-w-2xl mx-auto mb-6 bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center gap-2">
          <EyeOff className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <p className="text-xs md:text-sm text-blue-800">
            <strong>خصوصية تعليقاتك:</strong> تعليقك يظهر لك فقط. لا أحد غيرك يراه حتى توافق الإدارة.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Comment form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100"
          >
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-blue-600" />
              اكتب تعليقك
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">الاسم</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="اكتب اسمك"
                  maxLength={50}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">التعليق</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="اكتب تعليقك هنا..."
                  rows={4}
                  maxLength={500}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none resize-none"
                  required
                />
                <div className="text-xs text-slate-400 mt-1 text-left">{form.message.length}/500</div>
              </div>
              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full btn-blue py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {status === 'loading' ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> جاري الإرسال...</>
                ) : status === 'success' ? (
                  <><CheckCircle className="w-5 h-5" /> تم الإرسال بنجاح!</>
                ) : (
                  <><Send className="w-5 h-5" /> إرسال التعليق</>
                )}
              </button>
              {status === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-green-600 text-center text-sm bg-green-50 p-3 rounded-lg border border-green-200"
                >
                  ✅ تم استلام تعليقك! يظهر في القائمة بجانبك. الإدارة ستراجعه قريباً.
                </motion.div>
              )}
              {status === 'error' && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-600 text-center text-sm bg-red-50 p-3 rounded-lg border border-red-200"
                >
                  ❌ {errorMsg || 'حدث خطأ، حاول مرة أخرى'}
                </motion.div>
              )}
            </form>
          </motion.div>

          {/* User's own comments only */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 max-h-[500px] overflow-y-auto"
          >
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              تعليقاتي ({myComments.length})
            </h3>
            {myComments.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>لم تكتب أي تعليق بعد</p>
                <p className="text-xs mt-1">تعليقاتك ستظهر هنا بعد إرسالها</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myComments.map((c) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-xl bg-blue-50/50 border border-blue-100"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-sm">{c.name}</div>
                        <div className="text-xs text-slate-500">
                          {new Date(c.createdAt).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                      {/* Status badge */}
                      <span className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 ${
                        c.status === 'approved' ? 'bg-green-100 text-green-700' :
                        c.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {c.status === 'approved' && <CheckCircle className="w-3 h-3" />}
                        {c.status === 'pending' && <Clock className="w-3 h-3" />}
                        {c.status === 'approved' ? 'منشور' : c.status === 'rejected' ? 'مرفوض' : 'بانتظار المراجعة'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{c.message}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
