'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Trash2, Upload, CheckCircle } from 'lucide-react'

const SECTIONS = [
  { key: 'hero', label: 'القسم الرئيسي' },
  { key: 'stats', label: 'الإحصائيات' },
  { key: 'services', label: 'الخدمات' },
  { key: 'case_study', label: 'دراسة الحالة' },
  { key: 'testimonials', label: 'الشهادات' },
  { key: 'contact', label: 'التواصل' },
  { key: 'comments', label: 'التعليقات' },
  { key: 'footer', label: 'الفوتر' },
]

export default function BackgroundsTab({ user }: { user: { username: string; role: string } }) {
  const [backgrounds, setBackgrounds] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selected, setSelected] = useState('hero')
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/backgrounds')
      .then(r => r.json())
      .then(d => {
        const obj: Record<string, any> = {}
        if (d.backgrounds && Array.isArray(d.backgrounds)) {
          d.backgrounds.forEach((b: any) => {
            obj[b.sectionKey] = {
              bgImage: b.bgImage || '',
              bgColor: b.bgColor || '',
              textColor: b.textColor || '',
              overlay: b.overlay || '',
            }
          })
        }
        setBackgrounds(obj)
      })
      .catch(e => {
        console.error('Failed to load backgrounds:', e)
        setError('فشل تحميل الخلفيات')
      })
      .finally(() => setLoading(false))
  }, [])

  const current = backgrounds[selected] || { bgImage: '', bgColor: '', textColor: '', overlay: '' }

  const update = (field: string, value: string) => {
    setBackgrounds({
      ...backgrounds,
      [selected]: { ...current, [field]: value },
    })
    // Clear saved indicator when changes are made
    setSaved(false)
  }

  const save = async () => {
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/admin/backgrounds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionKey: selected,
          bgImage: current.bgImage || null,
          bgColor: current.bgColor || null,
          textColor: current.textColor || null,
          overlay: current.overlay || null,
        }),
      })
      const data = await res.json()
      if (data.success) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } else {
        setError(data.error || 'فشل الحفظ')
      }
    } catch (e) {
      setError('خطأ في الاتصال')
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    if (!confirm('إعادة تعيين خلفية هذا القسم؟')) return
    try {
      await fetch(`/api/admin/backgrounds?sectionKey=${selected}`, { method: 'DELETE' })
      setBackgrounds({
        ...backgrounds,
        [selected]: { bgImage: '', bgColor: '', textColor: '', overlay: '' },
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      setError('فشل إعادة التعيين')
    }
  }

  const uploadImage = async (file: File) => {
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.success) {
        update('bgImage', data.url)
      } else {
        setError(data.error || 'فشل رفع الصورة')
      }
    } catch (e) {
      setError('خطأ في رفع الصورة')
    } finally {
      setUploading(false)
    }
  }

  if (loading) return <div className="text-center py-8 text-slate-500">جاري التحميل...</div>

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4">خلفيات الأقسام</h2>
      <p className="text-sm text-slate-500 mb-4">خصص خلفية كل قسم على حدة - صورة، لون، أو كلاهما</p>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Section selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {SECTIONS.map(s => (
          <button
            key={s.key}
            onClick={() => { setSelected(s.key); setSaved(false) }}
            className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              selected === s.key ? 'gradient-bg text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <h3 className="font-bold mb-4">تخصيص: {SECTIONS.find(s => s.key === selected)?.label}</h3>

        {/* Preview */}
        <div
          className="w-full h-32 rounded-xl mb-4 border border-slate-200 flex items-center justify-center overflow-hidden relative"
          style={{
            backgroundColor: current.bgColor || '#ffffff',
            backgroundImage: current.bgImage ? `url(${current.bgImage})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            color: current.textColor || '#0f172a',
          }}
        >
          {current.bgImage && current.overlay && (
            <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: current.overlay }}>
              <span className="font-bold">معاينة</span>
            </div>
          )}
          {!current.bgImage && <span className="font-bold">معاينة</span>}
        </div>

        <div className="space-y-3">
          {/* Background Image Upload */}
          <div>
            <label className="block text-xs font-medium mb-1">صورة الخلفية</label>
            <div className="flex gap-2 items-center flex-wrap">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) uploadImage(f)
                }}
                className="flex-1 text-sm min-w-[200px]"
                disabled={uploading}
              />
              {uploading && <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />}
              {current.bgImage && (
                <>
                  <img src={current.bgImage} alt="bg" className="w-10 h-10 object-cover rounded-lg" />
                  <button
                    onClick={() => update('bgImage', '')}
                    className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm"
                  >
                    حذف
                  </button>
                </>
              )}
            </div>
            {current.bgImage && (
              <div className="mt-2 flex items-center gap-2 text-xs text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span>الصورة محملة - اضغط حفظ لتطبيقها</span>
              </div>
            )}
          </div>

          {/* Background Color */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">لون الخلفية</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={current.bgColor || '#ffffff'}
                  onChange={(e) => update('bgColor', e.target.value)}
                  className="w-12 h-9 rounded-lg border border-slate-200"
                />
                <input
                  type="text"
                  value={current.bgColor || ''}
                  onChange={(e) => update('bgColor', e.target.value)}
                  placeholder="#ffffff"
                  className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-mono"
                  dir="ltr"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">لون النص</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={current.textColor || '#0f172a'}
                  onChange={(e) => update('textColor', e.target.value)}
                  className="w-12 h-9 rounded-lg border border-slate-200"
                />
                <input
                  type="text"
                  value={current.textColor || ''}
                  onChange={(e) => update('textColor', e.target.value)}
                  placeholder="#0f172a"
                  className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-mono"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          {/* Overlay (only when bg image is set) */}
          {current.bgImage && (
            <div>
              <label className="block text-xs font-medium mb-1">لون التغطية (Overlay) - يخفف الصورة</label>
              <input
                type="color"
                value={current.overlay?.slice(0, 7) || '#000000'}
                onChange={(e) => update('overlay', e.target.value + '99')}
                className="w-full h-9 rounded-lg border border-slate-200"
              />
              <p className="text-xs text-slate-500 mt-1">يُستخدم لتغميق الصورة وقراءة النص فوقها</p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 pt-2">
            <button
              onClick={save}
              disabled={saving}
              className="btn-blue px-4 py-2 rounded-lg flex items-center gap-2 font-medium text-sm flex-1"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ'}
            </button>
            <button
              onClick={reset}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center gap-2 text-sm"
            >
              <Trash2 className="w-4 h-4" />
              إعادة تعيين
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
