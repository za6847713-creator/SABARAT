'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2 } from 'lucide-react'

export default function SettingsTab() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [stats, setStats] = useState<any[]>([])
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
        setStats(d.stats || [])
      })
      .finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings, stats }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) return <div className="text-center py-8 text-slate-500">جاري التحميل...</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">الإعدادات</h2>
        <button onClick={save} disabled={saving} className="btn-blue px-4 py-2 rounded-lg flex items-center gap-2 font-medium">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ'}
        </button>
      </div>

      <div className="space-y-6">
        {/* Hero Section */}
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="font-bold mb-4">القسم الرئيسي (Hero)</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">العنوان الرئيسي</label>
              <input
                value={settings.hero_title || ''}
                onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">الوصف</label>
              <textarea
                value={settings.hero_subtitle || ''}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Stats Numbers */}
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="font-bold mb-4">الأرقام الإحصائية</h3>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat, i) => (
              <div key={stat.id}>
                <label className="block text-sm font-medium mb-1">{stat.label}</label>
                <input
                  type="number"
                  value={stat.value}
                  onChange={(e) => {
                    const newStats = [...stats]
                    newStats[i] = { ...stat, value: parseInt(e.target.value) || 0 }
                    setStats(newStats)
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="font-bold mb-4">معلومات التواصل</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">رقم واتساب</label>
              <input
                value={settings.whatsapp || ''}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
              <input
                value={settings.phone || ''}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">البريد الإلكتروني</label>
              <input
                value={settings.email || ''}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">العنوان</label>
              <input
                value={settings.address || ''}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Social Media */}
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="font-bold mb-4">روابط السوشيال ميديا</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">إنستغرام</label>
              <input
                value={settings.instagram || ''}
                onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">تويتر</label>
              <input
                value={settings.twitter || ''}
                onChange={(e) => setSettings({ ...settings, twitter: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">يوتيوب</label>
              <input
                value={settings.youtube || ''}
                onChange={(e) => setSettings({ ...settings, youtube: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                dir="ltr"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">تيك توك</label>
              <input
                value={settings.tiktok || ''}
                onChange={(e) => setSettings({ ...settings, tiktok: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        {/* Site Info */}
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="font-bold mb-4">معلومات عامة</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">نص الشعار</label>
              <input
                value={settings.logo_text || ''}
                onChange={(e) => setSettings({ ...settings, logo_text: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">عنوان الموقع</label>
              <input
                value={settings.site_title || ''}
                onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        <button onClick={save} disabled={saving} className="btn-blue w-full py-3 rounded-lg flex items-center justify-center gap-2 font-bold">
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ الإعدادات'}
        </button>
      </div>
    </div>
  )
}
