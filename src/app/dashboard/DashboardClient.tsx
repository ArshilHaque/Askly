'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { generateSlug } from '@/lib/utils'
import toast from 'react-hot-toast'
import {
  Plus, FileText, BarChart3, ExternalLink, Trash2, Loader2,
  LogOut, MoreVertical, Pencil, Copy, Globe, EyeOff,
} from 'lucide-react'

interface FormRow {
  id: string
  title: string
  slug: string
  status: 'draft' | 'live'
  created_at: string
  updated_at?: string
  response_count: number
}

function KebabMenu({ onRename, onDuplicate, onDelete, onToggleStatus, status, deleting, duplicating }: {
  onRename: () => void
  onDuplicate: () => void
  onDelete: () => void
  onToggleStatus: () => void
  status: 'draft' | 'live'
  deleting: boolean
  duplicating: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button onClick={e => { e.stopPropagation(); setOpen(v => !v) }}
        className="p-1.5 rounded-lg text-[#444] hover:text-white hover:bg-white/5 transition-colors">
        <MoreVertical className="w-4 h-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.1 }}
            className="absolute right-0 top-full mt-1 w-44 bg-[#161616] border border-[#252525] rounded-xl shadow-2xl z-50 overflow-hidden">
            <button onClick={() => { setOpen(false); onRename() }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-[#999] hover:bg-white/5 hover:text-white transition-colors text-left">
              <Pencil className="w-3.5 h-3.5" /> Rename
            </button>
            <button onClick={() => { setOpen(false); onDuplicate() }} disabled={duplicating}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-[#999] hover:bg-white/5 hover:text-white transition-colors text-left disabled:opacity-50">
              {duplicating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Copy className="w-3.5 h-3.5" />}
              {duplicating ? 'Duplicating…' : 'Duplicate'}
            </button>
            <button onClick={() => { setOpen(false); onToggleStatus() }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-[#999] hover:bg-white/5 hover:text-white transition-colors text-left">
              {status === 'live' ? <EyeOff className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
              {status === 'live' ? 'Unpublish' : 'Publish'}
            </button>
            <div className="border-t border-[#252525]" />
            <button onClick={() => { setOpen(false); onDelete() }} disabled={deleting}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-red-400 hover:bg-red-400/10 transition-colors text-left disabled:opacity-50">
              {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function DashboardClient({ forms: initial, userId }: { forms: FormRow[]; userId: string }) {
  const router = useRouter()
  const [forms, setForms] = useState(initial)
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  async function createForm() {
    setCreating(true)
    const supabase = createClient()
    const slug = generateSlug('untitled-form')
    const { data, error } = await supabase
      .from('forms')
      .insert({ user_id: userId, title: 'Untitled Form', slug, status: 'draft' })
      .select().single()
    if (error) { toast.error('Failed to create form'); setCreating(false); return }
    router.push(`/builder/${data.id}`)
  }

  async function deleteForm(id: string) {
    setDeletingId(id)
    const supabase = createClient()
    const { error } = await supabase.from('forms').update({ deleted_at: new Date().toISOString() }).eq('id', id)
    if (error) { toast.error('Failed to delete'); setDeletingId(null); return }
    setForms(prev => prev.filter(f => f.id !== id))
    toast.success('Form deleted')
    setDeletingId(null)
  }

  async function duplicateForm(form: FormRow) {
    setDuplicatingId(form.id)
    const supabase = createClient()
    const newSlug = generateSlug(form.title + '-copy')

    const { data: newForm, error: formErr } = await supabase
      .from('forms')
      .insert({ user_id: userId, title: form.title + ' (copy)', slug: newSlug, status: 'draft' })
      .select().single()
    if (formErr || !newForm) { toast.error('Failed to duplicate'); setDuplicatingId(null); return }

    const { data: srcQuestions } = await supabase
      .from('questions').select('*').eq('form_id', form.id).order('order_index', { ascending: true })

    if (srcQuestions && srcQuestions.length > 0) {
      const newQuestions = srcQuestions.map((q) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id: omitId, form_id: omitFormId, ...rest } = q
        return { ...rest, form_id: newForm.id }
      })
      await supabase.from('questions').insert(newQuestions)
    }

    setForms(prev => [{
      id: newForm.id, title: newForm.title, slug: newForm.slug,
      status: 'draft', created_at: newForm.created_at, updated_at: newForm.updated_at,
      response_count: 0,
    }, ...prev])
    toast.success('Form duplicated!')
    setDuplicatingId(null)
  }

  async function toggleStatus(form: FormRow) {
    const supabase = createClient()
    const newStatus = form.status === 'live' ? 'draft' : 'live'
    const { error } = await supabase.from('forms').update({ status: newStatus }).eq('id', form.id)
    if (error) { toast.error('Failed to update status'); return }
    setForms(prev => prev.map(f => f.id === form.id ? { ...f, status: newStatus } : f))
    toast.success(newStatus === 'live' ? 'Form published!' : 'Form unpublished')
  }

  function startRename(form: FormRow) {
    setRenamingId(form.id)
    setRenameValue(form.title)
  }

  async function commitRename(id: string) {
    const val = renameValue.trim()
    if (!val) { setRenamingId(null); return }
    const supabase = createClient()
    const { error } = await supabase.from('forms').update({ title: val }).eq('id', id)
    if (error) { toast.error('Failed to rename'); return }
    setForms(prev => prev.map(f => f.id === id ? { ...f, title: val } : f))
    setRenamingId(null)
  }

  function fmtDate(s?: string) {
    if (!s) return ''
    const d = new Date(s)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000)
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="h-14 border-b border-white/[0.06] flex items-center px-6 sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-sm">
        <div className="flex items-center gap-2.5 mr-auto">
          <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
            <span className="text-black font-black text-xs">A</span>
          </div>
          <span className="font-semibold tracking-tight text-[15px]">Askly</span>
        </div>
        <button onClick={signOut} className="flex items-center gap-1.5 text-sm text-[#555] hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-white/5">
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs font-medium text-[#444] uppercase tracking-widest mb-2">Dashboard</p>
            <h1 className="text-3xl font-bold tracking-tight">My Forms</h1>
            <p className="text-[#555] text-sm mt-1.5">{forms.length} form{forms.length !== 1 ? 's' : ''} total</p>
          </div>
          <button onClick={createForm} disabled={creating}
            className="flex items-center gap-2 bg-white text-black font-semibold px-4 py-2.5 rounded-xl hover:bg-[#f0f0f0] transition-all text-sm disabled:opacity-60 shadow-[0_0_0_1px_rgba(255,255,255,0.1)]">
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New form
          </button>
        </div>

        {forms.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-16 h-16 bg-white/[0.04] border border-white/[0.08] rounded-2xl flex items-center justify-center mb-5">
              <FileText className="w-7 h-7 text-[#333]" />
            </div>
            <h2 className="text-lg font-semibold mb-2">No forms yet</h2>
            <p className="text-[#555] text-sm mb-8 max-w-xs">Create your first form and start collecting responses from your audience.</p>
            <button onClick={createForm} disabled={creating}
              className="flex items-center gap-2 bg-white text-black font-semibold px-5 py-2.5 rounded-xl hover:bg-[#f0f0f0] transition-colors text-sm">
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Create your first form
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence initial={false}>
              {forms.map((form, i) => (
                <motion.div key={form.id}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }} transition={{ delay: i * 0.03 }}
                  className="group bg-[#111] border border-white/[0.07] rounded-2xl p-5 hover:border-white/[0.14] hover:bg-[#141414] transition-all flex flex-col">

                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-white/[0.06] rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileText className="w-3.5 h-3.5 text-[#777]" />
                      </div>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium border ${
                        form.status === 'live'
                          ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
                          : 'text-[#444] bg-transparent border-white/[0.07]'
                      }`}>
                        {form.status === 'live' ? '● Live' : '○ Draft'}
                      </span>
                    </div>
                    <KebabMenu
                      status={form.status}
                      deleting={deletingId === form.id}
                      duplicating={duplicatingId === form.id}
                      onRename={() => startRename(form)}
                      onDuplicate={() => duplicateForm(form)}
                      onDelete={() => deleteForm(form.id)}
                      onToggleStatus={() => toggleStatus(form)}
                    />
                  </div>

                  {renamingId === form.id ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={e => setRenameValue(e.target.value)}
                      onBlur={() => commitRename(form.id)}
                      onKeyDown={e => { if (e.key === 'Enter') commitRename(form.id); if (e.key === 'Escape') setRenamingId(null) }}
                      className="font-semibold mb-1.5 bg-white/[0.05] border border-white/20 rounded-lg px-2.5 py-1.5 text-sm text-white w-full focus:outline-none"
                    />
                  ) : (
                    <h3 className="font-semibold mb-1.5 truncate text-[15px] leading-snug">{form.title}</h3>
                  )}

                  <div className="flex items-center gap-3 text-xs text-[#444] mb-5">
                    <span className="flex items-center gap-1.5">
                      <BarChart3 className="w-3 h-3" />{form.response_count} response{form.response_count !== 1 ? 's' : ''}
                    </span>
                    {(form.updated_at || form.created_at) && (
                      <span>
                        {fmtDate(form.updated_at || form.created_at)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 pt-4 border-t border-white/[0.06] mt-auto">
                    <Link href={`/builder/${form.id}`}
                      className="flex-1 text-center text-xs font-medium text-[#ccc] bg-white/[0.05] hover:bg-white/[0.09] py-2 rounded-lg transition-colors">
                      Edit
                    </Link>
                    <Link href={`/responses/${form.id}`}
                      className="flex-1 text-center text-xs font-medium text-[#ccc] bg-white/[0.05] hover:bg-white/[0.09] py-2 rounded-lg transition-colors">
                      Responses
                    </Link>
                    <a href={`/f/${form.slug}`} target="_blank" rel="noopener noreferrer"
                      className="p-2 text-[#444] hover:text-white bg-white/[0.05] hover:bg-white/[0.09] rounded-lg transition-colors">
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  )
}
