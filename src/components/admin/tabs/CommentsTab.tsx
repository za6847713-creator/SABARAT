'use client'

import { useState, useEffect } from 'react'
import { Check, X, Trash2, Clock, CheckCircle, XCircle, MessageCircle, AlertCircle } from 'lucide-react'

export default function CommentsTab({ user }: { user: { username: string; role: string } }) {
  const [comments, setComments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const load = () => {
    fetch('/api/admin/comments')
      .then(r => r.json())
      .then(d => setComments(d.comments || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const updateStatus = async (id: string, action: string) => {
    const res = await fetch('/api/admin/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    })
    const data = await res.json()
    if (data.success) {
      load()
    } else {
      alert(data.error || 'فشل')
    }
  }

  const filtered = filter === 'all' ? comments : comments.filter(c => c.status === filter)

  const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
    pending: { label: 'بانتظار', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    pre_approved: { label: 'موافقة مبدئية', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
    approved: { label: 'منشور', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    rejected: { label: 'مرفوض', color: 'bg-red-100 text-red-700', icon: XCircle },
  }

  const isSuper = user.role === 'super'

  return (
    <div>
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h2 className="text-xl md:text-2xl font-bold">التعليقات ({comments.length})</h2>
        <div className="flex gap-1 flex-wrap">
          {['all', 'pending', 'pre_approved', 'approved', 'rejected'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2 md:px-3 py-1 rounded-lg text-xs md:text-sm font-medium ${
                filter === f ? 'gradient-bg text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {f === 'all' ? 'الكل' : statusConfig[f]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Info banner */}
      <div className={`rounded-xl p-3 mb-3 text-xs md:text-sm ${
        isSuper ? 'bg-yellow-50 border border-yellow-200 text-yellow-800' : 'bg-blue-50 border border-blue-200 text-blue-800'
      }`}>
        {isSuper ? (
          <span>👑 <strong>السلطة العليا</strong>: يمكنك الموافقة المبدئية + النشر النهائي. لا أحد غيرك يستطيع نشر التعليقات.</span>
        ) : (
          <span>👤 <strong>مدير عادي</strong>: يمكنك الموافقة المبدئية فقط. النشر النهائي يتطلب موافقة السلطة العليا.</span>
        )}
      </div>

      {loading ? (
        <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-slate-200">
          <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>لا توجد تعليقات</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(c => {
            const StatusIcon = statusConfig[c.status]?.icon || Clock
            return (
              <div key={c.id} className="bg-white rounded-xl p-3 md:p-4 border border-slate-200">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-bold text-sm md:text-base">{c.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs flex items-center gap-1 ${statusConfig[c.status]?.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConfig[c.status]?.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(c.createdAt).toLocaleString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{c.message}</p>
                    {(c.preApprovedBy || c.approvedBy) && (
                      <p className="text-xs text-slate-400 mt-1">
                        {c.preApprovedBy && `موافقة مبدئية: ${c.preApprovedBy}`}
                        {c.preApprovedBy && c.approvedBy && ' • '}
                        {c.approvedBy && `نشر بواسطة: ${c.approvedBy}`}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    {/* Pending → can pre-approve (regular admin) or approve (super) */}
                    {c.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(c.id, isSuper ? 'approve' : 'pre_approve')}
                        className="w-8 h-8 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center"
                        title={isSuper ? 'نشر' : 'موافقة مبدئية'}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    {/* Pre-approved → only super can publish */}
                    {c.status === 'pre_approved' && isSuper && (
                      <button
                        onClick={() => updateStatus(c.id, 'approve')}
                        className="w-8 h-8 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center"
                        title="نشر نهائي"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    {c.status !== 'rejected' && (
                      <button
                        onClick={() => updateStatus(c.id, 'reject')}
                        className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 flex items-center justify-center"
                        title="رفض"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => updateStatus(c.id, 'delete')}
                      className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                      title="حذف"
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
