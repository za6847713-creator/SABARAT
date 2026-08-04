'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Upload, Image as ImageIcon, Eye } from 'lucide-react'

export default function LogoTab({ user }: { user: { username: string; role: string } }) {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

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
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings, stats: [] }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const update = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value })
  }

  const uploadLogo = async (file: File, key: string) => {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.success) {
      update(key, data.url)
    }
  }

  if (loading) return <div className="text-center py-8 text-slate-500">جاري التحميل...</div>

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4">الشعار واللوقو</h2>
      <p className="text-sm text-slate-500 mb-4">تخصيص الشعار الذي يظهر في الأعلى وفي الفوتر</p>

      <div className="bg-white rounded-xl p-5 border border-slate-200 space-y-4">
        {/* Logo text */}
        <div>
          <label className="block text-sm font-medium mb-2">نص الشعار (يظهر بجانب الأيقونة)</label>
          <input
            type="text"
            value={settings.logo_text || ''}
            onChange={(e) => update('logo_text', e.target.value)}
            placeholder="سبرت"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
        </div>

        {/* Logo image (optional) */}
        <div>
          <label className="block text-sm font-medium mb-2">صورة الشعار (اختياري - يستبدل النص)</label>
          <div className="flex gap-2 items-center">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadLogo(f, 'logo_image') }}
              className="flex-1 text-sm"
            />
            {settings.logo_image && (
              <img src={settings.logo_image} alt="logo" className="w-12 h-12 object-contain rounded-lg bg-slate-50 p-1" />
            )}
            {settings.logo_image && (
              <button
                onClick={() => update('logo_image', '')}
                className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm"
              >
                حذف
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">إذا رفعت صورة، ستحل محل النص في الهيدر والفوتر</p>
        </div>

        {/* Logo icon background color */}
        <div>
          <label className="block text-sm font-medium mb-2">لون خلفية أيقونة الشعار</label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={settings.logo_bg_color || '#0066ff'}
              onChange={(e) => update('logo_bg_color', e.target.value)}
              className="w-12 h-10 rounded-lg border border-slate-200"
            />
            <input
              type="text"
              value={settings.logo_bg_color || '#0066ff'}
              onChange={(e) => update('logo_bg_color', e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none font-mono"
              dir="ltr"
            />
          </div>
        </div>

        {/* Site title (meta) */}
        <div>
          <label className="block text-sm font-medium mb-2">عنوان الموقع (يظهر في التبويب والمتصفح)</label>
          <input
            type="text"
            value={settings.site_title || ''}
            onChange={(e) => update('site_title', e.target.value)}
            placeholder="سبرت | صناعة المحتوى والتسويق الرقمي"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
        </div>

        {/* Live preview */}
        <div>
          <label className="block text-sm font-medium mb-3">معاينة مباشرة:</label>
          <div className="bg-gradient-to-r from-slate-100 to-blue-50 rounded-xl p-6 border border-slate-200">
            <div className="flex items-center gap-3">
              {settings.logo_image ? (
                <img src={settings.logo_image} alt="logo" className="w-12 h-12 object-contain" />
              ) : (
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${settings.logo_bg_color || '#0066ff'}, ${settings.logo_bg_color || '#00b8ff'})` }}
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

        <button onClick={save} disabled={saving} className="btn-blue w-full py-3 rounded-lg flex items-center justify-center gap-2 font-bold">
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ الشعار'}
        </button>
      </div>
    </div>
  )
}
