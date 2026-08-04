'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, X, ToggleRight, ToggleLeft, Save, Loader2, Upload } from 'lucide-react'

interface CustomSection {
  id: string
  title: string
  subtitle: string | null
  content: string
  layout: string
  bgImage: string | null
  bgColor: string | null
  textColor: string | null
  mediaUrls: string | null
  order: number
  active: boolean
}

export default function CustomSectionsTab({ user }: { user: { username: string; role: string } }) {
  const [sections, setSections] = useState<CustomSection[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<CustomSection | null>(null)
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    content: '',
    layout: 'standard',
    bgImage: '',
    bgColor: '#ffffff',
    textColor: '#0f172a',
    mediaUrls: [] as string[],
    order: 1,
  })

  const load = () => {
    fetch('/api/admin/sections')
      .then(r => r.json())
      .then(d => setSections(d.sections || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.title || !form.content) return
    const action = editing ? 'update' : 'create'
    const data = {
      ...form,
      subtitle: form.subtitle || null,
      bgImage: form.bgImage || null,
      bgColor: form.bgColor || null,
      textColor: form.textColor || null,
      mediaUrls: form.mediaUrls.length > 0 ? JSON.stringify(form.mediaUrls) : null,
    }
    const body: any = { action, data }
    if (editing) body.data = { ...body.data, id: editing.id }

    await fetch('/api/admin/sections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setShowForm(false)
    setEditing(null)
    setForm({ title: '', subtitle: '', content: '', layout: 'standard', bgImage: '', bgColor: '#ffffff', textColor: '#0f172a', mediaUrls: [], order: sections.length + 1 })
    load()
  }

  const toggle = async (id: string) => {
    await fetch('/api/admin/sections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id }),
    })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذا القسم؟')) return
    await fetch('/api/admin/sections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    })
    load()
  }

  const edit = (s: CustomSection) => {
    setEditing(s)
    setForm({
      title: s.title,
      subtitle: s.subtitle || '',
      content: s.content,
      layout: s.layout,
      bgImage: s.bgImage || '',
      bgColor: s.bgColor || '#ffffff',
      textColor: s.textColor || '#0f172a',
      mediaUrls: s.mediaUrls ? JSON.parse(s.mediaUrls) : [],
      order: s.order,
    })
    setShowForm(true)
  }

  const uploadFile = async (file: File, target: 'bgImage' | 'mediaUrls') => {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.success) {
      if (target === 'bgImage') {
        setForm({ ...form, bgImage: data.url })
      } else {
        setForm({ ...form, mediaUrls: [...form.mediaUrls, data.url] })
      }
    }
  }

  const removeMedia = (url: string) => {
    setForm({ ...form, mediaUrls: form.mediaUrls.filter(u => u !== url) })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl md:text-2xl font-bold">أقسام مخصصة ({sections.length})</h2>
        <button
          onClick={() => {
            setEditing(null)
            setForm({ title: '', subtitle: '', content: '', layout: 'standard', bgImage: '', bgColor: '#ffffff', textColor: '#0f172a', mediaUrls: [], order: sections.length + 1 })
            setShowForm(true)
          }}
          className="btn-blue px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          قسم جديد
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-4 border border-blue-200 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">{editing ? 'تعديل قسم' : 'قسم جديد'}</h3>
            <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">العنوان</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">العنوان الفرعي (اختياري)</label>
                <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">المحتوى</label>
              <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={4} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-y text-sm" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">التخطيط</label>
                <select value={form.layout} onChange={(e) => setForm({ ...form, layout: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none">
                  <option value="standard">عادي</option>
                  <option value="split">نص + صورة</option>
                  <option value="cards">شبكة صور</option>
                  <option value="video">فيديو</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">لون الخلفية</label>
                <input type="color" value={form.bgColor} onChange={(e) => setForm({ ...form, bgColor: e.target.value })} className="w-full h-9 rounded-lg border border-slate-200" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">لون النص</label>
                <input type="color" value={form.textColor} onChange={(e) => setForm({ ...form, textColor: e.target.value })} className="w-full h-9 rounded-lg border border-slate-200" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">صورة الخلفية (اختياري)</label>
              <div className="flex gap-2 items-center">
                <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'bgImage') }} className="flex-1 text-sm" />
                {form.bgImage && <img src={form.bgImage} alt="" className="w-10 h-10 object-cover rounded-lg" />}
                {form.bgImage && <button onClick={() => setForm({ ...form, bgImage: '' })} className="text-red-500"><X className="w-4 h-4" /></button>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">صور/فيديوهات إضافية (للتخطيطات)</label>
              <input type="file" accept="image/*,video/*" multiple onChange={(e) => {
                const files = Array.from(e.target.files || [])
                files.forEach(f => uploadFile(f, 'mediaUrls'))
              }} className="w-full text-sm" />
              {form.mediaUrls.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.mediaUrls.map((url, i) => (
                    <div key={i} className="relative">
                      <img src={url} alt="" className="w-16 h-16 object-cover rounded-lg" />
                      <button type="button" onClick={() => removeMedia(url)} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">الترتيب</label>
              <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none" />
            </div>

            <button onClick={save} className="btn-blue px-4 py-2 rounded-lg font-medium flex items-center gap-2">
              <Save className="w-4 h-4" />
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : sections.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-slate-200">
          <Plus className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>لا توجد أقسام مخصصة بعد</p>
          <p className="text-xs mt-1">أضف أول قسم مخصص!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sections.map(s => (
            <div key={s.id} className={`bg-white rounded-xl p-3 border ${s.active ? 'border-slate-200' : 'border-slate-200 opacity-60'}`}>
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-bold text-sm md:text-base">{s.title}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs">{s.layout}</span>
                    <span className="text-xs text-slate-400">ترتيب: {s.order}</span>
                  </div>
                  {s.subtitle && <p className="text-xs text-slate-500 mb-1">{s.subtitle}</p>}
                  <p className="text-xs text-slate-600 line-clamp-2">{s.content}</p>
                  {s.bgImage && <img src={s.bgImage} alt="" className="w-16 h-10 object-cover rounded mt-2" />}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => edit(s)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggle(s.id)} className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center">
                    {s.active ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                  </button>
                  <button onClick={() => remove(s.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
