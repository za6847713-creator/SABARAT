'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, X, Save, Bot, Search } from 'lucide-react'

export default function AITab({ user }: { user: { username: string; role: string } }) {
  const [responses, setResponses] = useState<any[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ keyword: '', response: '', category: 'general' })

  const load = () => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (filterCat) params.set('category', filterCat)
    fetch(`/api/admin/ai-responses?${params}`)
      .then(r => r.json())
      .then(d => {
        setResponses(d.responses || [])
        setCategories(d.categories || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [search, filterCat])

  const save = async () => {
    if (!form.keyword || !form.response) return
    const action = editing ? 'update' : 'create'
    const body: any = { action, data: form }
    if (editing) body.data = { ...body.data, id: editing.id }
    const res = await fetch('/api/admin/ai-responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (data.success) {
      setShowForm(false)
      setEditing(null)
      setForm({ keyword: '', response: '', category: 'general' })
      load()
    } else {
      alert(data.error || 'فشل')
    }
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذا الرد؟')) return
    await fetch('/api/admin/ai-responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    })
    load()
  }

  const edit = (r: any) => {
    setEditing(r)
    setForm({ keyword: r.keyword, response: r.response, category: r.category })
    setShowForm(true)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
          <Bot className="w-6 h-6 text-blue-600" />
          ردود الذكاء الاصطناعي ({responses.length})
        </h2>
        <button
          onClick={() => { setEditing(null); setForm({ keyword: '', response: '', category: 'general' }); setShowForm(true) }}
          className="btn-blue px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          رد جديد
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-4 border border-blue-200 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">{editing ? 'تعديل رد' : 'رد جديد'}</h3>
            <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">الكلمة المفتاحية (متى يظهر الرد؟)</label>
                <input value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} placeholder="مثال: خدمات" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">التصنيف</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="general" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">الرد</label>
              <textarea value={form.response} onChange={(e) => setForm({ ...form, response: e.target.value })} rows={5} placeholder="اكتب الرد هنا..." className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-y text-sm font-mono" />
            </div>
            <button onClick={save} className="btn-blue px-4 py-2 rounded-lg font-medium flex items-center gap-2">
              <Save className="w-4 h-4" />
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </div>
      )}

      {/* Search & filter */}
      <div className="bg-white rounded-xl p-3 border border-slate-200 mb-3 flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث..."
            className="w-full pr-10 pl-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm"
          />
        </div>
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 outline-none text-sm">
          <option value="">كل التصنيفات</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : responses.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-slate-200">
          <Bot className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>لا توجد ردود</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {responses.map(r => (
            <div key={r.id} className="bg-white rounded-xl p-3 border border-slate-200">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <code className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-mono">{r.keyword}</code>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs">{r.category}</span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-3 whitespace-pre-line">{r.response}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => edit(r)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => remove(r.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center">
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
