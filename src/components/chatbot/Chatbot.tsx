'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Bot, User as UserIcon, Sparkles } from 'lucide-react'

interface ChatMessage {
  role: 'bot' | 'user'
  content: string
  timestamp: number
}

const quickQuestions = [
  'ما هي خدماتكم؟',
  'كم الأسعار؟',
  'كيف أبدأ؟',
  'كم مدة التنفيذ؟',
]

interface ChatbotProps {
  settings?: Record<string, string>
}

export default function Chatbot({ settings = {} }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'bot', content: 'مرحباً بك في سبرت! 🌟 كيف أقدر أساعدك؟', timestamp: Date.now() },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [unread, setUnread] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Update welcome message when settings load
  useEffect(() => {
   // eslint-disable-next-line react-hooks/set-state-in-effect
    if (settings?.chatbot_welcome) {
      setMessages([{ role: 'bot', content: settings.chatbot_welcome, timestamp: Date.now() }])
    }
  }, [settings?.chatbot_welcome])

  useEffect(() => {
   // eslint-disable-next-line react-hooks/set-state-in-effect
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendQuickQuestion = (q: string) => {
    setInput(q)
    setTimeout(() => sendMessage(q), 100)
  }

  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim()
    if (!messageText || loading) return

    const userMsg: ChatMessage = { role: 'user', content: messageText, timestamp: Date.now() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText }),
      })
      const data = await res.json()
      if (data.success) {
        const botMsg: ChatMessage = { role: 'bot', content: data.response, timestamp: Date.now() }
        setMessages((prev) => [...prev, botMsg])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', content: 'عذراً، حدث خطأ. حاول مرة أخرى. 🙏', timestamp: Date.now() },
      ])
    } finally {
      setLoading(false)
    }
  }

  const title = settings?.chatbot_title || 'مساعد سبرت الذكي'
  const status = settings?.chatbot_status || 'متصل الآن'

  return (
    <>
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.5, type: 'spring' }}
        onClick={() => { setIsOpen(!isOpen); setUnread(false) }}
        className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full gradient-bg flex items-center justify-center shadow-2xl shadow-blue-500/40 hover:scale-110 transition-transform"
        aria-label="فتح المحادثة"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-7 h-7 text-white" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle className="w-7 h-7 text-white" />
            </motion.div>
          )}
        </AnimatePresence>
        {unread && !isOpen && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-xs text-white font-bold animate-pulse">
            1
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] sm:w-96 h-[500px] bg-white rounded-2xl shadow-2xl border border-blue-100 flex flex-col overflow-hidden"
          >
            <div className="gradient-bg p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold">{title}</h3>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-white/80 text-xs">{status}</span>
                </div>
              </div>
              <Sparkles className="w-5 h-5 text-white/80" />
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-blue-50/30">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user' ? 'bg-slate-200' : 'gradient-bg'
                  }`}>
                    {msg.role === 'user' ? <UserIcon className="w-4 h-4 text-slate-600" /> : <Bot className="w-4 h-4 text-white" />}
                  </div>
                  <div className={`max-w-[75%] rounded-2xl p-3 ${
                    msg.role === 'user'
                      ? 'bg-slate-100 text-slate-800 rounded-tr-sm'
                      : 'bg-white border border-blue-100 text-slate-800 rounded-tl-sm shadow-sm'
                  }`}>
                    <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white border border-blue-100 rounded-2xl rounded-tl-sm p-4 shadow-sm">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {messages.length === 1 && (
              <div className="px-4 py-2 border-t border-blue-100 bg-white">
                <div className="flex flex-wrap gap-2">
                  {quickQuestions.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendQuickQuestion(q)}
                      className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs hover:bg-blue-100 transition-all border border-blue-200"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-3 border-t border-blue-100 bg-white">
              <form onSubmit={(e) => { e.preventDefault(); sendMessage() }} className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="اكتب رسالتك..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none text-sm"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center disabled:opacity-50 hover:scale-105 transition-transform"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
