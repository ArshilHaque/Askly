'use client'

import { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DndContext, closestCenter, PointerSensor, KeyboardSensor,
  useSensor, useSensors, DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, verticalListSortingStrategy, useSortable,
  arrayMove, sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { createClient } from '@/lib/supabase/client'
import type { Form, Question, QuestionType, QuestionSettings } from '@/lib/types'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Plus, ExternalLink, GripVertical, ChevronDown,
  Type, AlignLeft, List, AtSign, Hash, Star, ToggleLeft, ChevronDownSquare,
  Trash2, Check, Loader2, Palette, LayoutList, Share2, Globe, EyeOff,
} from 'lucide-react'
import DesignPanel from './DesignPanel'
import EmbedModal from './EmbedModal'
import type { FormDesign } from '@/lib/design'
import { parseDesign, getBgStyle, getButtonRadius, getContrastColor, getThemeTokens, loadGoogleFont } from '@/lib/design'

const QTYPES: { type: QuestionType; label: string; icon: React.ElementType }[] = [
  { type: 'short_text',      label: 'Short Text',      icon: Type },
  { type: 'long_text',       label: 'Long Text',       icon: AlignLeft },
  { type: 'multiple_choice', label: 'Multiple Choice', icon: List },
  { type: 'dropdown',        label: 'Dropdown',        icon: ChevronDownSquare },
  { type: 'email',           label: 'Email',           icon: AtSign },
  { type: 'number',          label: 'Number',          icon: Hash },
  { type: 'rating',          label: 'Rating',          icon: Star },
  { type: 'yes_no',          label: 'Yes / No',        icon: ToggleLeft },
]

function typeLabel(t: QuestionType) { return QTYPES.find(x => x.type === t)?.label ?? t }
function typeIcon(t: QuestionType)  { return QTYPES.find(x => x.type === t)?.icon ?? Type }

