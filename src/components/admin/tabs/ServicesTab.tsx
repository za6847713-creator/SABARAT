'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, ToggleLeft, ToggleRight, X, Loader2 } from 'lucide-react'
import * as LucideIcons from 'lucide-react'

interface Service {
  id: string
  title: string
  description: string
  icon: string
  active: boolean
  order: number
}

const availableIcons = ['Video', 'Share2', 'Users', 'Megaphone', 'Globe', 'Camera', 'Palette', 'Code', 'TrendingUp', 'Star', 'Heart', 'Sparkles']

export default function ServicesTab() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState({ title: '', description: '', icon: 'Video', order: 1 })

  const load = () => {
    fetch('/api/admin/services')
      .then(r => r.json())
      .then(d => setServices(d.services || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.title || !form.description) return
    const action = editing ? 'update' : 'create'
    const body = { action, data: form }
    if (editing) body.data = { ...body.data, id: editing.id }

    await fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setShowForm(false)
    setEditing(null)
    setForm({ title: '', description: '', icon: 'Video', order: 1 })
    load()
  }

  const toggle = async (id: string) => {
    await fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id }),
    })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذه الخدمة؟')) return
    await fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    })
    load()
  }

  const edit = (svc: Service) => {
    setEditing(svc)
    setForm({ title: svc.title, description: svc.description, icon: svc.icon, order: svc.order })
    setShowForm(true)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">الخدمات ({services.length})</h2>
        <button
          onClick={() => { setEditing(null); setForm({ title: '', description: '', icon: 'Video', order: services.length + 1 }); setShowForm(true) }}
          className="btn-blue px-4 py-2 rounded-lg flex items-center gap-2 font-medium"
        >
          <Plus className="w-4 h-4" />
          إضافة خدمة
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-5 border border-blue-200 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">{editing ? 'تعديل خدمة' : 'إضافة خدمة جديدة'}</h3>
            <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">عنوان الخدمة</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                placeholder="مثال: صناعة المحتوى"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">الوصف</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-none"
                placeholder="وصف الخدمة..."
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">الأيقونة</label>
                <select
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none"
                >
                  {availableIcons.map(ic => <option key={ic} value={ic}>{ic}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الترتيب</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none"
                />
              </div>
            </div>
            <button onClick={save} className="btn-blue px-4 py-2 rounded-lg font-medium">
              {editing ? 'حفظ التعديلات' : 'إضافة'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map(svc => {
            const Icon = (LucideIcons as any)[svc.icon] || LucideIcons.Sparkles
            return (
              <div key={svc.id} className={`bg-white rounded-xl p-5 border ${svc.active ? 'border-slate-200' : 'border-slate-200 opacity-60'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg gradient-bg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{svc.title}</h3>
                      <span className="text-xs text-slate-500">ترتيب: {svc.order}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => edit(svc)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => toggle(svc.id)} className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center">
                      {svc.active ? <ToggleRight className="w-5 h-5 text-green-600" /> : <ToggleLeft className="w-5 h-5 text-slate-400" />}
                    </button>
                    <button onClick={() => remove(svc.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{svc.description}</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
