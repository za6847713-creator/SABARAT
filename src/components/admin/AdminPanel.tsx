'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, AlertCircle, Loader2, Lock, ArrowRight, Fingerprint } from 'lucide-react'
import AdminDashboard from './AdminDashboard'

interface AdminPanelProps {
  isOpen: boolean
  onClose: () => void
  settings?: Record<string, string>
}

export default function AdminPanel({ isOpen, onClose, settings = {} }: AdminPanelProps) {
  const [authed, setAuthed] = useState(false)
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<{ username: string; role: string } | null>(null)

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

  useEffect(() => {
   // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isOpen) {
      setCode('')
      setError('')
      checkSession()
    }
  }, [isOpen])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: '', password: code }),
      })
      const data = await res.json()

      if (data.success) {
        setAuthed(true)
        setUser(data.user)
        setCode('')
      } else {
        setError('كود خاطئ')
        setTimeout(() => {
          onClose()
          setCode('')
          setError('')
        }, 800)
      }
    } catch {
      setError('حدث خطأ')
      setTimeout(() => {
        onClose()
      }, 800)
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

  // Settings-based values for login screen
  const logoImage = settings.logo_image
  const logoText = settings.logo_text || 'سبرت'
  const logoSubtitle = settings.logo_subtitle || 'وكالة سبرت للتسويق الرقمي'
  const logoBgColor = settings.logo_bg_color || '#0066ff'
  const loginTitle = settings.login_title || 'منطقة محمية'
  const loginSubtitle = settings.login_subtitle || 'أدخل الرمز للمتابعة'

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col"
          >
            {authed && user ? (
              <>
                {/* Top bar - uses logo settings */}
                <div className="gradient-bg px-4 md:px-6 py-2 md:py-3 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 md:gap-3">
                    {/* Logo in top bar - uses settings */}
                    {logoImage ? (
                      <img src={logoImage} alt={logoText} className="w-8 h-8 md:w-10 md:h-10 object-contain rounded-lg bg-white/20 p-1" />
                    ) : (
                      <div
                        className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center"
                      >
                        <span className="text-white font-black text-base md:text-xl">
                          {logoText.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <h2 className="text-white font-bold text-sm md:text-base">لوحة التحكم</h2>
                      <div className="flex items-center gap-2 text-white/80 text-[10px] md:text-xs">
                        <span>{user.role === 'super' ? 'مدير' : user.username}</span>
                        <span className={`px-1.5 py-0.5 rounded-full text-[9px] md:text-[10px] font-bold bg-white/20`}>
                          {user.role === 'commenter' ? '💬 تعليقات' : '👤 مدير'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleLogout}
                      className="px-2 md:px-3 py-1 md:py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs md:text-sm transition-all"
                    >
                      خروج
                    </button>
                    <button
                      onClick={onClose}
                      className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all"
                    >
                      <X className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  </div>
                </div>

                <AdminDashboard user={user} />
              </>
            ) : (
              /* === DISGUISED LOGIN — uses logo settings === */
              <>
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-5 h-5 text-blue-400" />
                    <h2 className="text-white font-bold">التحقق</h2>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 flex items-center justify-center p-6 md:p-8 bg-gradient-to-b from-slate-50 to-white">
                  <form onSubmit={handleLogin} className="w-full max-w-sm space-y-5">
                    <div className="text-center mb-6">
                      {/* Logo - uses settings */}
                      {logoImage ? (
                        <img
                          src={logoImage}
                          alt={logoText}
                          className="w-16 h-16 object-contain rounded-2xl mx-auto mb-4 shadow-lg"
                        />
                      ) : (
                        <div
                          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30"
                          style={{ background: `linear-gradient(135deg, ${logoBgColor}, ${logoBgColor}cc)` }}
                        >
                          <span className="text-white font-black text-2xl">
                            {logoText.charAt(0)}
                          </span>
                        </div>
                      )}
                      {/* Logo text */}
                      <h3 className="text-xl font-bold text-slate-900">{logoText}</h3>
                      {/* Logo subtitle (النص تحت الشعار) */}
                      {logoSubtitle && (
                        <p className="text-blue-600 text-sm mb-2 font-medium">{logoSubtitle}</p>
                      )}
                      {/* Login title and subtitle - uses settings */}
                      <p className="text-slate-900 font-bold mt-3">{loginTitle}</p>
                      <p className="text-slate-500 text-sm">{loginSubtitle}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">الرمز السري</label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="password"
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-center text-lg tracking-widest"
                          required
                          autoFocus
                          autoComplete="off"
                        />
                      </div>
                    </div>

                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200"
                      >
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {error}
                      </motion.div>
                    )}

                    <button
                      type="submit"
                      disabled={loading || !code.trim()}
                      className="w-full btn-blue py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          جاري التحقق...
                        </>
                      ) : (
                        <>
                          <span>دخول</span>
                          <ArrowRight className="w-5 h-5 rotate-180" />
                        </>
                      )}
                    </button>

                    <p className="text-xs text-slate-500 text-center">
                      🔒 الوصول محمي. المحاولات غير المصرح بها يتم رصدها.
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
