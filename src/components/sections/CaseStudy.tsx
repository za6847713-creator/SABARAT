'use client'

import { motion } from 'framer-motion'
import { useInView } from '@/hooks/use-count-up'
import { Target, Lightbulb, TrendingUp, Heart, Eye } from 'lucide-react'

const steps = [
  {
    icon: Target,
    title: 'التحدي',
    description: 'عميل أطلق منتجاً جديداً في سوق تنافسي، وكان يواجه صعوبة في الوصول لجمهوره المستهدف رغم جودة المنتج. الانتظار كان يعني خسارة فرص السوق الأولية.',
    color: 'from-red-500 to-orange-500',
    metric: '0 مشاهدة',
    metricLabel: 'في البداية',
  },
  {
    icon: Lightbulb,
    title: 'الحل',
    description: 'صممنا استراتيجية محتوى متعددة القنوات: فيديو إعلاني رئيسي + 15 ريلز قصير + حملة مؤثرين متخصصين + إعلانات ممولة مستهدفة بدقة. حملة منسقة عبر 4 منصات.',
    color: 'from-blue-500 to-cyan-500',
    metric: '4 منصات',
    metricLabel: 'حملة متكاملة',
  },
  {
    icon: TrendingUp,
    title: 'النتيجة',
    description: 'خلال 7 أيام فقط، حقق الفيديو الرئيسي 1.5 مليون مشاهدة، ووصل المحتوى لأكثر من 3 مليون شخص، وارتفع معدل التفاعل بنسبة 450% مقارنة بحملاتهم السابقة.',
    color: 'from-green-500 to-emerald-500',
    metric: '1.5M مشاهدة',
    metricLabel: 'في 7 أيام',
  },
  {
    icon: Heart,
    title: 'الأثر',
    description: 'بعد شهر من الحملة، تضاعفت مبيعات العميل 3 مرات، وارتفع عدد متابعيه بنسبة 280%، وأصبح علامة معروفة في مجاله. لا يزال يتعامل معنا حتى اليوم.',
    color: 'from-purple-500 to-pink-500',
    metric: '300% نمو',
    metricLabel: 'في المبيعات',
  },
]

export default function CaseStudy() {
  const { ref, inView } = useInView<HTMLDivElement>(0.15)

  return (
    <section id="case-study" ref={ref} className="py-24 bg-gradient-to-b from-blue-50 to-white relative overflow-hidden">
      <div className="container mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4 border border-blue-200">
            دراسة حالة
          </span>
          <h2 className="text-4xl md:text-5xl font-black mb-4">
            <span className="gradient-text">قصة حملة "مليون مشاهدة"</span>
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            كيف حققنا نمواً استثنائياً لعميلنا في 7 أيام فقط
          </p>
        </motion.div>

        <div className="relative max-w-5xl mx-auto">
          {/* Timeline line */}
          <div className="absolute right-8 md:right-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-200 via-blue-400 to-blue-200 md:translate-x-1/2" />

          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? 50 : -50 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.3 }}
              className={`relative flex items-center mb-16 ${
                index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
              }`}
            >
              {/* Number marker */}
              <div className="absolute right-8 md:right-1/2 md:translate-x-1/2 z-10">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg shadow-blue-500/30 border-4 border-white`}>
                  <step.icon className="w-7 h-7 text-white" />
                </div>
              </div>

              {/* Content card */}
              <div className={`pr-24 md:pr-0 md:w-1/2 ${index % 2 === 0 ? 'md:pl-12' : 'md:pr-12'}`}>
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 card-hover">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-slate-900">{step.title}</h3>
                    <span className="text-3xl font-black text-blue-100">0{index + 1}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed mb-4">{step.description}</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${step.color} flex items-center justify-center`}>
                      <Eye className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-xl font-black text-slate-900">{step.metric}</div>
                      <div className="text-xs text-slate-500">{step.metricLabel}</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
