'use client'

import { motion } from 'framer-motion'
import { Image as ImageIcon } from 'lucide-react'

interface MediaBlock {
  id: string
  type: string // image | video
  url: string
  caption: string | null
  position: string
  size: string // small | medium | large | full
  alignment: string // left | center | right
  order: number
}

const sizeClasses: Record<string, string> = {
  small: 'max-w-xs',
  medium: 'max-w-md',
  large: 'max-w-2xl',
  full: 'w-full',
}

const alignmentClasses: Record<string, string> = {
  left: 'mr-auto ml-0',
  center: 'mx-auto',
  right: 'ml-auto mr-0',
}

export default function MediaBlockRenderer({ blocks, position }: { blocks: MediaBlock[]; position: string }) {
  const filtered = blocks.filter(b => b.position === position)
  if (filtered.length === 0) return null

  return (
    <div className="py-6 bg-white">
      <div className="container mx-auto px-6">
        {filtered.map((block) => (
          <motion.div
            key={block.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`mb-4 ${sizeClasses[block.size] || 'max-w-2xl'} ${alignmentClasses[block.alignment] || 'mx-auto'}`}
          >
            {block.type === 'video' ? (
              <video
                src={block.url}
                controls
                className="w-full rounded-2xl shadow-lg"
              />
            ) : (
              <img
                src={block.url}
                alt={block.caption || ''}
                className="w-full rounded-2xl shadow-lg object-cover"
              />
            )}
            {block.caption && (
              <p className="text-center text-sm text-slate-500 mt-2 italic">{block.caption}</p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
