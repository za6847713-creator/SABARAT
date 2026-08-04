'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, X, Eye, EyeOff } from 'lucide-react'

interface Post {
  id: string
  title: string
  excerpt: string | null
  content: string
  image: string | null
  published: boolean
  createdAt: string
}

export default function BlogTab() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Post | null>(null)
  const [form, setForm] = useState({ title: '', excerpt: '', content: '', image: '', published: false })

  const load = () => {
    fetch('/api/admin/blog')
      .then(r => r.json())
      .then(d => setPosts(d.posts || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const save = async () => {
    if (!form.title || !form.content) return
    const action = editing ? 'update' : 'create'
    const body: any = { action, data: form }
    if (editing) body.data = { ...body.data, id: editing.id }

    await fetch('/api/admin/blog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    setShowForm(false)
    setEditing(null)
    setForm({ title: '', excerpt: '', content: '', image: '', published: false })
    load()
  }

  const toggle = async (id: string) => {
    await fetch('/api/admin/blog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', id }),
    })
    load()
  }

  const remove = async (id: string) => {
    if (!confirm('حذف هذا المقال؟')) return
    await fetch('/api/admin/blog', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    })
    load()
  }

  const edit = (p: Post) => {
    setEditing(p)
    setForm({ title: p.title, excerpt: p.excerpt || '', content: p.content, image: p.image || '', published: p.published })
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
        <h2 className="text-2xl font-bold">المدونة ({posts.length})</h2>
        <button
          onClick={() => { setEditing(null); setForm({ title: '', excerpt: '', content: '', image: '', published: false }); setShowForm(true) }}
          className="btn-blue px-4 py-2 rounded-lg flex items-center gap-2 font-medium"
        >
          <Plus className="w-4 h-4" />
          مقال جديد
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl p-5 border border-blue-200 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">{editing ? 'تعديل مقال' : 'مقال جديد'}</h3>
            <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">عنوان المقال</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">مقتطف قصير</label>
              <input
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                placeholder="وصف مختصر..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">المحتوى</label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={8}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-y font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">صورة المقال</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f) }}
                className="w-full text-sm"
              />
              {form.image && <img src={form.image} alt="" className="mt-2 w-32 h-32 object-cover rounded-lg" />}
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="w-4 h-4"
              />
              <span>منشور</span>
            </label>
            <button onClick={save} className="btn-blue px-4 py-2 rounded-lg font-medium">
              {editing ? 'حفظ' : 'إضافة'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : (
        <div className="space-y-3">
          {posts.map(p => (
            <div key={p.id} className="bg-white rounded-xl p-4 border border-slate-200">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-900">{p.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${p.published ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                      {p.published ? 'منشور' : 'مسودة'}
                    </span>
                  </div>
                  {p.excerpt && <p className="text-sm text-slate-500 mb-1">{p.excerpt}</p>}
                  <p className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => edit(p)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => toggle(p.id)} className="w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 flex items-center justify-center">
                    {p.published ? <EyeOff className="w-4 h-4 text-slate-500" /> : <Eye className="w-4 h-4 text-green-600" />}
                  </button>
                  <button onClick={() => remove(p.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center">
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
