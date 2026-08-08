'use client'

import { useState, useEffect } from 'react'
import { MessageSquare, Mail, TrendingUp, Users, Clock, ChevronLeft } from 'lucide-react'

export default function StatsTab({ user }: { user: { username: string; role: string } }) {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(d => setData(d))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-8 text-slate-500">جاري التحميل...</div>
  if (!data) return <div className="text-center py-8 text-red-500">فشل التحميل</div>

  const cards = [
    { label: 'إجمالي الرسائل', value: data.totalMessages, icon: MessageSquare, color: 'from-blue-500 to-cyan-500' },
    { label: 'رسائل جديدة', value: data.newMessages, icon: Mail, color: 'from-red-500 to-orange-500' },
    { label: 'قيد المتابعة', value: data.followUpMessages, icon: Clock, color: 'from-yellow-500 to-amber-500' },
    { label: 'مغلقة', value: data.closedMessages, icon: MessageSquare, color: 'from-green-500 to-emerald-500' },
    { label: 'عملاء محتملون', value: data.totalLeads, icon: Users, color: 'from-purple-500 to-pink-500' },
    { label: 'الخدمة الأكثر طلباً', value: data.topService?.name || 'لا يوجد', icon: TrendingUp, color: 'from-indigo-500 to-blue-500' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">نظرة عامة</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-slate-600 text-sm">{card.label}</span>
            </div>
            <div className="text-2xl font-black text-slate-900">{card.value}</div>
          </div>
        ))}
      </div>

      {/* Recent messages */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200">
          <h3 className="font-bold text-slate-900">آخر الرسائل</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {data.recentMessages?.length === 0 ? (
            <div className="p-8 text-center text-slate-500">لا توجد رسائل بعد</div>
          ) : (
            data.recentMessages?.map((msg: any) => (
              <div key={msg.id} className="p-4 hover:bg-slate-50">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-slate-900">{msg.name}</span>
                  <span className="text-xs text-slate-500">
                    {new Date(msg.createdAt).toLocaleString('en-GB', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-sm text-slate-600 line-clamp-1">{msg.message}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs">
                  {msg.service}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {user.role === 'super' && (
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="text-yellow-800 text-sm">
            👑 أنت تفتح بحساب <strong>السلطة الأعلى</strong>. لديك صلاحيات كاملة على النظام بما في ذلك تغيير كلمة المرور وإدارة جميع البيانات.
          </p>
        </div>
      )}
    </div>
  )
}
