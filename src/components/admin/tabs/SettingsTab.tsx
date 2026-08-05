'use client'

import { useState, useEffect } from 'react'
import { Save, Loader2, Eye, EyeOff, Settings as SettingsIcon } from 'lucide-react'

export default function SettingsTab({ user }: { user: { username: string; role: string } }) {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [stats, setStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [section, setSection] = useState('sections')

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
    { id: 'sections', label: 'إظهار/إخفاء' },
    { id: 'page', label: 'وضع الصفحة' },
    { id: 'gallery', label: 'المعارض' },
    { id: 'comments', label: 'التعليقات' },
    { id: 'login', label: 'شاشة الدخول' },
    { id: 'codes', label: 'رموز الدخول', superOnly: true },
    { id: 'brand', label: 'الشعار' },
    { id: 'hero', label: 'Hero' },
    { id: 'stats', label: 'الإحصائيات' },
    { id: 'services', label: 'الخدمات' },
    { id: 'case_study', label: 'دراسة الحالة' },
    { id: 'testimonials', label: 'الشهادات' },
    { id: 'contact', label: 'التواصل' },
    { id: 'footer', label: 'الفوتر' },
    { id: 'chatbot', label: 'البوت' },
    { id: 'contact_info', label: 'معلومات' },
    { id: 'social', label: 'سوشيال' },
  ].filter(s => !s.superOnly || user.role === 'super')

  const sectionVisibility = [
    { key: 'show_hero', label: 'القسم الرئيسي (Hero)' },
    { key: 'show_stats', label: 'الإحصائيات' },
    { key: 'show_services', label: 'الخدمات' },
    { key: 'show_case_study', label: 'دراسة الحالة' },
    { key: 'show_gallery', label: 'معرض الصور' },
    { key: 'show_videos', label: 'معرض الفيديوهات' },
    { key: 'show_testimonials', label: 'الشهادات' },
    { key: 'show_contact', label: 'التواصل' },
    { key: 'show_comments', label: 'التعليقات' },
    { key: 'show_chatbot', label: 'المساعد الذكي' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl md:text-2xl font-bold">الإعدادات</h2>
        <button onClick={save} disabled={saving} className="btn-blue px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-sm">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'جاري الحفظ...' : saved ? 'تم ✓' : 'حفظ'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`px-2 md:px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              section === s.id ? 'gradient-bg text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl p-4 border border-slate-200">
        {section === 'sections' && (
          <div>
            <h3 className="font-bold mb-3 text-sm md:text-base">إظهار / إخفاء الأقسام</h3>
            <div className="space-y-2">
              {sectionVisibility.map(s => (
                <div key={s.key} className="flex items-center justify-between p-2 rounded-lg border border-slate-100">
                  <span className="text-sm">{s.label}</span>
                  <button
                    onClick={() => toggleSection(s.key)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${
                      settings[s.key] === '1' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {settings[s.key] === '1' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    {settings[s.key] === '1' ? 'ظاهر' : 'مخفي'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'page' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">وضع عرض الصفحة</h3>
            <div>
              <label className="block text-sm font-medium mb-2">طريقة عرض الموقع</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => update('page_mode', 'snap')}
                  className={`p-3 rounded-lg border-2 text-right transition-all ${
                    (settings.page_mode || 'snap') === 'snap' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'
                  }`}
                >
                  <div className="font-bold text-sm">صفحات متنقلة (قصيرة)</div>
                  <div className="text-xs text-slate-500 mt-1">انتقال سلس بين الأقسام - موصى به</div>
                </button>
                <button
                  onClick={() => update('page_mode', 'scroll')}
                  className={`p-3 rounded-lg border-2 text-right transition-all ${
                    settings.page_mode === 'scroll' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'
                  }`}
                >
                  <div className="font-bold text-sm">صفحة طويلة</div>
                  <div className="text-xs text-slate-500 mt-1">تمرير عادي لأسفل</div>
                </button>
              </div>
            </div>
          </div>
        )}

        {section === 'comments' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">قسم التعليقات</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
              <p className="text-blue-800 text-xs">
                🔒 <strong>ميزة الخصوصية:</strong> كل زائر يرى تعليقاته فقط. لا يرى تعليقات الآخرين.
                أنت (الإدارة) ترى كل التعليقات في تبويب "التعليقات" وتوافق عليها.
              </p>
            </div>
            <Field label="الشارة" value={settings.comments_badge || ''} onChange={(v) => update('comments_badge', v)} />
            <Field label="العنوان" value={settings.comments_title || ''} onChange={(v) => update('comments_title', v)} />
            <Field label="الوصف" value={settings.comments_subtitle || ''} onChange={(v) => update('comments_subtitle', v)} />
          </div>
        )}

        {section === 'gallery' && (
          <div className="space-y-4">
            <h3 className="font-bold mb-3">المعارض</h3>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <h4 className="font-medium text-blue-900 mb-3">📸 معرض الصور</h4>
              <div className="space-y-2">
                <Field label="الشارة" value={settings.gallery_badge || ''} onChange={(v) => update('gallery_badge', v)} />
                <Field label="العنوان" value={settings.gallery_title || ''} onChange={(v) => update('gallery_title', v)} />
                <Field label="الوصف" value={settings.gallery_subtitle || ''} onChange={(v) => update('gallery_subtitle', v)} />
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <h4 className="font-medium text-purple-900 mb-3">🎬 معرض الفيديوهات</h4>
              <div className="space-y-2">
                <Field label="الشارة" value={settings.videos_badge || ''} onChange={(v) => update('videos_badge', v)} />
                <Field label="العنوان" value={settings.videos_title || ''} onChange={(v) => update('videos_title', v)} />
                <Field label="الوصف" value={settings.videos_subtitle || ''} onChange={(v) => update('videos_subtitle', v)} />
              </div>
            </div>
          </div>
        )}

        {section === 'codes' && (
          <div className="space-y-4">
            <h3 className="font-bold mb-3">رموز الدخول</h3>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
              <p className="text-yellow-800 text-xs md:text-sm">
                👑 <strong>خاص بالسلطة العليا فقط</strong> — يمكنك تغيير رمز المدير العادي من هنا. لا أحد غيرك يستطيع ذلك.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">رمز المدير العادي</label>
              <input
                type="text"
                value={settings.regular_admin_code || 'spert2026'}
                onChange={(e) => update('regular_admin_code', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 font-mono"
                dir="ltr"
              />
              <p className="text-xs text-slate-500 mt-1">
                هذا الرمز يستخدم للمدير العادي (موافقة مبدئية على التعليقات فقط).
                عند تغييره، سيُحدّث تلقائياً في قاعدة البيانات عند الحفظ.
              </p>
            </div>

            <div className="bg-slate-50 rounded-lg p-3">
              <p className="text-xs text-slate-600">
                💡 <strong>معلومة</strong>: رمز السلطة العليا لا يمكن تغييره من هنا.
                يتم تغييره من تبويب "كلمة المرور" داخل لوحة التحكم.
              </p>
            </div>

            <button onClick={async () => {
              const newCode = settings.regular_admin_code || 'spert2026'
              // Update the admin user's password in DB
              const res = await fetch('/api/admin/update-regular-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: newCode }),
              })
              const data = await res.json()
              if (data.success) alert('تم تحديث رمز المدير العادي بنجاح ✓')
              else alert(data.error || 'فشل')
            }} className="btn-blue px-4 py-2 rounded-lg font-medium text-sm">
              تطبيق رمز المدير العادي
            </button>
          </div>
        )}

        {section === 'login' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">شاشة الدخول للوحة التحكم</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
              <p className="text-blue-800 text-xs">
                💡 هذه الإعدادات تتحكم في شكل شاشة الدخول (التي تظهر عند الضغط 3 مرات على الزر المخفي).
                الشعار ولونه يتم استخدامها من تبويب "الشعار" — لا تحتاج لتغييرها هنا.
              </p>
            </div>
            <Field label="عنوان شاشة الدخول" value={settings.login_title || ''} onChange={(v) => update('login_title', v)} placeholder="منطقة محمية" />
            <Field label="الوصف تحت العنوان" value={settings.login_subtitle || ''} onChange={(v) => update('login_subtitle', v)} placeholder="أدخل الرمز للمتابعة" />
          </div>
        )}

        {section === 'brand' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">الشعار والعلامة</h3>
            <Field label="نص الشعار" value={settings.logo_text || ''} onChange={(v) => update('logo_text', v)} />
            <Field label="عنوان الموقع" value={settings.site_title || ''} onChange={(v) => update('site_title', v)} />
          </div>
        )}

        {section === 'hero' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">القسم الرئيسي</h3>
            <Field label="الشارة" value={settings.hero_badge || ''} onChange={(v) => update('hero_badge', v)} />
            <Field label="العنوان" value={settings.hero_title || ''} onChange={(v) => update('hero_title', v)} />
            <Field label="الوصف" value={settings.hero_subtitle || ''} onChange={(v) => update('hero_subtitle', v)} textarea />
            <Field label="زر رئيسي" value={settings.hero_cta_primary || ''} onChange={(v) => update('hero_cta_primary', v)} />
            <Field label="زر ثانوي" value={settings.hero_cta_secondary || ''} onChange={(v) => update('hero_cta_secondary', v)} />
          </div>
        )}

        {section === 'stats' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">الإحصائيات</h3>
            <Field label="الشارة" value={settings.stats_badge || ''} onChange={(v) => update('stats_badge', v)} />
            <Field label="العنوان" value={settings.stats_title || ''} onChange={(v) => update('stats_title', v)} />
            <Field label="الوصف" value={settings.stats_subtitle || ''} onChange={(v) => update('stats_subtitle', v)} />
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t">
              {stats.map((stat, i) => (
                <div key={stat.id}>
                  <label className="block text-xs font-medium mb-1">{stat.label}</label>
                  <input
                    type="number"
                    value={stat.value}
                    onChange={(e) => {
                      const ns = [...stats]
                      ns[i] = { ...stat, value: parseInt(e.target.value) || 0 }
                      setStats(ns)
                    }}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'services' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">الخدمات</h3>
            <Field label="الشارة" value={settings.services_badge || ''} onChange={(v) => update('services_badge', v)} />
            <Field label="العنوان" value={settings.services_title || ''} onChange={(v) => update('services_title', v)} />
            <Field label="الوصف" value={settings.services_subtitle || ''} onChange={(v) => update('services_subtitle', v)} />
            <Field label="نص الزر" value={settings.services_cta || ''} onChange={(v) => update('services_cta', v)} />
          </div>
        )}

        {section === 'case_study' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">دراسة الحالة</h3>
            <Field label="الشارة" value={settings.case_study_badge || ''} onChange={(v) => update('case_study_badge', v)} />
            <Field label="العنوان" value={settings.case_study_title || ''} onChange={(v) => update('case_study_title', v)} />
            <Field label="الوصف" value={settings.case_study_subtitle || ''} onChange={(v) => update('case_study_subtitle', v)} />
            {[1,2,3,4].map(n => (
              <div key={n} className="mt-3 pt-3 border-t">
                <h4 className="font-medium mb-2 text-sm">الخطوة {n}</h4>
                <Field label="العنوان" value={settings[`case_study_step${n}_title`] || ''} onChange={(v) => update(`case_study_step${n}_title`, v)} />
                <Field label="الوصف" value={settings[`case_study_step${n}_desc`] || ''} onChange={(v) => update(`case_study_step${n}_desc`, v)} textarea />
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <Field label="المقياس" value={settings[`case_study_step${n}_metric`] || ''} onChange={(v) => update(`case_study_step${n}_metric`, v)} />
                  <Field label="وصف المقياس" value={settings[`case_study_step${n}_metric_label`] || ''} onChange={(v) => update(`case_study_step${n}_metric_label`, v)} />
                </div>
              </div>
            ))}
          </div>
        )}

        {section === 'testimonials' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">الشهادات</h3>
            <Field label="الشارة" value={settings.testimonials_badge || ''} onChange={(v) => update('testimonials_badge', v)} />
            <Field label="العنوان" value={settings.testimonials_title || ''} onChange={(v) => update('testimonials_title', v)} />
            <Field label="الوصف" value={settings.testimonials_subtitle || ''} onChange={(v) => update('testimonials_subtitle', v)} />
          </div>
        )}

        {section === 'contact' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">التواصل</h3>
            <Field label="الشارة" value={settings.contact_badge || ''} onChange={(v) => update('contact_badge', v)} />
            <Field label="العنوان" value={settings.contact_title || ''} onChange={(v) => update('contact_title', v)} />
            <Field label="الوصف" value={settings.contact_subtitle || ''} onChange={(v) => update('contact_subtitle', v)} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="حقل الاسم" value={settings.contact_label_name || ''} onChange={(v) => update('contact_label_name', v)} />
              <Field label="حقل الهاتف" value={settings.contact_label_phone || ''} onChange={(v) => update('contact_label_phone', v)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="حقل الخدمة" value={settings.contact_label_service || ''} onChange={(v) => update('contact_label_service', v)} />
              <Field label="حقل الرسالة" value={settings.contact_label_message || ''} onChange={(v) => update('contact_label_message', v)} />
            </div>
            <Field label="نص الزر" value={settings.contact_submit || ''} onChange={(v) => update('contact_submit', v)} />
            <Field label="عنوان النجاح" value={settings.contact_success_title || ''} onChange={(v) => update('contact_success_title', v)} />
          </div>
        )}

        {section === 'footer' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">الفوتر</h3>
            <Field label="نبذة" value={settings.footer_about || ''} onChange={(v) => update('footer_about', v)} textarea />
            <div className="grid grid-cols-2 gap-2">
              <Field label="روابط سريعة" value={settings.footer_quick_links || ''} onChange={(v) => update('footer_quick_links', v)} />
              <Field label="خدماتنا" value={settings.footer_services || ''} onChange={(v) => update('footer_services', v)} />
            </div>
            <Field label="معلومات التواصل" value={settings.footer_contact_info || ''} onChange={(v) => update('footer_contact_info', v)} />
            <Field label="حقوق النشر" value={settings.footer_copyright || ''} onChange={(v) => update('footer_copyright', v)} />
            <Field label="نص الصنع" value={settings.footer_made_with || ''} onChange={(v) => update('footer_made_with', v)} />
          </div>
        )}

        {section === 'chatbot' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">المساعد الذكي</h3>
            <Field label="العنوان" value={settings.chatbot_title || ''} onChange={(v) => update('chatbot_title', v)} />
            <Field label="الحالة" value={settings.chatbot_status || ''} onChange={(v) => update('chatbot_status', v)} />
            <Field label="رسالة الترحيب" value={settings.chatbot_welcome || ''} onChange={(v) => update('chatbot_welcome', v)} textarea />
          </div>
        )}

        {section === 'contact_info' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">معلومات التواصل</h3>
            <div className="grid grid-cols-2 gap-2">
              <Field label="واتساب" value={settings.whatsapp || ''} onChange={(v) => update('whatsapp', v)} ltr />
              <Field label="هاتف" value={settings.phone || ''} onChange={(v) => update('phone', v)} ltr />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="بريد" value={settings.email || ''} onChange={(v) => update('email', v)} ltr />
              <Field label="عنوان" value={settings.address || ''} onChange={(v) => update('address', v)} />
            </div>
          </div>
        )}

        {section === 'social' && (
          <div className="space-y-3">
            <h3 className="font-bold mb-3">السوشيال ميديا</h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
              <p className="text-blue-800 text-xs">
                💡 الرابط الفارغ أو "#" يعني أن الأيقونة لن تظهر في الموقع. ضع رابطاً صحيحاً لإظهارها.
              </p>
            </div>
            <Field label="إنستغرام (رابط كامل)" value={settings.instagram || ''} onChange={(v) => update('instagram', v)} ltr placeholder="https://instagram.com/sabaratye" />
            <Field label="تويتر / X (رابط كامل)" value={settings.twitter || ''} onChange={(v) => update('twitter', v)} ltr placeholder="https://twitter.com/sabaratye أو اتركه فارغاً" />
            <Field label="يوتيوب (رابط كامل)" value={settings.youtube || ''} onChange={(v) => update('youtube', v)} ltr placeholder="https://youtube.com/@sabaratye أو اتركه فارغاً" />
            <Field label="تيك توك (رابط كامل)" value={settings.tiktok || ''} onChange={(v) => update('tiktok', v)} ltr placeholder="https://tiktok.com/@sabaratye أو اتركه فارغاً" />
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, textarea, ltr, placeholder }: { label: string; value: string | null | undefined; onChange: (v: string) => void; textarea?: boolean; ltr?: boolean; placeholder?: string }) {
  const safeValue = value || ''
  return (
    <div>
      <label className="block text-xs font-medium mb-1">{label}</label>
      {textarea ? (
        <textarea value={safeValue} onChange={(e) => onChange(e.target.value)} rows={3} dir={ltr ? 'ltr' : 'rtl'} placeholder={placeholder} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 resize-none text-sm" />
      ) : (
        <input value={safeValue} onChange={(e) => onChange(e.target.value)} dir={ltr ? 'ltr' : 'rtl'} placeholder={placeholder} className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500 text-sm" />
      )}
    </div>
  )
}
