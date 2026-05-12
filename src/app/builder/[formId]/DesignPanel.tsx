'use client'

import { useId } from 'react'
import { Sun, Moon } from 'lucide-react'
import type { FormDesign } from '@/lib/design'
import { PRESET_IMAGES, FONTS } from '@/lib/design'

interface Props {
  design: FormDesign
  onChange: (d: FormDesign) => void
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] text-[#444] uppercase tracking-widest font-semibold mb-3">{children}</p>
}

function ColorSwatch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <label htmlFor={id} className="flex items-center gap-2 cursor-pointer group">
      <div className="relative w-8 h-8 rounded-lg border border-white/10 overflow-hidden flex-shrink-0 group-hover:border-white/30 transition-colors">
        <div style={{ background: value }} className="absolute inset-0" />
        <input
          id={id} type="color" value={value}
          onChange={e => onChange(e.target.value)}
          className="absolute -inset-3 w-16 h-16 opacity-0 cursor-pointer"
        />
      </div>
      <input
        type="text" value={value}
        onChange={e => { if (/^#[0-9a-fA-F]{0,6}$/.test(e.target.value)) onChange(e.target.value) }}
        className="w-20 bg-black/30 border border-white/[0.08] rounded-lg px-2 py-1.5 text-xs text-white font-mono focus:border-white/30 transition-colors"
      />
    </label>
  )
}

export default function DesignPanel({ design, onChange }: Props) {
  function set<K extends keyof FormDesign>(key: K, val: FormDesign[K]) {
    onChange({ ...design, [key]: val })
  }
  function setBg<K extends keyof FormDesign['bg']>(key: K, val: FormDesign['bg'][K]) {
    onChange({ ...design, bg: { ...design.bg, [key]: val } })
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">

      {/* ── Background ── */}
      <div>
        <SectionTitle>Background</SectionTitle>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {(['solid', 'gradient', 'image'] as const).map(type => (
            <button key={type} onClick={() => setBg('type', type)}
              className={`py-2 rounded-xl text-xs font-medium border transition-all capitalize ${
                design.bg.type === type
                  ? 'border-white/30 bg-white/10 text-white'
                  : 'border-white/[0.07] text-[#555] hover:border-white/[0.14]'
              }`}>
              {type}
            </button>
          ))}
        </div>

        {design.bg.type === 'solid' && (
          <ColorSwatch value={design.bg.color} onChange={v => setBg('color', v)} />
        )}

        {design.bg.type === 'gradient' && (
          <div className="space-y-2">
            <div className="h-12 rounded-xl mb-3"
              style={{ background: `linear-gradient(135deg, ${design.bg.gradientFrom}, ${design.bg.gradientTo})` }} />
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#555] w-10">From</span>
              <ColorSwatch value={design.bg.gradientFrom} onChange={v => setBg('gradientFrom', v)} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#555] w-10">To</span>
              <ColorSwatch value={design.bg.gradientTo} onChange={v => setBg('gradientTo', v)} />
            </div>
          </div>
        )}

        {design.bg.type === 'image' && (
          <div>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {PRESET_IMAGES.map(img => (
                <button key={img.url} onClick={() => setBg('imageUrl', img.url)}
                  title={img.label}
                  style={{ backgroundImage: `url(${img.url})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                  className={`h-14 rounded-xl border-2 transition-all text-xs font-bold text-white/80 ${
                    design.bg.imageUrl === img.url ? 'border-white' : 'border-transparent hover:border-white/30'
                  }`}>
                  {design.bg.imageUrl === img.url && <span className="bg-black/40 px-1 py-0.5 rounded">✓</span>}
                </button>
              ))}
            </div>
            <input
              type="url" value={design.bg.imageUrl}
              onChange={e => setBg('imageUrl', e.target.value)}
              placeholder="Or paste an image URL…"
              className="w-full bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white placeholder:text-[#333] focus:border-white/30 transition-colors"
            />
          </div>
        )}
      </div>

      {/* ── Accent color ── */}
      <div>
        <SectionTitle>Accent color</SectionTitle>
        <ColorSwatch value={design.accent} onChange={v => set('accent', v)} />
        <div className="flex gap-2 mt-3 flex-wrap">
          {['#ffffff','#6366f1','#ec4899','#10b981','#f97316','#3b82f6'].map(c => (
            <button key={c} onClick={() => set('accent', c)}
              style={{ background: c }}
              className={`w-6 h-6 rounded-full border-2 transition-all ${design.accent === c ? 'border-white scale-110' : 'border-transparent'}`}
            />
          ))}
        </div>
      </div>

      {/* ── Font ── */}
      <div>
        <SectionTitle>Font</SectionTitle>
        <div className="relative">
          <select
            value={design.font}
            onChange={e => set('font', e.target.value as FormDesign['font'])}
            className="w-full bg-black/30 border border-white/[0.08] rounded-xl px-3 py-2.5 text-sm text-white appearance-none focus:border-white/30 transition-colors cursor-pointer"
          >
            {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#444] text-xs">▼</div>
        </div>
        <p className="text-xs text-[#444] mt-2" style={{ fontFamily: design.font }}>
          The quick brown fox jumps over the lazy dog.
        </p>
      </div>

      {/* ── Button style ── */}
      <div>
        <SectionTitle>Button style</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {([
            { val: 'rounded', label: 'Rounded', r: '12px' },
            { val: 'pill',    label: 'Pill',    r: '9999px' },
            { val: 'square',  label: 'Square',  r: '4px' },
          ] as const).map(({ val, label, r }) => (
            <button key={val} onClick={() => set('buttonStyle', val)}
              className={`py-2.5 text-xs font-semibold border transition-all ${
                design.buttonStyle === val
                  ? 'border-white/30 bg-white text-black'
                  : 'border-white/[0.07] text-[#555] hover:border-white/[0.14]'
              }`}
              style={{ borderRadius: r }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Theme ── */}
      <div>
        <SectionTitle>Theme</SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          {(['dark', 'light'] as const).map(t => (
            <button key={t} onClick={() => set('theme', t)}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                design.theme === t
                  ? 'border-white/30 bg-white/10 text-white'
                  : 'border-white/[0.07] text-[#555] hover:border-white/[0.14]'
              }`}>
              {t === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

    </div>
  )
}
