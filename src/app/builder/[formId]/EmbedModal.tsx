'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Copy, Check, Link2, Code2, MousePointerClick } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Form } from '@/lib/types'
import { parseDesign } from '@/lib/design'

const SIZES = [
  { label: 'Full page', value: '100vh' },
  { label: 'Standard', value: '600px' },
  { label: 'Compact',  value: '400px' },
]

function CodeBlock({ code, onCopy }: { code: string; onCopy: () => void }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    onCopy()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="relative group">
      <pre className="bg-black/40 border border-white/[0.07] rounded-xl p-4 text-xs text-[#888] font-mono overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
        {code}
      </pre>
      <button onClick={copy}
        className="absolute top-2.5 right-2.5 flex items-center gap-1.5 bg-white/[0.05] border border-white/[0.1] hover:border-white/30 px-2.5 py-1.5 rounded-lg text-xs text-[#666] hover:text-white transition-all">
        {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
        {copied ? 'Copied!' : 'Copy'}
      </button>
    </div>
  )
}

export default function EmbedModal({ form, onClose }: { form: Form; onClose: () => void }) {
  const [tab, setTab] = useState<'link' | 'embed' | 'popup'>('link')
  const [size, setSize] = useState('600px')
  const [popupLabel, setPopupLabel] = useState('Open form')
  const [popupPosition, setPopupPosition] = useState<'bottom-right' | 'bottom-left' | 'bottom-center'>('bottom-right')
  const [popupColor, setPopupColor] = useState<string>(parseDesign(form.design).accent)

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://useaskly.vercel.app'
  const formUrl = `${origin}/f/${form.slug}`

  const iframeCode = `<iframe\n  src="${formUrl}"\n  width="100%"\n  height="${size}"\n  frameborder="0"\n  style="border:none; border-radius:12px;"\n></iframe>`

  const popupCode = `<script\n  src="${origin}/embed.js"\n  data-form="${form.slug}"\n  data-label="${popupLabel}"\n  data-position="${popupPosition}"\n  data-color="${popupColor}"\n></script>`

  const TABS = [
    { id: 'link'  as const, label: 'Link',  icon: Link2 },
    { id: 'embed' as const, label: 'Embed', icon: Code2 },
    { id: 'popup' as const, label: 'Popup', icon: MousePointerClick },
  ]

  const positionStyles: Record<string, React.CSSProperties> = {
    'bottom-right':  { bottom: 20, right: 20 },
    'bottom-left':   { bottom: 20, left: 20 },
    'bottom-center': { bottom: 20, left: '50%', transform: 'translateX(-50%)' },
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="bg-[#111] border border-white/[0.08] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h2 className="font-semibold text-sm">Share &amp; Embed</h2>
          <button onClick={onClose} className="p-1.5 text-[#444] hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/[0.06]">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 flex-1 justify-center py-3 text-xs font-medium transition-colors border-b-2 ${
                tab === id ? 'border-white text-white' : 'border-transparent text-[#555] hover:text-white'
              }`}>
              <Icon className="w-3.5 h-3.5" />{label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {/* ── Link tab ── */}
          {tab === 'link' && (
            <div className="space-y-4">
              <p className="text-xs text-[#555]">Share this link with anyone to let them fill out your form.</p>
              <div className="flex gap-2">
                <input readOnly value={formUrl}
                  className="flex-1 bg-black/30 border border-white/[0.07] rounded-xl px-3 py-2.5 text-sm text-[#888] font-mono" />
                <button onClick={() => { navigator.clipboard.writeText(formUrl); toast.success('Link copied!') }}
                  className="flex items-center gap-1.5 bg-white text-black font-semibold px-4 py-2.5 rounded-xl text-xs hover:bg-[#f0f0f0] transition-colors">
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
              <a href={formUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors">
                Open in new tab →
              </a>
            </div>
          )}

          {/* ── Embed tab ── */}
          {tab === 'embed' && (
            <div className="space-y-4">
              <p className="text-xs text-[#555]">Paste this code anywhere in your HTML to embed the form.</p>
              <div>
                <p className="text-xs text-[#444] mb-2 font-medium">Height</p>
                <div className="flex gap-2">
                  {SIZES.map(s => (
                    <button key={s.value} onClick={() => setSize(s.value)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                        size === s.value ? 'border-white/30 bg-white/10 text-white' : 'border-white/[0.07] text-[#555] hover:border-white/[0.14]'
                      }`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <CodeBlock code={iframeCode} onCopy={() => { navigator.clipboard.writeText(iframeCode); toast.success('Copied!') }} />
            </div>
          )}

          {/* ── Popup tab ── */}
          {tab === 'popup' && (
            <div className="space-y-4">
              <p className="text-xs text-[#555]">Add a floating button that opens your form in a lightbox.</p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#444] mb-1.5">Button label</label>
                  <input value={popupLabel} onChange={e => setPopupLabel(e.target.value)}
                    className="w-full bg-black/30 border border-white/[0.07] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-[#444] mb-1.5">Button color</label>
                  <div className="flex items-center gap-2">
                    <label className="relative w-9 h-9 rounded-lg border border-white/[0.08] overflow-hidden cursor-pointer hover:border-white/30 transition-colors">
                      <div style={{ background: popupColor }} className="absolute inset-0" />
                      <input type="color" value={popupColor} onChange={e => setPopupColor(e.target.value)}
                        className="absolute -inset-3 w-16 h-16 opacity-0 cursor-pointer" />
                    </label>
                    <input type="text" value={popupColor}
                      onChange={e => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) setPopupColor(e.target.value) }}
                      className="flex-1 bg-black/30 border border-white/[0.07] rounded-lg px-2 py-2 text-xs text-white font-mono focus:border-white/30 transition-colors outline-none" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#444] mb-1.5">Position</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['bottom-right','bottom-left','bottom-center'] as const).map(pos => (
                    <button key={pos} onClick={() => setPopupPosition(pos)}
                      className={`py-2 rounded-lg text-xs border transition-all capitalize ${
                        popupPosition === pos ? 'border-white/30 bg-white/10 text-white' : 'border-white/[0.07] text-[#555] hover:border-white/[0.14]'
                      }`}>
                      {pos.replace('bottom-', '')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Button preview */}
              <div className="relative bg-black/30 border border-white/[0.06] rounded-xl h-24 overflow-hidden">
                <p className="absolute top-2 left-3 text-xs text-[#333]">Preview</p>
                <button
                  style={{ ...positionStyles[popupPosition], background: popupColor, color: '#000', position: 'absolute', padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {popupLabel || 'Open form'}
                </button>
              </div>

              <CodeBlock code={popupCode} onCopy={() => { navigator.clipboard.writeText(popupCode); toast.success('Copied!') }} />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
