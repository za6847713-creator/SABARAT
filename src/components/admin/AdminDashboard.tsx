'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { LayoutDashboard, MessageSquare, Briefcase, FileText, Star, Settings, Key, MessageCircle, Plus, Bot, Palette, Images, Layers, Image } from 'lucide-react'
import StatsTab from './tabs/StatsTab'
import MessagesTab from './tabs/MessagesTab'
import ServicesTab from './tabs/ServicesTab'
import ServiceDetailsTab from './tabs/ServiceDetailsTab'
import BlogTab from './tabs/BlogTab'
import TestimonialsTab from './tabs/TestimonialsTab'
import SettingsTab from './tabs/SettingsTab'
import PasswordTab from './tabs/PasswordTab'
import CommentsTab from './tabs/CommentsTab'
import GalleryTab from './tabs/GalleryTab'
import LogoTab from './tabs/LogoTab'
import CustomSectionsTab from './tabs/CustomSectionsTab'
import AITab from './tabs/AITab'
import BackgroundsTab from './tabs/BackgroundsTab'

interface AdminDashboardProps {
  user: { username: string; role: string }
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('stats')

  // Tabs available based on role
  const allTabs = [
    { id: 'stats', label: 'الإحصائيات', icon: LayoutDashboard, short: 'إحصائيات', roles: ['super', 'user', 'commenter'] },
    { id: 'messages', label: 'الرسائل', icon: MessageSquare, short: 'رسائل', roles: ['super', 'user'] },
    { id: 'services', label: 'الخدمات', icon: Briefcase, short: 'خدمات', roles: ['super', 'user'] },
    { id: 'service-details', label: 'صفحات الخدمات', icon: Layers, short: 'صفحات', roles: ['super', 'user'] },
    { id: 'blog', label: 'المدونة', icon: FileText, short: 'مدونة', roles: ['super', 'user'] },
    { id: 'testimonials', label: 'الشهادات', icon: Star, short: 'شهادات', roles: ['super', 'user'] },
    { id: 'comments', label: 'التعليقات', icon: MessageCircle, short: 'تعليقات', roles: ['super', 'commenter'] },
    { id: 'gallery', label: 'معرض الصور والفيديو', icon: Images, short: 'معرض', roles: ['super', 'user'] },
    { id: 'logo', label: 'الشعار واللوقو', icon: Image, short: 'شعار', roles: ['super', 'user'] },
    { id: 'sections', label: 'أقسام مخصصة', icon: Plus, short: 'أقسام', roles: ['super', 'user'] },
    { id: 'backgrounds', label: 'الخلفيات', icon: Palette, short: 'خلفيات', roles: ['super', 'user'] },
    { id: 'ai', label: 'الذكاء الاصطناعي', icon: Bot, short: 'AI', roles: ['super', 'user'] },
    { id: 'settings', label: 'الإعدادات', icon: Settings, short: 'إعدادات', roles: ['super', 'user'] },
    { id: 'password', label: 'كلمة المرور', icon: Key, short: 'كلمة', roles: ['super', 'user', 'commenter'] },
  ]

  const tabs = allTabs.filter(t => t.roles.includes(user.role))

  return (
    <div className="flex-1 flex overflow-hidden flex-col md:flex-row">
      {/* Sidebar - horizontal on mobile, vertical on desktop */}
      <aside className="md:w-52 bg-slate-50 border-b md:border-b-0 md:border-l border-slate-200 overflow-x-auto md:overflow-y-auto flex-shrink-0 md:max-h-none">
        <nav className="p-2 flex md:flex-col gap-1 md:min-h-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'gradient-bg text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <tab.icon className="w-4 h-4 flex-shrink-0" />
              <span className="hidden sm:inline md:inline">{tab.short}</span>
              <span className="hidden lg:inline">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-slate-50">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="p-3 md:p-6"
        >
          {activeTab === 'stats' && <StatsTab user={user} />}
          {activeTab === 'messages' && <MessagesTab user={user} />}
          {activeTab === 'services' && <ServicesTab user={user} />}
          {activeTab === 'service-details' && <ServiceDetailsTab user={user} />}
          {activeTab === 'blog' && <BlogTab user={user} />}
          {activeTab === 'testimonials' && <TestimonialsTab user={user} />}
          {activeTab === 'comments' && <CommentsTab user={user} />}
          {activeTab === 'gallery' && <GalleryTab user={user} />}
          {activeTab === 'logo' && <LogoTab user={user} />}
          {activeTab === 'sections' && <CustomSectionsTab user={user} />}
          {activeTab === 'backgrounds' && <BackgroundsTab user={user} />}
          {activeTab === 'ai' && <AITab user={user} />}
          {activeTab === 'settings' && <SettingsTab user={user} />}
          {activeTab === 'password' && <PasswordTab user={user} />}
        </motion.div>
      </div>
    </div>
  )
}
