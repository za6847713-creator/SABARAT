'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Trash2, Upload, CheckCircle, AlertCircle, Eye } from 'lucide-react'

const SECTIONS = [
  { key: 'hero', label: 'القسم الرئيسي', defaultColor: '#ffffff' },
  { key: 'stats', label: 'الإحصائيات', defaultColor: '#f8fafc' },
  { key: 'services', label: 'الخدمات', defaultColor: '#ffffff' },
  { key: 'case_study', label: 'دراسة الحالة', defaultColor: '#f0f7ff' },
  { key: 'testimonials', label: 'الشهادات', defaultColor: '#ffffff' },
  { key: 'contact', label: 'التواصل', defaultColor: '#ffffff' },
  { key: 'comments', label: 'التعليقات', defaultColor: '#f8fafc' },
  { key: 'footer', label: 'الفوتر', defaultColor: '#0f172a' },
]

const PRESET_COLORS = [
  { name: 'أبيض', bg: '#ffffff', text: '#0a1929' },
  { name: 'أزرق فاتح', bg: '#f0f7ff', text: '#0a1929' },
  { name: 'أزرق', bg: '#0066ff', text: '#ffffff' },
  { name: 'أزرق داكن', bg: '#0a1929', text: '#ffffff' },
  { name: 'سماوي', bg: '#00b8ff', text: '#ffffff' },
  { name: 'أخضر', bg: '#10b981', text: '#ffffff' },
  { name: 'بنفسجي', bg: '#8b5cf6', text: '#ffffff' },
  { name: 'وردي', bg: '#ec4899', text: '#ffffff' },
  { name: 'برتقالي', bg: '#f59e0b', text: '#ffffff' },
  { name: 'أحمر', bg: '#ef4444', text: '#ffffff' },
  { name: 'رمادي', bg: '#1e293b', text: '#ffffff' },
  { name: 'أسود', bg: '#000000', text: '#ffffff' },
]

