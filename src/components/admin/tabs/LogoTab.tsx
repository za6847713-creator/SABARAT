'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Upload, Image as ImageIcon, Eye, Trash2, CheckCircle, AlertCircle } from 'lucide-react'

export default function LogoTab({ user }: { user: { username: string; role: string } }) {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => {
        const obj: Record<string, string> = {}
        d.settings.forEach((s: any) => obj[s.key] = s.value)
        setSettings(obj)
      })
      .finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    setError('')
    setStatus('')
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings, stats: [] }),
      })
      const data = await res.json()
      if (data.success) {
        setSaved(true)
        setStatus('تم الحفظ! حدّث الصفحة لرؤية الشعار الجديد')
        setTimeout(() => { setSaved(false); setStatus('') }, 4000)
      } else {
        setError('فشل الحفظ')
      }
    } catch (e) {
      setError('خطأ في الاتصال')
    } finally {
      setSaving(false)
    }
  }

  const update = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value })
    setSaved(false)
  }

  const uploadLogo = async (file: File) => {
    setUploading(true)
    setError('')
    setStatus('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.success) {
        update('logo_image', data.url)
        setStatus('تم رفع الشعار! اضغط "حفظ الشعار" لتطبيقه')
        setTimeout(() => setStatus(''), 4000)
      } else {
        setError(data.error || 'فشل رفع الشعار')
      }
    } catch (e) {
      setError('خطأ في رفع الشعار')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      uploadLogo(file)
    }
  }

  if (loading) return <div className="text-center py-8 text-slate-500">جاري التحميل...</div>

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-2">الشعار واللوقو</h2>
      <p className="text-sm text-slate-500 mb-4">ارفع صورة شعارك الخاص — ستظهر في الهيدر والفوتر بدل الأيقونة الافتراضية</p>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {status && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-green-700 text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          {status}
        </div>
      )}

      <div className="bg-white rounded-xl p-5 border border-slate-200 space-y-5">
        {/* === LOGO IMAGE UPLOAD === */}
        <div>
          <label className="block text-sm font-medium mb-2">📷 صورة الشعار (اللوقو)</label>

          {/* Drag & Drop area */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors bg-slate-50"
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadLogo(f) }}
              className="hidden"
              id="logo-upload-input"
              disabled={uploading}
            />
            <label htmlFor="logo-upload-input" className="cursor-pointer block">
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                  <p className="text-sm text-slate-700 font-medium">جاري رفع الشعار...</p>
                </div>
              ) : settings.logo_image ? (
                <div className="flex flex-col items-center gap-3">
                  <img src={settings.logo_image} alt="logo" className="w-24 h-24 object-contain rounded-xl bg-white p-2 shadow-md" />
                  <p className="text-sm text-green-700 font-medium">✓ الشعار محمّل — اضغط لتغييره</p>
                  <p className="text-xs text-slate-400">أو اسحب صورة جديدة هنا</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-10 h-10 text-slate-400" />
                  <p className="text-sm text-slate-700 font-medium">اضغط لاختيار صورة</p>
                  <p className="text-xs text-slate-400">أو اسحب الصورة هنا</p>
                  <p className="text-xs text-slate-400 mt-1">JPG, PNG, WebP, GIF (حتى 15MB)</p>
                </div>
              )}
            </label>
          </div>

          {/* Delete logo button */}
          {settings.logo_image && (
            <button
              onClick={() => update('logo_image', '')}
              className="mt-2 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm flex items-center gap-1"
            >
              <Trash2 className="w-4 h-4" />
              حذف الشعار والرجوع للأيقونة الافتراضية
            </button>
          )}
        </div>

        {/* === LOGO TEXT === */}
        <div>
          <label className="block text-sm font-medium mb-2">📝 نص الشعار (يظهر بجانب الأيقونة)</label>
          <input
            type="text"
            value={settings.logo_text || ''}
            onChange={(e) => update('logo_text', e.target.value)}
            placeholder="سبرت"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">إذا رفعت صورة شعار، يفضل ترك هذا النص كما هو أو حذفه</p>
        </div>

        {/* === LOGO SUBTITLE (النص تحت الشعار) === */}
        <div>
          <label className="block text-sm font-medium mb-2">📋 النص تحت الشعار (يظهر تحت الشعار في كل مكان)</label>
          <input
            type="text"
            value={settings.logo_subtitle || ''}
            onChange={(e) => update('logo_subtitle', e.target.value)}
            placeholder="وكالة سبرت للتسويق الرقمي"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
          <p className="text-xs text-slate-500 mt-1">هذا النص يظهر تحت الشعار في: الهيدر، الفوتر، شاشة الدخول</p>
        </div>

        {/* === LOGO BACKGROUND COLOR === */}
        <div>
          <label className="block text-sm font-medium mb-2">🎨 لون خلفية أيقونة الشعار (إذا لم ترفع صورة)</label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={settings.logo_bg_color || '#0066ff'}
              onChange={(e) => update('logo_bg_color', e.target.value)}
              className="w-12 h-10 rounded-lg border border-slate-200 cursor-pointer"
            />
            <input
              type="text"
              value={settings.logo_bg_color || '#0066ff'}
              onChange={(e) => update('logo_bg_color', e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none font-mono text-sm"
              dir="ltr"
            />
          </div>
        </div>

        {/* === SITE TITLE === */}
        <div>
          <label className="block text-sm font-medium mb-2">🌐 عنوان الموقع (يظهر في تبويب المتصفح)</label>
          <input
            type="text"
            value={settings.site_title || ''}
            onChange={(e) => update('site_title', e.target.value)}
            placeholder="سبرت | صناعة المحتوى والتسويق الرقمي"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
        </div>

        {/* === LIVE PREVIEW === */}
        <div>
          <label className="block text-sm font-medium mb-3 flex items-center gap-1">
            <Eye className="w-4 h-4 text-blue-600" />
            معاينة مباشرة:
          </label>
          <div className="bg-gradient-to-r from-slate-100 to-blue-50 rounded-xl p-6 border border-slate-200">
            <div className="flex items-center gap-3">
              {settings.logo_image ? (
                <img src={settings.logo_image} alt="logo" className="w-12 h-12 object-contain" />
              ) : (
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${settings.logo_bg_color || '#0066ff'}, ${settings.logo_bg_color ? settings.logo_bg_color + 'cc' : '#00b8ff'})` }}
                >
                  <span className="text-white font-black text-xl">
                    {(settings.logo_text || 'س').charAt(0)}
                  </span>
                </div>
              )}
              <div>
                <div className="font-black text-xl text-slate-900">
                  {settings.logo_text || 'سبرت'}
                </div>
                <div className="text-xs text-slate-500">
                  {settings.site_title || 'سبرت | صناعة المحتوى والتسويق الرقمي'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* === SAVE BUTTON === */}
        <button
          onClick={save}
          disabled={saving}
          className="btn-premium w-full py-3 rounded-lg flex items-center justify-center gap-2 font-bold"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : saved ? <CheckCircle className="w-5 h-5" /> : <Save className="w-5 h-5" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ الشعار'}
        </button>
      </div>
    </div>
  )
}
