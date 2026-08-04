'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertCircle, Loader2, Mail, User, Lock, ArrowRight } from 'lucide-react'
import AdminDashboard from './AdminDashboard'

interface AdminPanelProps {
  isOpen: boolean
  onClose: () => void
}

export default function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const [authed, setAuthed] = useState(false)
  const [identifier, setIdentifier] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<{ username: string; role: string } | null>(null)

  useEffect(() => {
    if (isOpen) checkSession()
  }, [isOpen])

  const checkSession = async () => {
    try {
      const res = await fetch('/api/auth/session')
      const data = await res.json()
      if (data.authenticated) {
        setAuthed(true)
        setUser(data.user)
      }
    } catch {}
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: identifier, password: code }),
      })
      const data = await res.json()

      if (data.success) {
        setAuthed(true)
        setUser(data.user)
        setIdentifier('')
        setCode('')
      } else {
        // Redirect to homepage on wrong credentials
        setError('بيانات غير صحيحة')
        setTimeout(() => {
          onClose()
          setIdentifier('')
          setCode('')
          setError('')
        }, 1200)
      }
    } catch {
      setError('حدث خطأ')
      setTimeout(() => {
        onClose()
      }, 1200)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setAuthed(false)
    setUser(null)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col"
          >
            {authed && user ? (
              <>
                {/* Top bar - only visible after auth */}
                <div className="gradient-bg px-6 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <span className="text-white font-black text-xl">س</span>
                    </div>
                    <div>
                      <h2 className="text-white font-bold">لوحة التحكم</h2>
                      <div className="flex items-center gap-2 text-white/80 text-xs">
                        <span>مرحباً، {user.username}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          user.role === 'super' ? 'bg-yellow-400 text-yellow-900' : 'bg-white/20'
                        }`}>
                          {user.role === 'super' ? '👑 السلطة الأعلى' : '👤 مدير'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-sm flex items-center gap-1 transition-all"
                  >
                    خروج
                  </button>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <AdminDashboard user={user} />
              </>
            ) : (
              /* === DISGUISED LOGIN — يبدو كنموذج اشتراك بالنشرة البريدية === */
              <>
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-white" />
                    <h2 className="text-white font-bold">النشرة البريدية الحصرية</h2>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-b from-blue-50 to-white">
                  <form onSubmit={handleLogin} className="w-full max-w-md space-y-5">
                    <div className="text-center mb-8">
                      <div className="w-20 h-20 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
                        <Mail className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900">اشترك في نشرتنا</h3>
                      <p className="text-slate-600 mt-2">احصل على أحدث النصائح والعروض الحصرية</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">البريد الإلكتروني أو الاسم</label>
                      <div className="relative">
                        <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="text"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="example@email.com"
                          className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                          required
                          autoFocus
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">كود التحقق</label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="password"
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                          required
                        />
                      </div>
                    </div>

                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200"
                      >
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {error}
                      </motion.div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full btn-blue py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          جاري التحقق...
                        </>
                      ) : (
                        <>
                          <span>اشترك الآن</span>
                          <ArrowRight className="w-5 h-5 rotate-180" />
                        </>
                      )}
                    </button>

                    <p className="text-xs text-slate-500 text-center">
                      🔒 خصوصيتك مهمة لنا. لن نشارك بريدك مع أي طرف.
                    </p>
                  </form>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
