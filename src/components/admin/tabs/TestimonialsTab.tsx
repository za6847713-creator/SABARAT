'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, X, Star, ToggleRight, ToggleLeft } from 'lucide-react'

interface Testimonial {
  id: string
  name: string
  role: string
  content: string
  image: string | null
  rating: number
  active: boolean
}

export default function TestimonialsTab() {
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Testimonial | null>(null)
  const [form, setForm] = useState({ name: '', role: '', content: '', image: '', rating: 5 })

  const load = () => {
    fetch('/api/admin/testimonials')
      .then(r => r.json())
      .then(d => setItems(d.testimonials || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.name || !form.content) return
    const action = editing ? 'update' : 'create'
    const body: any = { action, data: form }
    if (editing) body.data = { ...body.data, id: editing.id }

    await fetch('/api/admin/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setShowForm(false)
    setEditing(null)
    setForm({ name: '', role: '', content: '', image: '', rating: 5 })
    load()
  }

  const toggle = async (id: string) => {
    await fetch('/api/admin/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id }),
    })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذه الشهادة؟')) return
    await fetch('/api/admin/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    })
    load()
  }

  const edit = (t: Testimonial) => {
    setEditing(t)
    setForm({ name: t.name, role: t.role, content: t.content, image: t.image || '', rating: t.rating })
    setShowForm(true)
  }

  const uploadImage = async (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.success) setForm({ ...form, image: data.url })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">الشهادات ({items.length})</h2>
        <button
          onClick={() => { setEditing(null); setForm({ name: '', role: '', content: '', image: '', rating: 5 }); setShowForm(true) }}
          className="btn-blue px-4 py-2 rounded-lg flex items-center gap-2 font-medium"
        >
          <Plus className="w-4 h-4" />
          شهادة جديدة
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-5 border border-blue-200 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">{editing ? 'تعديل شهادة' : 'شهادة جديدة'}</h3>
            <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">الاسم</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الوظيفة</label>
                <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500" placeholder="مثال: صاحب متجر" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">نص الشهادة</label>
              <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={4} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">التقييم</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => setForm({ ...form, rating: n })}>
                    <Star className={`w-6 h-6 ${n <= form.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">صورة العميل (اختياري)</label>
              <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f) }} className="w-full text-sm" />
              {form.image && <img src={form.image} alt="" className="mt-2 w-20 h-20 object-cover rounded-full" />}
            </div>
            <button onClick={save} className="btn-blue px-4 py-2 rounded-lg font-medium">
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(t => (
            <div key={t.id} className={`bg-white rounded-xl p-4 border ${t.active ? 'border-slate-200' : 'border-slate-200 opacity-60'}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  {t.image ? (
                    <img src={t.image} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center text-white font-bold">
                      {t.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-slate-900">{t.name}</h3>
                    <p className="text-xs text-slate-500">{t.role}</p>
                    <div className="flex gap-0.5">
                      {Array.from({length: t.rating}).map((_,i) => <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => edit(t)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggle(t.id)} className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center">
                    {t.active ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                  </button>
                  <button onClick={() => remove(t.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-600">{t.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
