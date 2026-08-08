'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'

interface Service {
  id: string
  title: string
  icon: string
}

export default function ServiceDetailsTab({ user }: { user: { username: string; role: string } }) {
  const [services, setServices] = useState<Service[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [detail, setDetail] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const emptyDetail = {
    heroTitle: '',
    heroSubtitle: '',
    overview: '',
    features: [],
    process: [],
    portfolio: [],
    faqs: [],
    ctaText: '',
    bgColor: '',
    textColor: '',
  }

  useEffect(() => {
    fetch('/api/admin/service-details')
      .then(r => r.json())
      .then(d => {
        setServices(d.services || [])
        if (d.services?.length > 0) {
          setSelectedId(d.services[0].id)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selectedId) return
    fetch(`/api/admin/service-details?serviceId=${selectedId}`)
      .then(r => r.json())
      .then(d => {
        const det = d.detail
        if (det) {
          setDetail({
            ...emptyDetail,
            ...det,
            features: det.features ? (typeof det.features === 'string' ? JSON.parse(det.features) : det.features) : [],
            process: det.process ? (typeof det.process === 'string' ? JSON.parse(det.process) : det.process) : [],
            portfolio: det.portfolio ? (typeof det.portfolio === 'string' ? JSON.parse(det.portfolio) : det.portfolio) : [],
            faqs: det.faqs ? (typeof det.faqs === 'string' ? JSON.parse(det.faqs) : det.faqs) : [],
          })
        } else {
          setDetail({ ...emptyDetail })
        }
      })
  }, [selectedId])

  const save = async () => {
    if (!selectedId) return
    setSaving(true)
    await fetch('/api/admin/service-details', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId: selectedId, ...detail }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  // Feature helpers
  const addFeature = () => setDetail({ ...detail, features: [...detail.features, { title: '', description: '', icon: 'Check' }] })
  const updateFeature = (i: number, field: string, value: string) => {
    const features = [...detail.features]
    features[i] = { ...features[i], [field]: value }
    setDetail({ ...detail, features })
  }
  const removeFeature = (i: number) => setDetail({ ...detail, features: detail.features.filter((_: any, idx: number) => idx !== i) })

  // Process helpers
  const addProcess = () => setDetail({ ...detail, process: [...detail.process, { title: '', description: '', duration: '' }] })
  const updateProcess = (i: number, field: string, value: string) => {
    const process = [...detail.process]
    process[i] = { ...process[i], [field]: value }
    setDetail({ ...detail, process })
  }
  const removeProcess = (i: number) => setDetail({ ...detail, process: detail.process.filter((_: any, idx: number) => idx !== i) })

  // FAQ helpers
  const addFaq = () => setDetail({ ...detail, faqs: [...detail.faqs, { question: '', answer: '' }] })
  const updateFaq = (i: number, field: string, value: string) => {
    const faqs = [...detail.faqs]
    faqs[i] = { ...faqs[i], [field]: value }
    setDetail({ ...detail, faqs })
  }
  const removeFaq = (i: number) => setDetail({ ...detail, faqs: detail.faqs.filter((_: any, idx: number) => idx !== i) })

  // Portfolio helpers
  const addPortfolio = () => setDetail({ ...detail, portfolio: [...detail.portfolio, { url: '', type: 'image', caption: '' }] })
  const updatePortfolio = (i: number, field: string, value: string) => {
    const portfolio = [...detail.portfolio]
    portfolio[i] = { ...portfolio[i], [field]: value }
    setDetail({ ...detail, portfolio })
  }
  const removePortfolio = (i: number) => setDetail({ ...detail, portfolio: detail.portfolio.filter((_: any, idx: number) => idx !== i) })

  const uploadPortfolioFile = async (i: number, file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.success) {
      updatePortfolio(i, 'url', data.url)
      updatePortfolio(i, 'type', data.type)
    }
  }

  if (loading) return <div className="text-center py-8 text-slate-500">جاري التحميل...</div>

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold mb-4">صفحات الخدمات التفصيلية</h2>
      <p className="text-sm text-slate-500 mb-4">كل خدمة لها صفحة تفصيلية خاصة. اختر خدمة وعدّل محتوى صفحتها.</p>

      {/* Service selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {services.map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedId(s.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              selectedId === s.id ? 'gradient-bg text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>

      {!detail ? (
        <div className="text-center py-8">جاري التحميل...</div>
      ) : (
        <div className="space-y-4">
          {/* Hero Section */}
          <Card title="القسم الرئيسي (Hero)">
            <Field label="العنوان الكبير" value={detail.heroTitle} onChange={(v) => setDetail({ ...detail, heroTitle: v })} placeholder="مثال: صناعة محتوى يحرك الجماهير" />
            <Field label="العنوان الفرعي" value={detail.heroSubtitle} onChange={(v) => setDetail({ ...detail, heroSubtitle: v })} placeholder="وصف قصير يظهر تحت العنوان" textarea />
          </Card>

          {/* Overview */}
          <Card title="نظرة عامة">
            <Field label="النص الكامل" value={detail.overview} onChange={(v) => setDetail({ ...detail, overview: v })} placeholder="وصف مفصل عن الخدمة..." textarea rows={5} />
          </Card>

          {/* Features */}
          <Card title={`المميزات (${detail.features.length})`}>
            <div className="space-y-3">
              {detail.features.map((f: any, i: number) => (
                <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                  <div className="flex gap-2">
                    <input value={f.title} onChange={(e) => updateFeature(i, 'title', e.target.value)} placeholder="عنوان الميزة" className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
                    <input value={f.icon} onChange={(e) => updateFeature(i, 'icon', e.target.value)} placeholder="أيقونة (Lucide)" className="w-32 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
                    <button onClick={() => removeFeature(i)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input value={f.description} onChange={(e) => updateFeature(i, 'description', e.target.value)} placeholder="وصف الميزة" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
                </div>
              ))}
              <button onClick={addFeature} className="btn-blue px-3 py-1.5 rounded-lg text-sm flex items-center gap-1">
                <Plus className="w-4 h-4" /> إضافة ميزة
              </button>
            </div>
          </Card>

          {/* Process */}
          <Card title={`آلية العمل (${detail.process.length})`}>
            <div className="space-y-3">
              {detail.process.map((p: any, i: number) => (
                <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                  <div className="flex gap-2">
                    <input value={p.title} onChange={(e) => updateProcess(i, 'title', e.target.value)} placeholder="عنوان الخطوة" className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
                    <input value={p.duration} onChange={(e) => updateProcess(i, 'duration', e.target.value)} placeholder="المدة" className="w-32 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
                    <button onClick={() => removeProcess(i)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input value={p.description} onChange={(e) => updateProcess(i, 'description', e.target.value)} placeholder="وصف الخطوة" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
                </div>
              ))}
              <button onClick={addProcess} className="btn-blue px-3 py-1.5 rounded-lg text-sm flex items-center gap-1">
                <Plus className="w-4 h-4" /> إضافة خطوة
              </button>
            </div>
          </Card>

          {/* Portfolio */}
          <Card title={`أعمالنا (${detail.portfolio.length})`}>
            <div className="space-y-3">
              {detail.portfolio.map((p: any, i: number) => (
                <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                  <div className="flex gap-2 items-center">
                    <input type="file" accept="image/*,video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadPortfolioFile(i, f) }} className="flex-1 text-sm" />
                    {p.url && (
                      p.type === 'video' ? (
                        <video src={p.url} className="w-16 h-16 rounded-lg object-cover" />
                      ) : (
                        <img src={p.url} alt="معاينة" className="w-16 h-16 rounded-lg object-cover" />
                      )
                    )}
                    <button onClick={() => removePortfolio(i)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {p.url && <input value={p.caption} onChange={(e) => updatePortfolio(i, 'caption', e.target.value)} placeholder="وصف (اختياري)" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />}
                </div>
              ))}
              <button onClick={addPortfolio} className="btn-blue px-3 py-1.5 rounded-lg text-sm flex items-center gap-1">
                <Plus className="w-4 h-4" /> إضافة عمل
              </button>
            </div>
          </Card>

          {/* FAQs */}
          <Card title={`الأسئلة الشائعة (${detail.faqs.length})`}>
            <div className="space-y-3">
              {detail.faqs.map((f: any, i: number) => (
                <div key={i} className="bg-slate-50 rounded-lg p-3 space-y-2">
                  <div className="flex gap-2">
                    <input value={f.question} onChange={(e) => updateFaq(i, 'question', e.target.value)} placeholder="السؤال" className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
                    <button onClick={() => removeFaq(i)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center flex-shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea value={f.answer} onChange={(e) => updateFaq(i, 'answer', e.target.value)} placeholder="الإجابة" className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm resize-none" rows={2} />
                </div>
              ))}
              <button onClick={addFaq} className="btn-blue px-3 py-1.5 rounded-lg text-sm flex items-center gap-1">
                <Plus className="w-4 h-4" /> إضافة سؤال
              </button>
            </div>
          </Card>

          {/* CTA + Colors */}
          <Card title="الدعوة للعمل والألوان">
            <Field label="نص الدعوة للعمل" value={detail.ctaText} onChange={(v) => setDetail({ ...detail, ctaText: v })} placeholder="مثال: ابدأ مشروعك الآن" />
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="block text-xs font-medium mb-1">لون الخلفية</label>
                <input type="color" value={detail.bgColor || '#f0f7ff'} onChange={(e) => setDetail({ ...detail, bgColor: e.target.value })} className="w-full h-9 rounded-lg border border-slate-200" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">لون النص</label>
                <input type="color" value={detail.textColor || '#0a1929'} onChange={(e) => setDetail({ ...detail, textColor: e.target.value })} className="w-full h-9 rounded-lg border border-slate-200" />
              </div>
            </div>
          </Card>

          {/* Save button */}
          <button onClick={save} disabled={saving} className="btn-blue w-full py-3 rounded-lg flex items-center justify-center gap-2 font-bold">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ التفاصيل'}
          </button>
        </div>
      )}
    </div>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200">
      <h3 className="font-bold mb-3 text-sm">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, textarea, rows = 3 }: { label: string; value: string | null | undefined; onChange: (v: string) => void; placeholder?: string; textarea?: boolean; rows?: number }) {
  const safeValue = value || ''
  return (
    <div>
      <label className="block text-xs font-medium mb-1">{label}</label>
      {textarea ? (
        <textarea value={safeValue} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm resize-none" />
      ) : (
        <input value={safeValue} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
      )}
    </div>
  )
}
