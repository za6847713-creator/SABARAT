'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Eye, EyeOff, Settings as SettingsIcon } from 'lucide-react'

export default function SettingsTab() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [stats, setStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [section, setSection] = useState('brand')

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(r => r.json())
      .then(d => {
        const obj: Record<string, string> = {}
        d.settings.forEach((s: any) => obj[s.key] = s.value)
        setSettings(obj)
        setStats(d.stats || [])
      })
      .finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings, stats }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const update = (key: string, value: string) => {
    setSettings({ ...settings, [key]: value })
  }

  const toggleSection = (key: string) => {
    const current = settings[key] === '1'
    update(key, current ? '0' : '1')
  }

  if (loading) return <div className="text-center py-8 text-slate-500">جاري التحميل...</div>

  const sections = [
    { id: 'sections', label: 'إظهار/إخفاء الأقسام', icon: Eye },
    { id: 'brand', label: 'الشعار والعلامة', icon: SettingsIcon },
    { id: 'hero', label: 'القسم الرئيسي', icon: SettingsIcon },
    { id: 'stats', label: 'الإحصائيات', icon: SettingsIcon },
    { id: 'services', label: 'الخدمات', icon: SettingsIcon },
    { id: 'case_study', label: 'دراسة الحالة', icon: SettingsIcon },
    { id: 'testimonials', label: 'الشهادات', icon: SettingsIcon },
    { id: 'contact', label: 'التواصل', icon: SettingsIcon },
    { id: 'footer', label: 'الفوتر', icon: SettingsIcon },
    { id: 'chatbot', label: 'المساعد الذكي', icon: SettingsIcon },
    { id: 'contact_info', label: 'معلومات التواصل', icon: SettingsIcon },
    { id: 'social', label: 'السوشيال ميديا', icon: SettingsIcon },
  ]

  const sectionVisibility = [
    { key: 'show_hero', label: 'القسم الرئيسي (Hero)' },
    { key: 'show_stats', label: 'قسم الإحصائيات' },
    { key: 'show_services', label: 'قسم الخدمات' },
    { key: 'show_case_study', label: 'قسم دراسة الحالة' },
    { key: 'show_testimonials', label: 'قسم الشهادات' },
    { key: 'show_contact', label: 'قسم التواصل' },
    { key: 'show_chatbot', label: 'المساعد الذكي (Chatbot)' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">الإعدادات</h2>
        <button onClick={save} disabled={saving} className="btn-blue px-4 py-2 rounded-lg flex items-center gap-2 font-medium">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ'}
        </button>
      </div>

      {/* Section tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              section === s.id ? 'gradient-bg text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl p-5 border border-slate-200">
        {/* === Section Visibility === */}
        {section === 'sections' && (
          <div>
            <h3 className="font-bold mb-4">إظهار / إخفاء أقسام الموقع</h3>
            <p className="text-sm text-slate-500 mb-4">يمكنك إخفاء أي قسم من الموقع دون حذفه</p>
            <div className="space-y-2">
              {sectionVisibility.map(s => (
                <div key={s.key} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50">
                  <span className="font-medium">{s.label}</span>
                  <button
                    onClick={() => toggleSection(s.key)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 ${
                      settings[s.key] === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {settings[s.key] === '1' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    {settings[s.key] === '1' ? 'ظاهر' : 'مخفي'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === Brand === */}
        {section === 'brand' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">الشعار والعلامة التجارية</h3>
            <Field label="نص الشعار" value={settings.logo_text || ''} onChange={(v) => update('logo_text', v)} />
            <Field label="عنوان الموقع (Meta Title)" value={settings.site_title || ''} onChange={(v) => update('site_title', v)} />
          </div>
        )}

        {/* === Hero === */}
        {section === 'hero' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">القسم الرئيسي (Hero)</h3>
            <Field label="الشارة (Badge)" value={settings.hero_badge || ''} onChange={(v) => update('hero_badge', v)} />
            <Field label="العنوان الرئيسي" value={settings.hero_title || ''} onChange={(v) => update('hero_title', v)} />
            <Field label="الوصف" value={settings.hero_subtitle || ''} onChange={(v) => update('hero_subtitle', v)} textarea />
            <Field label="زر رئيسي" value={settings.hero_cta_primary || ''} onChange={(v) => update('hero_cta_primary', v)} />
            <Field label="زر ثانوي" value={settings.hero_cta_secondary || ''} onChange={(v) => update('hero_cta_secondary', v)} />
          </div>
        )}

        {/* === Stats === */}
        {section === 'stats' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">قسم الإحصائيات</h3>
            <Field label="الشارة" value={settings.stats_badge || ''} onChange={(v) => update('stats_badge', v)} />
            <Field label="العنوان" value={settings.stats_title || ''} onChange={(v) => update('stats_title', v)} />
            <Field label="الوصف" value={settings.stats_subtitle || ''} onChange={(v) => update('stats_subtitle', v)} />
            <div className="mt-4 pt-4 border-t border-slate-100">
              <h4 className="font-medium mb-3">الأرقام الإحصائية</h4>
              <div className="grid grid-cols-2 gap-3">
                {stats.map((stat, i) => (
                  <div key={stat.id}>
                    <label className="block text-sm font-medium mb-1">{stat.label}</label>
                    <input
                      type="number"
                      value={stat.value}
                      onChange={(e) => {
                        const newStats = [...stats]
                        newStats[i] = { ...stat, value: parseInt(e.target.value) || 0 }
                        setStats(newStats)
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* === Services === */}
        {section === 'services' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">قسم الخدمات</h3>
            <Field label="الشارة" value={settings.services_badge || ''} onChange={(v) => update('services_badge', v)} />
            <Field label="العنوان" value={settings.services_title || ''} onChange={(v) => update('services_title', v)} />
            <Field label="الوصف" value={settings.services_subtitle || ''} onChange={(v) => update('services_subtitle', v)} />
            <Field label="نص زر الدعوة" value={settings.services_cta || ''} onChange={(v) => update('services_cta', v)} />
          </div>
        )}

        {/* === Case Study === */}
        {section === 'case_study' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">قسم دراسة الحالة</h3>
            <Field label="الشارة" value={settings.case_study_badge || ''} onChange={(v) => update('case_study_badge', v)} />
            <Field label="العنوان" value={settings.case_study_title || ''} onChange={(v) => update('case_study_title', v)} />
            <Field label="الوصف" value={settings.case_study_subtitle || ''} onChange={(v) => update('case_study_subtitle', v)} />

            {[1, 2, 3, 4].map(n => (
              <div key={n} className="mt-4 pt-4 border-t border-slate-100">
                <h4 className="font-medium mb-2">الخطوة {n}</h4>
                <Field label={`العنوان`} value={settings[`case_study_step${n}_title`] || ''} onChange={(v) => update(`case_study_step${n}_title`, v)} />
                <Field label={`الوصف`} value={settings[`case_study_step${n}_desc`] || ''} onChange={(v) => update(`case_study_step${n}_desc`, v)} textarea />
                <div className="grid grid-cols-2 gap-2">
                  <Field label={`المقياس`} value={settings[`case_study_step${n}_metric`] || ''} onChange={(v) => update(`case_study_step${n}_metric`, v)} />
                  <Field label={`وصف المقياس`} value={settings[`case_study_step${n}_metric_label`] || ''} onChange={(v) => update(`case_study_step${n}_metric_label`, v)} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* === Testimonials === */}
        {section === 'testimonials' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">قسم الشهادات</h3>
            <Field label="الشارة" value={settings.testimonials_badge || ''} onChange={(v) => update('testimonials_badge', v)} />
            <Field label="العنوان" value={settings.testimonials_title || ''} onChange={(v) => update('testimonials_title', v)} />
            <Field label="الوصف" value={settings.testimonials_subtitle || ''} onChange={(v) => update('testimonials_subtitle', v)} />
          </div>
        )}

        {/* === Contact === */}
        {section === 'contact' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">قسم التواصل</h3>
            <Field label="الشارة" value={settings.contact_badge || ''} onChange={(v) => update('contact_badge', v)} />
            <Field label="العنوان" value={settings.contact_title || ''} onChange={(v) => update('contact_title', v)} />
            <Field label="الوصف" value={settings.contact_subtitle || ''} onChange={(v) => update('contact_subtitle', v)} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="عنوان حقل الاسم" value={settings.contact_label_name || ''} onChange={(v) => update('contact_label_name', v)} />
              <Field label="عنوان حقل الهاتف" value={settings.contact_label_phone || ''} onChange={(v) => update('contact_label_phone', v)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="عنوان حقل الخدمة" value={settings.contact_label_service || ''} onChange={(v) => update('contact_label_service', v)} />
              <Field label="عنوان حقل الرسالة" value={settings.contact_label_message || ''} onChange={(v) => update('contact_label_message', v)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="نص زر الإرسال" value={settings.contact_submit || ''} onChange={(v) => update('contact_submit', v)} />
              <Field label="عنوان النجاح" value={settings.contact_success_title || ''} onChange={(v) => update('contact_success_title', v)} />
            </div>
            <Field label="وصف النجاح" value={settings.contact_success_desc || ''} onChange={(v) => update('contact_success_desc', v)} />
          </div>
        )}

        {/* === Footer === */}
        {section === 'footer' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">الفوتر</h3>
            <Field label="نبذة عن الشركة" value={settings.footer_about || ''} onChange={(v) => update('footer_about', v)} textarea />
            <div className="grid grid-cols-2 gap-2">
              <Field label="عنوان: روابط سريعة" value={settings.footer_quick_links || ''} onChange={(v) => update('footer_quick_links', v)} />
              <Field label="عنوان: خدماتنا" value={settings.footer_services || ''} onChange={(v) => update('footer_services', v)} />
            </div>
            <Field label="عنوان: معلومات التواصل" value={settings.footer_contact_info || ''} onChange={(v) => update('footer_contact_info', v)} />
            <Field label="نص حقوق النشر" value={settings.footer_copyright || ''} onChange={(v) => update('footer_copyright', v)} />
            <Field label="نص الصنع" value={settings.footer_made_with || ''} onChange={(v) => update('footer_made_with', v)} />
          </div>
        )}

        {/* === Chatbot === */}
        {section === 'chatbot' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">المساعد الذكي</h3>
            <Field label="عنوان البوت" value={settings.chatbot_title || ''} onChange={(v) => update('chatbot_title', v)} />
            <Field label="حالة الاتصال" value={settings.chatbot_status || ''} onChange={(v) => update('chatbot_status', v)} />
            <Field label="رسالة الترحيب" value={settings.chatbot_welcome || ''} onChange={(v) => update('chatbot_welcome', v)} textarea />
          </div>
        )}

        {/* === Contact Info === */}
        {section === 'contact_info' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">معلومات التواصل</h3>
            <div className="grid grid-cols-2 gap-2">
              <Field label="واتساب" value={settings.whatsapp || ''} onChange={(v) => update('whatsapp', v)} ltr />
              <Field label="الهاتف" value={settings.phone || ''} onChange={(v) => update('phone', v)} ltr />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="البريد الإلكتروني" value={settings.email || ''} onChange={(v) => update('email', v)} ltr />
              <Field label="العنوان" value={settings.address || ''} onChange={(v) => update('address', v)} />
            </div>
          </div>
        )}

        {/* === Social === */}
        {section === 'social' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-4">روابط السوشيال ميديا</h3>
            <Field label="إنستغرام" value={settings.instagram || ''} onChange={(v) => update('instagram', v)} ltr />
            <Field label="تويتر / X" value={settings.twitter || ''} onChange={(v) => update('twitter', v)} ltr />
            <Field label="يوتيوب" value={settings.youtube || ''} onChange={(v) => update('youtube', v)} ltr />
            <Field label="تيك توك" value={settings.tiktok || ''} onChange={(v) => update('tiktok', v)} ltr />
          </div>
        )}
      </div>

      <button onClick={save} disabled={saving} className="btn-blue w-full py-3 mt-4 rounded-lg flex items-center justify-center gap-2 font-bold">
        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
        {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ ✓' : 'حفظ الإعدادات'}
      </button>
    </div>
  )
}

function Field({ label, value, onChange, textarea, ltr }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; ltr?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          dir={ltr ? 'ltr' : 'rtl'}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-none"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          dir={ltr ? 'ltr' : 'rtl'}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
        />
      )}
    </div>
  )
}