function SortableItem({ q, selected, onSelect, onDelete }: {
  q: Question; selected: boolean; onSelect: () => void; onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: q.id })
  const Icon = typeIcon(q.type)
  return (
    <div ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      onClick={onSelect}
      className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
        selected ? 'bg-white/[0.07] border border-white/[0.12]' : 'hover:bg-white/[0.04] border border-transparent'
      }`}>
      <button {...attributes} {...listeners} onClick={e => e.stopPropagation()}
        className="text-[#333] hover:text-[#666] cursor-grab active:cursor-grabbing flex-shrink-0">
        <GripVertical className="w-4 h-4" />
      </button>
      <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${selected ? 'text-white' : 'text-[#444]'}`} />
      <span className={`text-xs flex-1 truncate ${selected ? 'text-white font-medium' : 'text-[#888]'}`}>
        {q.title || <span className="italic text-[#444]">Untitled</span>}
      </span>
      <button onClick={e => { e.stopPropagation(); onDelete() }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#444] hover:text-red-400 hover:bg-red-400/10 transition-all">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

export default function BuilderClient({ form, initialQuestions }: { form: Form; initialQuestions: Question[] }) {
  const supabase = createClient()
  const [title, setTitle] = useState(form.title)
  const [questions, setQuestions] = useState<Question[]>(initialQuestions)
  const [selectedId, setSelectedId] = useState<string | null>(initialQuestions[0]?.id ?? null)
  const [showTypeMenu, setShowTypeMenu] = useState(false)
  const [adding, setAdding] = useState(false)
  const [saving, setSaving] = useState(false)
  const [sidebarTab, setSidebarTab] = useState<'questions' | 'design'>('questions')
  const [design, setDesign] = useState<FormDesign>(() => parseDesign(form.design))
  const [showEmbed, setShowEmbed] = useState(false)
  const [status, setStatus] = useState<'draft' | 'live'>(form.status ?? 'draft')
  const [publishing, setPublishing] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const selected = questions.find(q => q.id === selectedId) ?? null

  const debounceSave = useCallback((fn: () => Promise<void>) => {
    setSaving(true)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => { await fn(); setSaving(false) }, 600)
  }, [])

  function handleTitleChange(val: string) {
    setTitle(val)
    debounceSave(async () => { await supabase.from('forms').update({ title: val }).eq('id', form.id) })
  }

  function handleDesignChange(d: FormDesign) {
    setDesign(d)
    loadGoogleFont(d.font)
    debounceSave(async () => { await supabase.from('forms').update({ design: d as unknown as Record<string, unknown> }).eq('id', form.id) })
  }

  async function togglePublish() {
    setPublishing(true)
    const newStatus = status === 'draft' ? 'live' : 'draft'
    const { error } = await supabase.from('forms').update({ status: newStatus }).eq('id', form.id)
    if (error) { toast.error('Failed to update status'); setPublishing(false); return }
    setStatus(newStatus)
    setPublishing(false)
    if (newStatus === 'live') {
      navigator.clipboard.writeText(`${window.location.origin}/f/${form.slug}`)
      toast.success('Published! Link copied to clipboard.')
    } else {
      toast.success('Form unpublished — now in draft mode')
    }
  }

  async function addQuestion(type: QuestionType) {
    setAdding(true); setShowTypeMenu(false)
    const { data, error } = await supabase.from('questions').insert({
      form_id: form.id, type, title: '', description: '', required: false,
      order_index: questions.length,
      options: type === 'multiple_choice' || type === 'dropdown' ? ['Option 1', 'Option 2'] : [],
      settings: {},
    }).select().single()
    if (error) { toast.error('Failed to add question'); setAdding(false); return }
    setQuestions(prev => [...prev, data as Question])
    setSelectedId(data.id)
    setSidebarTab('questions')
    setAdding(false)
  }

  async function deleteQuestion(id: string) {
    const { error } = await supabase.from('questions').delete().eq('id', id)
    if (error) { toast.error('Failed to delete'); return }
    const remaining = questions.filter(q => q.id !== id)
    setQuestions(remaining)
    if (selectedId === id) setSelectedId(remaining[remaining.length - 1]?.id ?? null)
  }

  function updateQuestion(id: string, changes: Partial<Question>) {
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, ...changes } : q))
    debounceSave(async () => {
      const q = questions.find(q => q.id === id)
      if (!q) return
      const updated = { ...q, ...changes }
      await supabase.from('questions').update({
        title: updated.title, description: updated.description,
        required: updated.required, options: updated.options,
        settings: updated.settings ?? {},
      }).eq('id', id)
    })
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  async function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const oldI = questions.findIndex(q => q.id === active.id)
    const newI = questions.findIndex(q => q.id === over.id)
    const reordered = arrayMove(questions, oldI, newI).map((q, i) => ({ ...q, order_index: i }))
    setQuestions(reordered)
    await Promise.all(reordered.map(q =>
      supabase.from('questions').update({ order_index: q.order_index }).eq('id', q.id)
    ))
  }

  return (
    <>
      <div className="h-screen bg-[#0a0a0a] flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-13 border-b border-white/[0.06] flex items-center px-4 gap-3 flex-shrink-0">
          <Link href="/dashboard" className="p-2 text-[#444] hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input value={title} onChange={e => handleTitleChange(e.target.value)}
            className="bg-transparent text-sm font-semibold text-white flex-1 min-w-0 focus:outline-none placeholder:text-[#333]"
            placeholder="Form title…" />
          <div className="flex items-center gap-2 ml-auto">
            {saving && <span className="text-xs text-[#444] flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" />Saving</span>}

            <span className={`text-xs px-2 py-1 rounded-lg font-medium border ${
              status === 'live'
                ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                : 'text-[#444] bg-transparent border-white/[0.07]'
            }`}>
              {status === 'live' ? '● Live' : '○ Draft'}
            </span>

            <button onClick={togglePublish} disabled={publishing}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors disabled:opacity-60 ${
                status === 'live'
                  ? 'bg-transparent border border-white/[0.1] text-[#777] hover:text-red-400 hover:border-red-400/30'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black'
              }`}>
              {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : status === 'live' ? <EyeOff className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
              {status === 'live' ? 'Unpublish' : 'Publish'}
            </button>

            <button onClick={() => setShowEmbed(true)}
              className="flex items-center gap-1.5 text-xs text-[#777] hover:text-white bg-transparent hover:bg-white/[0.05] border border-white/[0.08] px-3 py-2 rounded-lg transition-colors">
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
            <Link href={`/f/${form.slug}`} target="_blank"
              className="flex items-center gap-1.5 text-xs text-black font-semibold bg-white hover:bg-[#f0f0f0] px-3 py-2 rounded-lg transition-colors">
              <ExternalLink className="w-3.5 h-3.5" /> Preview
            </Link>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <aside className="w-56 border-r border-white/[0.06] flex flex-col overflow-hidden flex-shrink-0">
            <div className="flex border-b border-white/[0.06] flex-shrink-0">
              <button onClick={() => setSidebarTab('questions')}
                className={`flex items-center gap-1.5 flex-1 justify-center py-2.5 text-xs font-medium transition-colors border-b-2 ${
                  sidebarTab === 'questions' ? 'border-white text-white' : 'border-transparent text-[#555] hover:text-white'
                }`}>
                <LayoutList className="w-3.5 h-3.5" /> Questions
              </button>
              <button onClick={() => setSidebarTab('design')}
                className={`flex items-center gap-1.5 flex-1 justify-center py-2.5 text-xs font-medium transition-colors border-b-2 ${
                  sidebarTab === 'design' ? 'border-white text-white' : 'border-transparent text-[#555] hover:text-white'
                }`}>
                <Palette className="w-3.5 h-3.5" /> Design
              </button>
            </div>

            {sidebarTab === 'questions' ? (
              <>
                <div className="p-3 border-b border-white/[0.06] relative flex-shrink-0">
                  <button onClick={() => setShowTypeMenu(v => !v)} disabled={adding}
                    className="w-full flex items-center justify-center gap-2 bg-white text-black text-xs font-bold px-3 py-2.5 rounded-xl hover:bg-[#f0f0f0] transition-colors disabled:opacity-60">
                    {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    Add question <ChevronDown className="w-3 h-3 ml-auto" />
                  </button>
                  <AnimatePresence>
                    {showTypeMenu && (
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.12 }}
                        className="absolute top-full left-3 right-3 mt-1 bg-[#161616] border border-white/[0.08] rounded-xl overflow-hidden shadow-2xl z-50">
                        {QTYPES.map(({ type, label, icon: Icon }) => (
                          <button key={type} onClick={() => addQuestion(type)}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-[#999] hover:bg-white/[0.05] hover:text-white transition-colors text-left">
                            <Icon className="w-3.5 h-3.5 text-[#444]" />{label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                  {questions.length === 0 ? (
                    <p className="text-xs text-[#333] text-center py-8 px-2">Add your first question above</p>
                  ) : (
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                      <SortableContext items={questions.map(q => q.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-0.5">
                          {questions.map(q => (
                            <SortableItem key={q.id} q={q}
                              selected={selectedId === q.id}
                              onSelect={() => setSelectedId(q.id)}
                              onDelete={() => deleteQuestion(q.id)}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              </>
            ) : (
              <DesignPanel design={design} onChange={handleDesignChange} />
            )}
          </aside>

          {/* Main content */}
          <main className="flex-1 overflow-hidden flex">
            {sidebarTab === 'questions' ? (
              <>
                {/* Question editor */}
                <div className="flex-1 overflow-y-auto bg-[#080808]">
                  {selected ? (
                    <QuestionEditor key={selected.id} question={selected} onChange={c => updateQuestion(selected.id, c)} />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8 text-[#333]">
                      <Type className="w-10 h-10 mb-3 opacity-20" />
                      <p className="text-sm">{questions.length === 0 ? 'Add a question to get started' : 'Select a question'}</p>
                    </div>
                  )}
                </div>
                {/* Live preview */}
                <LivePreview design={design} question={selected} formTitle={title} />
              </>
            ) : (
              <DesignPreview design={design} questions={questions} formTitle={title} />
            )}
          </main>
        </div>
      </div>

      <AnimatePresence>
        {showEmbed && (
          <EmbedModal form={{ ...form, design: design as unknown as Record<string, unknown> }} onClose={() => setShowEmbed(false)} />
        )}
      </AnimatePresence>
    </>
  )
}

function LivePreview({ design, question, formTitle }: { design: FormDesign; question: Question | null; formTitle: string }) {
  const tokens = getThemeTokens(design.theme)
  const btnRadius = getButtonRadius(design.buttonStyle)
  const accentContrast = getContrastColor(design.accent)
  const bgStyle = getBgStyle(design)
  const isImageBg = design.bg.type === 'image' && design.bg.imageUrl

  return (
    <div className="w-80 border-l border-white/[0.06] flex flex-col flex-shrink-0 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center gap-2 flex-shrink-0">
        <span className="text-[11px] font-medium text-[#444] uppercase tracking-wider">Live Preview</span>
      </div>
      <div className="flex-1 overflow-hidden relative" style={{ fontFamily: `'${design.font}', sans-serif` }}>
        <div className="absolute inset-0"
          style={isImageBg
            ? { backgroundImage: bgStyle as string, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: bgStyle }}>
          {/* Progress bar */}
          <div className="h-0.5 w-full" style={{ background: `${tokens.border}40` }}>
            <div className="h-full w-1/3 rounded-full" style={{ background: design.accent }} />
          </div>
          <div className="flex flex-col items-center justify-center h-full px-6 pb-16">
            {question ? (
              <div className="w-full">
                {question.description && (
                  <p className="text-xs mb-3 leading-relaxed" style={{ color: tokens.textMuted }}>{question.description}</p>
                )}
                <h2 className="text-lg font-bold leading-snug mb-5" style={{ color: tokens.text }}>
                  {question.title || <span style={{ opacity: 0.3 }}>Untitled question</span>}
                  {question.required && <span className="ml-1" style={{ color: design.accent }}>*</span>}
                </h2>

                {(question.type === 'multiple_choice' || question.type === 'dropdown') ? (
                  <div className="space-y-2">
                    {(question.options ?? []).slice(0, 4).map((opt, i) => (
                      <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl border"
                        style={{ borderColor: i === 0 ? design.accent : tokens.border, background: i === 0 ? `${design.accent}12` : 'transparent', color: i === 0 ? design.accent : tokens.text }}>
                        <span className="w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                          style={{ borderColor: i === 0 ? design.accent : tokens.border, background: i === 0 ? design.accent : 'transparent', color: i === 0 ? accentContrast : tokens.textMuted }}>
                          {i === 0 ? '✓' : String.fromCharCode(65 + i)}
                        </span>
                        <span className="text-xs font-medium">{opt}</span>
                      </div>
                    ))}
                  </div>
                ) : question.type === 'rating' ? (
                  <div className="flex gap-2">
                    {[1,2,3,4,5].map(n => (
                      <div key={n} className="flex-1 h-10 rounded-lg border flex items-center justify-center text-sm font-bold"
                        style={{ borderColor: n === 3 ? design.accent : tokens.border, background: n === 3 ? design.accent : 'transparent', color: n === 3 ? accentContrast : tokens.textMuted }}>
                        {n}
                      </div>
                    ))}
                  </div>
                ) : question.type === 'yes_no' ? (
                  <div className="flex gap-3">
                    {['Yes', 'No'].map((opt, i) => (
                      <div key={opt} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-semibold text-sm"
                        style={{ borderColor: i === 0 ? design.accent : tokens.border, background: i === 0 ? `${design.accent}12` : 'transparent', color: i === 0 ? design.accent : tokens.textMuted }}>
                        {opt}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border-b-2 pb-2" style={{ borderColor: design.accent }}>
                    <span className="text-sm" style={{ color: tokens.textMuted }}>
                      {question.settings?.placeholder || 'Type your answer…'}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center w-full">
                <p className="text-base font-bold mb-1" style={{ color: tokens.text }}>{formTitle || 'Untitled form'}</p>
                <p className="text-xs" style={{ color: tokens.textMuted }}>Select a question to preview</p>
              </div>
            )}
          </div>
          {/* OK button */}
          <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 pt-8 flex justify-center"
            style={{ background: `linear-gradient(to top, ${isImageBg ? 'rgba(0,0,0,0.7)' : (design.bg.type === 'solid' ? design.bg.color : 'rgba(0,0,0,0.4)')} 60%, transparent)` }}>
            <button style={{ background: design.accent, color: accentContrast, borderRadius: btnRadius, padding: '8px 20px', fontWeight: 700, fontSize: 13 }}>
              OK →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function DesignPreview({ design, questions, formTitle }: { design: FormDesign; questions: Question[]; formTitle: string }) {
  const tokens = getThemeTokens(design.theme)
  const btnRadius = getButtonRadius(design.buttonStyle)
  const accentContrast = getContrastColor(design.accent)
  const bgStyle = getBgStyle(design)
  const isImageBg = design.bg.type === 'image' && design.bg.imageUrl
  const previewQuestion = questions[0] ?? null

  return (
    <div className="flex-1 overflow-hidden flex flex-col bg-[#080808]">
      <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center gap-2">
        <span className="text-[11px] font-medium text-[#444] uppercase tracking-wider">Design Preview</span>
        <span className="text-[11px] text-[#2a2a2a] ml-1">{design.font} · {design.theme} · {design.buttonStyle}</span>
      </div>
      <div className="flex-1 overflow-hidden relative" style={{ fontFamily: `'${design.font}', sans-serif` }}>
        <div className="absolute inset-0"
          style={isImageBg
            ? { backgroundImage: bgStyle as string, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: bgStyle }}>
          <div className="h-1 w-full" style={{ background: tokens.border }}>
            <div className="h-full w-1/3 rounded-full" style={{ background: design.accent }} />
          </div>
          <div className="flex flex-col items-center justify-center h-full px-8 pb-20">
            {previewQuestion ? (
              <div className="w-full max-w-lg">
                <h2 className="text-2xl font-bold leading-tight mb-8" style={{ color: tokens.text }}>
                  {previewQuestion.title || <span style={{ color: tokens.border }}>Untitled question</span>}
                  {previewQuestion.required && <span className="ml-1" style={{ color: design.accent }}>*</span>}
                </h2>
                {(previewQuestion.type === 'multiple_choice' || previewQuestion.type === 'dropdown') ? (
                  <div className="space-y-3">
                    {(previewQuestion.options ?? []).slice(0, 3).map((opt, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 rounded-xl border-2"
                        style={{ borderColor: i === 0 ? design.accent : tokens.border, background: i === 0 ? `${design.accent}15` : 'transparent', color: i === 0 ? design.accent : tokens.text }}>
                        <span className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ borderColor: i === 0 ? design.accent : tokens.border, background: i === 0 ? design.accent : 'transparent', color: i === 0 ? accentContrast : tokens.textMuted }}>
                          {i === 0 ? '✓' : String.fromCharCode(65 + i)}
                        </span>
                        <span className="font-medium">{opt}</span>
                      </div>
                    ))}
                  </div>
                ) : previewQuestion.type === 'rating' ? (
                  <div className="flex gap-3">
                    {[1,2,3,4,5].map(n => (
                      <div key={n} className="w-14 h-14 rounded-xl border-2 flex items-center justify-center text-lg font-bold"
                        style={{ borderColor: n === 3 ? design.accent : tokens.border, background: n === 3 ? design.accent : 'transparent', color: n === 3 ? accentContrast : tokens.textMuted }}>
                        {n}
                      </div>
                    ))}
                  </div>
                ) : previewQuestion.type === 'yes_no' ? (
                  <div className="flex gap-4">
                    {['Yes', 'No'].map((opt, i) => (
                      <div key={opt} className="flex items-center gap-3 px-8 py-4 rounded-xl border-2 font-semibold"
                        style={{ borderColor: i === 0 ? design.accent : tokens.border, background: i === 0 ? `${design.accent}15` : 'transparent', color: i === 0 ? design.accent : tokens.textMuted }}>
                        {opt}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="border-b-2 pb-3" style={{ borderColor: design.accent }}>
                    <span className="text-xl" style={{ color: tokens.textMuted }}>
                      {previewQuestion.settings?.placeholder || 'Type your answer…'}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center" style={{ color: tokens.textMuted }}>
                <p className="text-2xl font-bold mb-2" style={{ color: tokens.text }}>{formTitle || 'Untitled form'}</p>
                <p className="text-sm">Add questions to see a preview</p>
              </div>
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 px-6 pb-6 pt-10 flex items-center justify-center gap-4"
            style={{ background: `linear-gradient(to top, ${isImageBg ? 'rgba(0,0,0,0.7)' : (design.bg.type === 'solid' ? design.bg.color : 'rgba(0,0,0,0.4)')} 60%, transparent)` }}>
            <button style={{ background: design.accent, color: accentContrast, borderRadius: btnRadius, padding: '12px 28px', fontWeight: 700, fontSize: 14 }}>
              OK →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SettingsField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-[#444] uppercase tracking-wider font-medium mb-2">{label}</label>
      {children}
    </div>
  )
}

function QuestionEditor({ question, onChange }: { question: Question; onChange: (c: Partial<Question>) => void }) {
  const Icon = typeIcon(question.type)
  const settings = question.settings ?? {}

  function setSettings(patch: Partial<QuestionSettings>) {
    onChange({ settings: { ...settings, ...patch } })
  }

  function updateOption(i: number, val: string) {
    const opts = [...(question.options ?? [])]; opts[i] = val; onChange({ options: opts })
  }
  function addOption() { onChange({ options: [...(question.options ?? []), `Option ${(question.options?.length ?? 0) + 1}`] }) }
  function removeOption(i: number) { onChange({ options: (question.options ?? []).filter((_, j) => j !== i) }) }

  const hasOptions = question.type === 'multiple_choice' || question.type === 'dropdown'
  const hasPlaceholder = question.type === 'short_text' || question.type === 'long_text' || question.type === 'email' || question.type === 'number'
  const hasMaxLength = question.type === 'short_text' || question.type === 'long_text'
  const hasMinMax = question.type === 'number'

  return (
    <motion.div key={question.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18 }} className="max-w-xl mx-auto p-8">
      <div className="inline-flex items-center gap-1.5 bg-white/[0.05] border border-white/[0.08] px-3 py-1.5 rounded-lg text-xs text-[#777] mb-6">
        <Icon className="w-3.5 h-3.5 text-white" />{typeLabel(question.type)}
      </div>

      <div className="space-y-4 mb-5">
        <SettingsField label="Question">
          <textarea value={question.title} onChange={e => onChange({ title: e.target.value })}
            rows={2} placeholder="Type your question…"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#2a2a2a] focus:border-white/30 transition-colors resize-none" />
        </SettingsField>
        <SettingsField label={'Description (optional)'}>
          <textarea value={question.description ?? ''} onChange={e => onChange({ description: e.target.value })}
            rows={2} placeholder="Add context for the respondent…"
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#2a2a2a] focus:border-white/30 transition-colors resize-none" />
        </SettingsField>
      </div>

      {/* Required toggle */}
      <div className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/[0.07] rounded-xl mb-5">
        <div>
          <p className="text-sm font-medium">Required</p>
          <p className="text-xs text-[#444] mt-0.5">Must be answered before continuing</p>
        </div>
        <button onClick={() => onChange({ required: !question.required })}
          className={`relative w-11 h-6 rounded-full transition-colors ${question.required ? 'bg-white' : 'bg-white/10'}`}>
          <span className={`absolute top-1 w-4 h-4 rounded-full shadow transition-all ${question.required ? 'left-6 bg-black' : 'left-1 bg-white/40'}`} />
        </button>
      </div>

      {/* Type-specific settings */}
      {(hasPlaceholder || hasMaxLength || hasMinMax) && (
        <div className="bg-white/[0.03] border border-white/[0.07] rounded-xl p-4 mb-5 space-y-4">
          <p className="text-xs font-semibold text-[#444] uppercase tracking-wider">Settings</p>
          {hasPlaceholder && (
            <SettingsField label="Placeholder text">
              <input value={settings.placeholder ?? ''} onChange={e => setSettings({ placeholder: e.target.value })}
                placeholder="e.g. Type your answer here…"
                className="w-full bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors" />
            </SettingsField>
          )}
          {hasMaxLength && (
            <SettingsField label="Max character length">
              <input type="number" min={1} value={settings.max_length ?? ''}
                onChange={e => setSettings({ max_length: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="No limit"
                className="w-32 bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors" />
            </SettingsField>
          )}
          {hasMinMax && (
            <div className="flex gap-4">
              <SettingsField label="Min value">
                <input type="number" value={settings.min ?? ''}
                  onChange={e => setSettings({ min: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="None"
                  className="w-28 bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors" />
              </SettingsField>
              <SettingsField label="Max value">
                <input type="number" value={settings.max ?? ''}
                  onChange={e => setSettings({ max: e.target.value ? Number(e.target.value) : undefined })}
                  placeholder="None"
                  className="w-28 bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors" />
              </SettingsField>
            </div>
          )}
        </div>
      )}

      {/* Options editor (multiple choice + dropdown) */}
      {hasOptions && (
        <div className="mb-5">
          <label className="block text-xs text-[#444] uppercase tracking-wider font-medium mb-3">Options</label>
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {(question.options ?? []).map((opt, i) => (
                <motion.div key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center text-xs text-[#444] flex-shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <input value={opt} onChange={e => updateOption(i, e.target.value)}
                    className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors" />
                  {(question.options?.length ?? 0) > 1 && (
                    <button onClick={() => removeOption(i)}
                      className="p-1.5 text-[#444] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            <button onClick={addOption} className="flex items-center gap-2 text-xs text-white/50 hover:text-white mt-1 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Add option
            </button>
          </div>
        </div>
      )}

      {question.type === 'rating' && (
        <div className="p-4 bg-white/[0.03] border border-white/[0.07] rounded-xl">
          <p className="text-xs text-[#444] mb-3">Scale preview (1–5)</p>
          <div className="flex gap-2">
            {[1,2,3,4,5].map(n => (
              <div key={n} className="w-10 h-10 border border-white/10 rounded-xl flex items-center justify-center text-sm text-[#444]">{n}</div>
            ))}
          </div>
        </div>
      )}

      {question.type === 'yes_no' && (
        <div className="p-4 bg-white/[0.03] border border-white/[0.07] rounded-xl">
          <p className="text-xs text-[#444] mb-3">Respondent sees</p>
          <div className="flex gap-3">
            {['Yes', 'No'].map(opt => (
              <div key={opt} className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-xl text-sm text-[#666]">
                {opt === 'Yes' ? <Check className="w-4 h-4 text-emerald-400" /> : <span className="text-red-400">✕</span>}
                {opt}
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
