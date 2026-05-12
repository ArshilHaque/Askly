'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { generateSlug } from '@/lib/utils'
import toast from 'react-hot-toast'
import { Plus, FileText, BarChart3, ExternalLink, Trash2, Loader2, Calendar, LogOut } from 'lucide-react'

interface FormRow {
  id: string; title: string; slug: string; created_at: string; response_count: number
}

export default function DashboardClient({ forms: initial, userId }: { forms: FormRow[]; userId: string }) {
  const router = useRouter()
  const [forms, setForms] = useState(initial)
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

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
      .insert({ user_id: userId, title: 'Untitled Form', slug })
      .select().single()
    if (error) { toast.error('Failed to create form'); setCreating(false); return }
    router.push(`/builder/${data.id}`)
  }

  async function deleteForm(id: string, title: string) {
    if (!confirm(`Delete "${title}" and all its responses?`)) return
    setDeletingId(id)
    const supabase = createClient()
    const { error } = await supabase.from('forms').delete().eq('id', id)
    if (error) { toast.error('Failed to delete'); setDeletingId(null); return }
    setForms(prev => prev.filter(f => f.id !== id))
    toast.success('Form deleted')
    setDeletingId(null)
  }

  function fmt(s: string) {
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <header className="h-14 bg-[#0f0f0f] border-b border-[#1a1a1a] flex items-center px-6 sticky top-0 z-40">
        <div className="flex items-center gap-2 mr-auto">
          <div className="w-6 h-6 bg-[#facc15] rounded-md flex items-center justify-center">
            <span className="text-black font-black text-xs">A</span>
          </div>
          <span className="font-bold">Askly</span>
        </div>
        <button onClick={signOut} className="flex items-center gap-1.5 text-sm text-[#888] hover:text-white transition-colors px-2 py-1.5 rounded-lg hover:bg-[#1a1a1a]">
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Forms</h1>
            <p className="text-[#888] text-sm mt-1">{forms.length} form{forms.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={createForm} disabled={creating}
            className="flex items-center gap-2 bg-[#facc15] text-black font-semibold px-4 py-2.5 rounded-xl hover:bg-[#fbbf24] transition-all text-sm disabled:opacity-60">
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New form
          </button>
        </div>

        {forms.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl flex items-center justify-center mb-5">
              <FileText className="w-7 h-7 text-[#555]" />
            </div>
            <h2 className="text-lg font-semibold mb-2">No forms yet</h2>
            <p className="text-[#888] text-sm mb-6">Create your first form and start collecting responses</p>
            <button onClick={createForm} disabled={creating}
              className="flex items-center gap-2 bg-[#facc15] text-black font-semibold px-5 py-2.5 rounded-xl hover:bg-[#fbbf24] transition-colors text-sm">
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Create your first form
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence initial={false}>
              {forms.map((form, i) => (
                <motion.div key={form.id}
                  initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }}
                  className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5 hover:border-[#3a3a3a] transition-colors group flex flex-col">
                  <div className="flex items-start justify-between mb-auto">
                    <div className="w-9 h-9 bg-[#facc15]/10 rounded-xl flex items-center justify-center">
                      <FileText className="w-4 h-4 text-[#facc15]" />
                    </div>
                    <button onClick={() => deleteForm(form.id, form.title)} disabled={deletingId === form.id}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-[#555] hover:text-red-400 hover:bg-red-400/10 transition-all">
                      {deletingId === form.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>

                  <h3 className="font-semibold mt-3 mb-1 truncate">{form.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-[#666] mb-4">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{fmt(form.created_at)}</span>
                    <span className="flex items-center gap-1"><BarChart3 className="w-3 h-3" />{form.response_count} response{form.response_count !== 1 ? 's' : ''}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#2a2a2a]">
                    <Link href={`/builder/${form.id}`}
                      className="flex-1 text-center text-xs font-medium text-[#f5f5f5] bg-[#252525] hover:bg-[#2d2d2d] py-2 rounded-lg transition-colors">
                      Edit
                    </Link>
                    <Link href={`/responses/${form.id}`}
                      className="flex-1 text-center text-xs font-medium text-[#f5f5f5] bg-[#252525] hover:bg-[#2d2d2d] py-2 rounded-lg transition-colors">
                      Responses
                    </Link>
                    <a href={`/f/${form.slug}`} target="_blank" rel="noopener noreferrer"
                      className="p-2 text-[#555] hover:text-[#facc15] bg-[#252525] hover:bg-[#2d2d2d] rounded-lg transition-colors">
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
