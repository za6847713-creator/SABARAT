'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LayoutDashboard, MessageSquare, Briefcase, FileText, Star, Settings, Key } from 'lucide-react'
import StatsTab from './tabs/StatsTab'
import MessagesTab from './tabs/MessagesTab'
import ServicesTab from './tabs/ServicesTab'
import BlogTab from './tabs/BlogTab'
import TestimonialsTab from './tabs/TestimonialsTab'
import SettingsTab from './tabs/SettingsTab'
import PasswordTab from './tabs/PasswordTab'

interface AdminDashboardProps {
  user: { username: string; role: string }
}

const tabs = [
  { id: 'stats', label: 'الإحصائيات', icon: LayoutDashboard },
  { id: 'messages', label: 'الرسائل', icon: MessageSquare },
  { id: 'services', label: 'الخدمات', icon: Briefcase },
  { id: 'blog', label: 'المدونة', icon: FileText },
  { id: 'testimonials', label: 'الشهادات', icon: Star },
  { id: 'settings', label: 'الإعدادات', icon: Settings },
  { id: 'password', label: 'كلمة المرور', icon: Key },
]

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('stats')

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-16 md:w-56 bg-slate-50 border-l border-slate-200 overflow-y-auto flex-shrink-0">
        <nav className="p-2 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'gradient-bg text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <tab.icon className="w-5 h-5 flex-shrink-0" />
              <span className="hidden md:inline">{tab.label}</span>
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
          className="p-4 md:p-6"
        >
          {activeTab === 'stats' && <StatsTab user={user} />}
          {activeTab === 'messages' && <MessagesTab user={user} />}
          {activeTab === 'services' && <ServicesTab user={user} />}
          {activeTab === 'blog' && <BlogTab user={user} />}
          {activeTab === 'testimonials' && <TestimonialsTab user={user} />}
          {activeTab === 'settings' && <SettingsTab user={user} />}
          {activeTab === 'password' && <PasswordTab user={user} />}
        </motion.div>
      </div>
    </div>
  )
}
