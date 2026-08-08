'use client'

import { useState } from 'react'
import { Key, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

export default function PasswordTab({ user }: { user: { username: string; role: string } }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus(null)

    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: 'error', message: 'كلمتا المرور غير متطابقتين' })
      return
    }
    if (form.newPassword.length < 6) {
      setStatus({ type: 'error', message: 'كلمة المرور الجديدة قصيرة جداً (6 أحرف على الأقل)' })
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setStatus({ type: 'success', message: 'تم تغيير كلمة المرور بنجاح ✓' })
        setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        setStatus({ type: 'error', message: data.error || 'حدث خطأ' })
      }
    } catch {
      setStatus({ type: 'error', message: 'خطأ في الاتصال' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">تغيير كلمة المرور</h2>

      <div className="bg-white rounded-xl p-6 border border-slate-200 max-w-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
            <Key className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">الحساب: {user.username}</h3>
            <p className="text-xs text-slate-500">
              {user.role === 'super' ? '👑 السلطة الأعلى' : '👤 مدير'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">كلمة المرور الحالية</label>
            <input
              type="password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">كلمة المرور الجديدة</label>
            <input
              type="password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              required
              minLength={6}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              placeholder="6 أحرف على الأقل"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">تأكيد كلمة المرور</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              placeholder="••••••••"
            />
          </div>

          {status && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${
              status.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {status.type === 'success'
                ? <CheckCircle className="w-4 h-4 flex-shrink-0" />
                : <AlertCircle className="w-4 h-4 flex-shrink-0" />
              }
              {status.message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-blue w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Key className="w-5 h-5" />}
            {loading ? 'جاري الحفظ...' : 'تغيير كلمة المرور'}
          </button>
        </form>

        {user.role === 'super' && (
          <div className="mt-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              🔐 أنت تملك صلاحيات <strong>السلطة الأعلى</strong>. كلمة المرور الخاصة بك سرية تماماً ولا يمكن لأي شخص آخر معرفتها.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
