'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, X, Save, ToggleRight, ToggleLeft, Image as ImageIcon, Video, Upload, Loader2, CheckCircle, Film, Play } from 'lucide-react'

interface GalleryItem {
  id: string
  type: string
  url: string
  thumbnail: string | null
  title: string | null
  description: string | null
  category: string
  order: number
  active: boolean
  fileSize: number | null
}

export default function GalleryTab({ user }: { user: { username: string; role: string } }) {
  const [items, setItems] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'image' | 'video'>('image')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<GalleryItem | null>(null)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({
    url: '',
    thumbnail: '',
    title: '',
    description: '',
    category: 'general',
    order: 1,
  })

  const load = () => {
    fetch(`/api/admin/gallery?type=${tab}`)
      .then(r => r.json())
      .then(d => setItems(d.items || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [tab])

  const uploadFile = async (file: File, target: 'url' | 'thumbnail') => {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.success) {
        if (target === 'url') {
          setForm({ ...form, url: data.url })
        } else {
          setForm({ ...form, thumbnail: data.url })
        }
      } else {
        alert(data.error || 'فشل الرفع')
      }
    } catch (e) {
      alert('خطأ في الرفع')
    } finally {
      setUploading(false)
    }
  }

  const save = async () => {
    if (!form.url) {
      alert('يجب رفع ملف أولاً')
      return
    }
    const action = editing ? 'update' : 'create'
    const data: any = {
      type: tab,
      url: form.url,
      thumbnail: form.thumbnail || null,
      title: form.title || null,
      description: form.description || null,
      category: form.category,
      order: form.order,
    }
    const body: any = { action, data }
    if (editing) body.data = { ...body.data, id: editing.id }

    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result = await res.json()
    if (result.success) {
      setShowForm(false)
      setEditing(null)
      setForm({ url: '', thumbnail: '', title: '', description: '', category: 'general', order: items.length + 1 })
      load()
    } else {
      alert(result.error || 'فشل')
    }
  }

  const toggle = async (id: string) => {
    await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id }),
    })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذا العنصر؟')) return
    await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    })
    load()
  }

  const edit = (item: GalleryItem) => {
    setEditing(item)
    setForm({
      url: item.url,
      thumbnail: item.thumbnail || '',
      title: item.title || '',
      description: item.description || '',
      category: item.category,
      order: item.order,
    })
    setShowForm(true)
  }

  const formatSize = (bytes: number | null) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
          {tab === 'image' ? <ImageIcon className="w-6 h-6 text-blue-600" /> : <Video className="w-6 h-6 text-blue-600" />}
          {tab === 'image' ? 'معرض الصور' : 'معرض الفيديوهات'} ({items.length})
        </h2>
        <button
          onClick={() => {
            setEditing(null)
            setForm({ url: '', thumbnail: '', title: '', description: '', category: 'general', order: items.length + 1 })
            setShowForm(true)
          }}
          className="btn-blue px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          إضافة {tab === 'image' ? 'صورة' : 'فيديو'}
        </button>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 mb-4 bg-white rounded-lg p-1 border border-slate-200 w-fit">
        <button
          onClick={() => setTab('image')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${
            tab === 'image' ? 'gradient-bg text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          صور
        </button>
        <button
          onClick={() => setTab('video')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${
            tab === 'video' ? 'gradient-bg text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Video className="w-4 h-4" />
          فيديو
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-4 border border-blue-200 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">{editing ? 'تعديل' : `إضافة ${tab === 'image' ? 'صورة' : 'فيديو'} جديد`}</h3>
            <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {/* Upload main file */}
            <div>
              <label className="block text-xs font-medium mb-1">
                {tab === 'image' ? '📍 رفع الصورة' : '📍 رفع الفيديو'} (الملف الرئيسي)
              </label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-blue-400 transition-colors">
                <input
                  type="file"
                  accept={tab === 'image' ? 'image/*' : 'video/*'}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'url') }}
                  className="hidden"
                  id="main-file-upload"
                />
                <label htmlFor="main-file-upload" className="cursor-pointer block">
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2 py-2">
                      <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                      <p className="text-sm text-slate-700 font-medium">جاري الرفع والمعالجة...</p>
                      <p className="text-xs text-slate-500">
                        {tab === 'image' ? 'يتم ضغط الصورة تلقائياً لتحسين الأداء' : 'يتم رفع الفيديو...'}
                      </p>
                    </div>
                  ) : form.url ? (
                    <div className="flex flex-col items-center gap-2 py-2">
                      <CheckCircle className="w-10 h-10 text-green-600" />
                      <p className="text-sm text-green-700 font-medium">تم الرفع بنجاح ✓</p>
                      <p className="text-xs text-blue-600 underline">اضغط لتغيير الملف</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-2">
                      <Upload className="w-10 h-10 text-slate-400" />
                      <p className="text-sm text-slate-700 font-medium">اضغط لاختيار ملف</p>
                      <p className="text-xs text-slate-400">
                        {tab === 'image' ? 'JPG, PNG, WebP, GIF (حتى 15MB)' : 'MP4, WebM (حتى 100MB)'}
                      </p>
                    </div>
                  )}
                </label>
              </div>
              {/* Preview */}
              {form.url && (
                <div className="mt-2 bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <p className="text-xs text-slate-500 mb-2">معاينة:</p>
                  {tab === 'image' ? (
                    <img src={form.url} alt="" className="max-h-40 mx-auto rounded-lg shadow-sm" />
                  ) : (
                    <video src={form.url} controls className="w-full max-h-40 rounded-lg shadow-sm" />
                  )}
                </div>
              )}
            </div>

            {/* Video thumbnail (only for videos) */}
            {tab === 'video' && (
              <div>
                <label className="block text-xs font-medium mb-1">صورة مصغرة (اختياري - تظهر قبل التشغيل)</label>
                <div className="flex gap-2 items-center">
                  <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'thumbnail') }} className="flex-1 text-sm" />
                  {form.thumbnail && <img src={form.thumbnail} alt="" className="w-12 h-12 object-cover rounded-lg" />}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">العنوان (اختياري)</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثال: اجتماع فريق العمل" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">التصنيف</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="مثال: team" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">الوصف (اختياري)</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="وصف قصير..." className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-none text-sm" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">الترتيب</label>
              <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
            </div>

            <button onClick={save} disabled={!form.url || uploading} className="btn-blue px-4 py-2 rounded-lg font-medium flex items-center gap-2 text-sm disabled:opacity-50">
              <Save className="w-4 h-4" />
              {uploading ? 'جاري المعالجة...' : editing ? 'حفظ التعديلات' : 'إضافة للمعرض'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-slate-200">
          {tab === 'image' ? <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-30" /> : <Film className="w-12 h-12 mx-auto mb-2 opacity-30" />}
          <p>لا توجد {tab === 'image' ? 'صور' : 'فيديوهات'} بعد</p>
          <p className="text-xs mt-1">أضف أول عنصر!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {items.map(item => (
            <div key={item.id} className={`bg-white rounded-xl p-2 border ${item.active ? 'border-slate-200' : 'border-slate-200 opacity-60'}`}>
              <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 mb-2">
                {item.type === 'video' ? (
                  <>
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <video src={item.url} className="w-full h-full object-cover" preload="metadata" muted />
                    )}
                    <div className="absolute top-1 right-1 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] flex items-center gap-1">
                      <Play className="w-2 h-2" fill="currentColor" />
                      فيديو
                    </div>
                  </>
                ) : (
                  <img src={item.url} alt={item.title || ''} className="w-full h-full object-cover" />
                )}
              </div>
              {item.title && <p className="text-xs font-medium truncate mb-1">{item.title}</p>}
              {item.fileSize && <p className="text-[10px] text-slate-400">{formatSize(item.fileSize)}</p>}
              <div className="flex gap-1 mt-1">
                <button onClick={() => edit(item)} className="flex-1 h-7 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center">
                  <Edit className="w-3 h-3" />
                </button>
                <button onClick={() => toggle(item.id)} className="flex-1 h-7 rounded bg-slate-50 hover:bg-slate-100 flex items-center justify-center">
                  {item.active ? <ToggleRight className="w-4 h-4 text-green-600" /> : <ToggleLeft className="w-4 h-4 text-slate-400" />}
                </button>
                <button onClick={() => remove(item.id)} className="flex-1 h-7 rounded bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