export default function BackgroundsTab({ user }: { user: { username: string; role: string } }) {
  const [backgrounds, setBackgrounds] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selected, setSelected] = useState('hero')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<string>('')

  const loadBackgrounds = async () => {
    try {
      const res = await fetch('/api/admin/backgrounds')
      const data = await res.json()
      const obj: Record<string, any> = {}
      if (data.backgrounds && Array.isArray(data.backgrounds)) {
        data.backgrounds.forEach((b: any) => {
          obj[b.sectionKey] = {
            bgImage: b.bgImage || '',
            bgColor: b.bgColor || '',
            textColor: b.textColor || '',
            overlay: b.overlay || '',
          }
        })
      }
      setBackgrounds(obj)
    } catch (e) {
      setError('فشل تحميل الخلفيات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBackgrounds()
  }, [])

  // Get current section's background, with defaults
  const getCurrent = () => {
    const section = SECTIONS.find(s => s.key === selected)
    const defaultColor = section?.defaultColor || '#ffffff'
    const stored = backgrounds[selected] || {}
    return {
      bgImage: stored.bgImage || '',
      bgColor: stored.bgColor || '',
      textColor: stored.textColor || '',
      overlay: stored.overlay || '',
    }
  }

  const current = getCurrent()

  const update = (field: string, value: string) => {
    setBackgrounds(prev => ({
      ...prev,
      [selected]: {
        ...getCurrent(),
        [field]: value,
      },
    }))
    setSaved(false)
  }

  const applyPreset = (preset: { bg: string; text: string }) => {
    setBackgrounds(prev => ({
      ...prev,
      [selected]: {
        ...getCurrent(),
        bgColor: preset.bg,
        textColor: preset.text,
      },
    }))
    setSaved(false)
  }

  const save = async () => {
    setSaving(true)
    setError('')
    setStatus('')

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
        setStatus('تم الحفظ! قد تحتاج لتحديث الصفحة لرؤية التغييرات')
        setTimeout(() => { setSaved(false); setStatus('') }, 4000)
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
      setBackgrounds(prev => ({
        ...prev,
        [selected]: { bgImage: '', bgColor: '', textColor: '', overlay: '' },
      }))
      setSaved(true)
      setStatus('تمت إعادة التعيين')
      setTimeout(() => { setSaved(false); setStatus('') }, 3000)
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
      <h2 className="text-xl md:text-2xl font-bold mb-2">خلفيات الأقسام</h2>
      <p className="text-sm text-slate-500 mb-4">خصص خلفية كل قسم على حدة - اختر لوناً جاهزاً أو لوناً مخصصاً أو صورة</p>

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

      {/* Section selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {SECTIONS.map(s => (
          <button
            key={s.key}
            onClick={() => { setSelected(s.key); setSaved(false); setStatus('') }}
            className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all ${
              selected === s.key ? 'gradient-bg text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <Eye className="w-4 h-4 text-blue-600" />
          تخصيص: {SECTIONS.find(s => s.key === selected)?.label}
        </h3>

        {/* Live Preview */}
        <div
          className="w-full h-32 rounded-xl mb-4 border-2 border-slate-200 flex items-center justify-center overflow-hidden relative"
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
              <span className="font-bold text-lg">معاينة</span>
            </div>
          )}
          {!current.bgImage && <span className="font-bold text-lg">معاينة حية</span>}
        </div>

        {/* Quick Preset Colors */}
        <div className="mb-4">
          <label className="block text-xs font-medium mb-2">ألوان جاهزة (اضغط للتطبيق)</label>
          <div className="grid grid-cols-6 gap-2">
            {PRESET_COLORS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => applyPreset(preset)}
                className="aspect-square rounded-lg border-2 border-slate-200 hover:border-blue-500 hover:scale-110 transition-all relative overflow-hidden group"
                style={{ backgroundColor: preset.bg }}
                title={preset.name}
              >
                <span
                  className="absolute bottom-0 left-0 right-0 text-[10px] py-0.5 text-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: 'rgba(0,0,0,0.7)', color: 'white' }}
                >
                  {preset.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {/* Background Color - Custom */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">لون الخلفية (مخصص)</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={current.bgColor || '#ffffff'}
                  onChange={(e) => update('bgColor', e.target.value)}
                  className="w-12 h-9 rounded-lg border border-slate-200 cursor-pointer"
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
              <label className="block text-xs font-medium mb-1">لون النص (مخصص)</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={current.textColor || '#0a1929'}
                  onChange={(e) => update('textColor', e.target.value)}
                  className="w-12 h-9 rounded-lg border border-slate-200 cursor-pointer"
                />
                <input
                  type="text"
                  value={current.textColor || ''}
                  onChange={(e) => update('textColor', e.target.value)}
                  placeholder="#0a1929"
                  className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-mono"
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          {/* Background Image */}
          <div>
            <label className="block text-xs font-medium mb-1">صورة الخلفية (اختياري)</label>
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

          {/* Overlay (only when bg image is set) */}
          {current.bgImage && (
            <div>
              <label className="block text-xs font-medium mb-1">لون التغطية (Overlay) - لتغميق الصورة</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={current.overlay?.slice(0, 7) || '#000000'}
                  onChange={(e) => update('overlay', e.target.value + '99')}
                  className="w-12 h-9 rounded-lg border border-slate-200 cursor-pointer"
                />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={current.overlay ? parseInt(current.overlay.slice(7, 9), 16) / 2.55 : 50}
                  onChange={(e) => {
                    const opacity = Math.round(parseInt(e.target.value) * 2.55)
                    const hex = opacity.toString(16).padStart(2, '0')
                    update('overlay', (current.overlay?.slice(0, 7) || '#000000') + hex)
                  }}
                  className="flex-1"
                />
              </div>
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
              {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ التغييرات'}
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
