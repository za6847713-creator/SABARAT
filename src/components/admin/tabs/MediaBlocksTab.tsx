'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, X, Save, ToggleRight, ToggleLeft, Image as ImageIcon, Video, Upload } from 'lucide-react'

interface MediaBlock {
  id: string
  type: string
  url: string
  caption: string | null
  position: string
  size: string
  alignment: string
  order: number
  active: boolean
}

const POSITIONS = [
  { value: 'after_hero', label: 'بعد القسم الرئيسي' },
  { value: 'after_stats', label: 'بعد الإحصائيات' },
  { value: 'after_services', label: 'بعد الخدمات' },
  { value: 'after_case_study', label: 'بعد دراسة الحالة' },
  { value: 'after_testimonials', label: 'بعد الشهادات' },
  { value: 'before_contact', label: 'قبل التواصل' },
  { value: 'after_contact', label: 'بعد التواصل' },
  { value: 'before_comments', label: 'قبل التعليقات' },
  { value: 'after_comments', label: 'بعد التعليقات' },
  { value: 'before_footer', label: 'قبل الفوتر' },
]

const SIZES = [
  { value: 'small', label: 'صغير' },
  { value: 'medium', label: 'متوسط' },
  { value: 'large', label: 'كبير' },
  { value: 'full', label: 'كامل العرض' },
]

const ALIGNMENTS = [
  { value: 'left', label: 'يسار' },
  { value: 'center', label: 'وسط' },
  { value: 'right', label: 'يمين' },
]

export default function MediaBlocksTab({ user }: { user: { username: string; role: string } }) {
  const [blocks, setBlocks] = useState<MediaBlock[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<MediaBlock | null>(null)
  const [form, setForm] = useState({
    type: 'image',
    url: '',
    caption: '',
    position: 'after_hero',
    size: 'large',
    alignment: 'center',
    order: 1,
  })

  const load = () => {
    fetch('/api/admin/media-blocks')
      .then(r => r.json())
      .then(d => setBlocks(d.blocks || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.url) return
    const action = editing ? 'update' : 'create'
    const data = {
      ...form,
      caption: form.caption || null,
    }
    const body: any = { action, data }
    if (editing) body.data = { ...body.data, id: editing.id }

    await fetch('/api/admin/media-blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setShowForm(false)
    setEditing(null)
    setForm({ type: 'image', url: '', caption: '', position: 'after_hero', size: 'large', alignment: 'center', order: blocks.length + 1 })
    load()
  }

  const toggle = async (id: string) => {
    await fetch('/api/admin/media-blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id }),
    })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذا الوسيط؟')) return
    await fetch('/api/admin/media-blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    })
    load()
  }

  const edit = (b: MediaBlock) => {
    setEditing(b)
    setForm({
      type: b.type,
      url: b.url,
      caption: b.caption || '',
      position: b.position,
      size: b.size,
      alignment: b.alignment,
      order: b.order,
    })
    setShowForm(true)
  }

  const uploadFile = async (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.success) {
      setForm({
        ...form,
        url: data.url,
        type: data.type === 'video' ? 'video' : 'image',
      })
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl md:text-2xl font-bold">صور وفيديوهات الموقع ({blocks.length})</h2>
        <button
          onClick={() => {
            setEditing(null)
            setForm({ type: 'image', url: '', caption: '', position: 'after_hero', size: 'large', alignment: 'center', order: blocks.length + 1 })
            setShowForm(true)
          }}
          className="btn-blue px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          إضافة صورة/فيديو
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
        <p className="text-blue-800 text-xs md:text-sm">
          💡 أضف صورة أو فيديو واختر <strong>مكان ظهوره</strong> في الصفحة. يمكنك إضافة عدة وسائط في كل مكان.
        </p>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-4 border border-blue-200 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">{editing ? 'تعديل' : 'إضافة جديد'}</h3>
            <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium mb-1">رفع الملف</label>
              <input type="file" accept="image/*,video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f) }} className="w-full text-sm" />
            </div>

            {form.url && (
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500 mb-2">معاينة:</p>
                {form.type === 'video' ? (
                  <video src={form.url} controls className="w-full max-h-40 rounded-lg" />
                ) : (
                  <img src={form.url} alt="" className="max-h-40 rounded-lg mx-auto" />
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1">أو رابط مباشر</label>
              <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" dir="ltr" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">تعليق (اختياري)</label>
              <input value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="وصف قصير..." className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">📍 المكان في الصفحة</label>
              <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm">
                {POSITIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium mb-1">الحجم</label>
                <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className="w-full px-2 py-2 rounded-lg border border-slate-200 outline-none text-sm">
                  {SIZES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">المحاذاة</label>
                <select value={form.alignment} onChange={(e) => setForm({ ...form, alignment: e.target.value })} className="w-full px-2 py-2 rounded-lg border border-slate-200 outline-none text-sm">
                  {ALIGNMENTS.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">الترتيب</label>
                <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })} className="w-full px-2 py-2 rounded-lg border border-slate-200 outline-none text-sm" />
              </div>
            </div>

            <button onClick={save} disabled={!form.url} className="btn-blue px-4 py-2 rounded-lg font-medium flex items-center gap-2 text-sm disabled:opacity-50">
              <Save className="w-4 h-4" />
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : blocks.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-slate-200">
          <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>لا توجد صور أو فيديوهات مضافة</p>
          <p className="text-xs mt-1">أضف أول وسيلة!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {blocks.map(b => {
            const posLabel = POSITIONS.find(p => p.value === b.position)?.label || b.position
            return (
              <div key={b.id} className={`bg-white rounded-xl p-3 border ${b.active ? 'border-slate-200' : 'border-slate-200 opacity-60'} flex items-center gap-3`}>
                <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-slate-100">
                  {b.type === 'video' ? (
                    <video src={b.url} className="w-full h-full object-cover" />
                  ) : (
                    <img src={b.url} alt="" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {b.type === 'video' ? <Video className="w-4 h-4 text-blue-600" /> : <ImageIcon className="w-4 h-4 text-blue-600" />}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">{posLabel}</span>
                    <span className="text-xs text-slate-400">{b.size} • {b.alignment}</span>
                  </div>
                  {b.caption && <p className="text-xs text-slate-600 truncate">{b.caption}</p>}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => edit(b)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggle(b.id)} className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center">
                    {b.active ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                  </button>
                  <button onClick={() => remove(b.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
