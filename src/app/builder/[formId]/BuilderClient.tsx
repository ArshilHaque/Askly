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
import type { Form, Question, QuestionType } from '@/lib/types'
import toast from 'react-hot-toast'
import {
  ArrowLeft, Plus, ExternalLink, Copy, GripVertical, ChevronDown,
  Type, AlignLeft, List, AtSign, Hash, Star, ToggleLeft,
  Trash2, Check, Loader2,
} from 'lucide-react'

const QTYPES: { type: QuestionType; label: string; icon: React.ElementType }[] = [
  { type: 'short_text',      label: 'Short Text',     icon: Type },
  { type: 'long_text',       label: 'Long Text',      icon: AlignLeft },
  { type: 'multiple_choice', label: 'Multiple Choice', icon: List },
  { type: 'email',           label: 'Email',          icon: AtSign },
  { type: 'number',          label: 'Number',         icon: Hash },
  { type: 'rating',          label: 'Rating',         icon: Star },
  { type: 'yes_no',          label: 'Yes / No',       icon: ToggleLeft },
]

function typeLabel(t: QuestionType) { return QTYPES.find(x => x.type === t)?.label ?? t }
function typeIcon(t: QuestionType)  { return QTYPES.find(x => x.type === t)?.icon ?? Type }

function SortableItem({ q, selected, onSelect, onDelete }: {
  q: Question; selected: boolean; onSelect: () => void; onDelete: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: q.id })
  const Icon = typeIcon(q.type)
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      onClick={onSelect}
      className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
        selected ? 'bg-[#facc15]/10 border border-[#facc15]/30' : 'hover:bg-[#1e1e1e] border border-transparent'
      }`}
    >
      <button {...attributes} {...listeners} onClick={e => e.stopPropagation()}
        className="text-[#333] hover:text-[#666] cursor-grab active:cursor-grabbing flex-shrink-0">
        <GripVertical className="w-4 h-4" />
      </button>
      <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${selected ? 'text-[#facc15]' : 'text-[#555]'}`} />
      <span className={`text-xs flex-1 truncate ${selected ? 'text-white font-medium' : 'text-[#999]'}`}>
        {q.title || <span className="italic text-[#555]">Untitled</span>}
      </span>
      <button onClick={e => { e.stopPropagation(); onDelete() }}
        className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#555] hover:text-red-400 hover:bg-red-400/10 transition-all">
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

  async function addQuestion(type: QuestionType) {
    setAdding(true); setShowTypeMenu(false)
    const { data, error } = await supabase.from('questions').insert({
      form_id: form.id, type, title: '', description: '', required: false,
      order_index: questions.length,
      options: type === 'multiple_choice' ? ['Option 1', 'Option 2'] : [],
    }).select().single()
    if (error) { toast.error('Failed to add question'); setAdding(false); return }
    setQuestions(prev => [...prev, data as Question])
    setSelectedId(data.id)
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

  function copyLink() {
    navigator.clipboard.writeText(`${window.location.origin}/f/${form.slug}`)
    toast.success('Link copied!')
  }

  return (
    <div className="h-screen bg-[#0f0f0f] flex flex-col overflow-hidden">
      {/* Top bar */}
      <header className="h-14 border-b border-[#1a1a1a] flex items-center px-4 gap-3 flex-shrink-0">
        <Link href="/dashboard" className="p-2 text-[#666] hover:text-white hover:bg-[#1a1a1a] rounded-lg transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <input
          value={title} onChange={e => handleTitleChange(e.target.value)}
          className="bg-transparent text-sm font-semibold text-white flex-1 min-w-0 focus:outline-none placeholder:text-[#444]"
          placeholder="Form title…"
        />
        <div className="flex items-center gap-2 ml-auto">
          {saving && <span className="text-xs text-[#555] flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" />Saving</span>}
          <button onClick={copyLink}
            className="flex items-center gap-1.5 text-xs text-[#888] hover:text-white bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] px-3 py-2 rounded-lg transition-colors">
            <Copy className="w-3.5 h-3.5" /> Copy link
          </button>
          <Link href={`/f/${form.slug}`} target="_blank"
            className="flex items-center gap-1.5 text-xs text-black font-semibold bg-[#facc15] hover:bg-[#fbbf24] px-3 py-2 rounded-lg transition-colors">
            <ExternalLink className="w-3.5 h-3.5" /> Preview
          </Link>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 border-r border-[#1a1a1a] flex flex-col overflow-hidden flex-shrink-0">
          <div className="p-3 border-b border-[#1a1a1a] relative">
            <button onClick={() => setShowTypeMenu(v => !v)} disabled={adding}
              className="w-full flex items-center justify-center gap-2 bg-[#facc15] text-black text-xs font-bold px-3 py-2.5 rounded-xl hover:bg-[#fbbf24] transition-colors disabled:opacity-60">
              {adding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Add question <ChevronDown className="w-3 h-3 ml-auto" />
            </button>
            <AnimatePresence>
              {showTypeMenu && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute top-full left-3 right-3 mt-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden shadow-2xl z-50">
                  {QTYPES.map(({ type, label, icon: Icon }) => (
                    <button key={type} onClick={() => addQuestion(type)}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-[#bbb] hover:bg-[#252525] hover:text-white transition-colors text-left">
                      <Icon className="w-3.5 h-3.5 text-[#555]" />{label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {questions.length === 0 ? (
              <p className="text-xs text-[#444] text-center py-8 px-2">Add your first question above</p>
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
        </aside>

        {/* Editor */}
        <main className="flex-1 overflow-y-auto bg-[#0d0d0d]">
          {selected ? (
            <QuestionEditor key={selected.id} question={selected} onChange={c => updateQuestion(selected.id, c)} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 text-[#444]">
              <Type className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm">{questions.length === 0 ? 'Add a question to get started' : 'Select a question'}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function QuestionEditor({ question, onChange }: { question: Question; onChange: (c: Partial<Question>) => void }) {
  const Icon = typeIcon(question.type)

  function updateOption(i: number, val: string) {
    const opts = [...(question.options ?? [])]; opts[i] = val; onChange({ options: opts })
  }
  function addOption() { onChange({ options: [...(question.options ?? []), `Option ${(question.options?.length ?? 0) + 1}`] }) }
  function removeOption(i: number) { onChange({ options: (question.options ?? []).filter((_, j) => j !== i) }) }

  return (
    <motion.div key={question.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18 }} className="max-w-2xl mx-auto p-8">
      <div className="inline-flex items-center gap-1.5 bg-[#1a1a1a] border border-[#2a2a2a] px-3 py-1.5 rounded-lg text-xs text-[#888] mb-6">
        <Icon className="w-3.5 h-3.5 text-[#facc15]" />{typeLabel(question.type)}
      </div>

      <div className="space-y-4 mb-5">
        <div>
          <label className="block text-xs text-[#555] uppercase tracking-wider font-medium mb-2">Question</label>
          <textarea value={question.title} onChange={e => onChange({ title: e.target.value })}
            rows={2} placeholder="Type your question…"
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#333] focus:border-[#facc15] transition-colors resize-none" />
        </div>
        <div>
          <label className="block text-xs text-[#555] uppercase tracking-wider font-medium mb-2">
            Description <span className="text-[#333] normal-case">(optional)</span>
          </label>
          <textarea value={question.description ?? ''} onChange={e => onChange({ description: e.target.value })}
            rows={2} placeholder="Add context for the respondent…"
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#333] focus:border-[#facc15] transition-colors resize-none" />
        </div>
      </div>

      <div className="flex items-center justify-between p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl mb-5">
        <div>
          <p className="text-sm font-medium">Required</p>
          <p className="text-xs text-[#555] mt-0.5">Must be answered before continuing</p>
        </div>
        <button onClick={() => onChange({ required: !question.required })}
          className={`relative w-11 h-6 rounded-full transition-colors ${question.required ? 'bg-[#facc15]' : 'bg-[#2a2a2a]'}`}>
          <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${question.required ? 'left-6' : 'left-1'}`} />
        </button>
      </div>

      {question.type === 'multiple_choice' && (
        <div className="mb-5">
          <label className="block text-xs text-[#555] uppercase tracking-wider font-medium mb-3">Options</label>
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {(question.options ?? []).map((opt, i) => (
                <motion.div key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full border border-[#333] flex items-center justify-center text-xs text-[#555] flex-shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <input value={opt} onChange={e => updateOption(i, e.target.value)}
                    className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#444] focus:border-[#facc15] transition-colors" />
                  {(question.options?.length ?? 0) > 1 && (
                    <button onClick={() => removeOption(i)}
                      className="p-1.5 text-[#555] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            <button onClick={addOption} className="flex items-center gap-2 text-xs text-[#facc15] hover:text-[#fbbf24] mt-1 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Add option
            </button>
          </div>
        </div>
      )}

      {question.type === 'rating' && (
        <div className="p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl">
          <p className="text-xs text-[#555] mb-3">Scale preview (1–5)</p>
          <div className="flex gap-2">
            {[1,2,3,4,5].map(n => (
              <div key={n} className="w-10 h-10 border border-[#333] rounded-xl flex items-center justify-center text-sm text-[#555]">{n}</div>
            ))}
          </div>
        </div>
      )}

      {question.type === 'yes_no' && (
        <div className="p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl">
          <p className="text-xs text-[#555] mb-3">Respondent sees</p>
          <div className="flex gap-3">
            {['Yes', 'No'].map(opt => (
              <div key={opt} className="flex items-center gap-2 px-4 py-2 border border-[#333] rounded-xl text-sm text-[#777]">
                {opt === 'Yes' ? <Check className="w-4 h-4 text-green-400" /> : <span className="text-red-400">✕</span>}
                {opt}
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
