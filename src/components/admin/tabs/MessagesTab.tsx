'use client'

import { useState, useEffect } from 'react'
import { Trash2, Mail, Clock, CheckCircle, Phone } from 'lucide-react'

interface Message {
  id: string
  name: string
  phone: string
  service: string
  message: string
  status: string
  createdAt: string
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  new: { label: 'جديد', color: 'bg-red-100 text-red-700', icon: Mail },
  follow_up: { label: 'قيد المتابعة', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  closed: { label: 'مغلق', color: 'bg-green-100 text-green-700', icon: CheckCircle },
}

export default function MessagesTab() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const load = () => {
    fetch('/api/admin/messages')
      .then(r => r.json())
      .then(d => setMessages(d.messages || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id: string, status: string) => {
    await fetch('/api/admin/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    load()
  }

  const deleteMsg = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الرسالة؟')) return
    await fetch('/api/admin/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: 'delete' }),
    })
    load()
  }

  const filtered = filter === 'all' ? messages : messages.filter(m => m.status === filter)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">الرسائل ({messages.length})</h2>
        <div className="flex gap-2">
          {['all', 'new', 'follow_up', 'closed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                filter === f ? 'gradient-bg text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {f === 'all' ? 'الكل' : statusConfig[f]?.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center text-slate-500 border border-slate-200">
          لا توجد رسائل
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => {
            const StatusIcon = statusConfig[msg.status]?.icon || Mail
            return (
              <div key={msg.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <h3 className="font-bold text-slate-900">{msg.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 ${statusConfig[msg.status]?.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConfig[msg.status]?.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs">
                        {msg.service}
                      </span>
                    </div>
                    <p className="text-slate-700 mb-2 whitespace-pre-wrap">{msg.message}</p>
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <a href={`tel:${msg.phone}`} className="flex items-center gap-1 hover:text-blue-600">
                        <Phone className="w-4 h-4" />
                        <span dir="ltr">{msg.phone}</span>
                      </a>
                      <span>{new Date(msg.createdAt).toLocaleString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <select
                      value={msg.status}
                      onChange={(e) => updateStatus(msg.id, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-200 text-sm"
                    >
                      <option value="new">جديد</option>
                      <option value="follow_up">قيد المتابعة</option>
                      <option value="closed">مغلق</option>
                    </select>
                    <button
                      onClick={() => deleteMsg(msg.id)}
                      className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
