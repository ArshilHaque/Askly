'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import type { Form, Question, Response } from '@/lib/types'
import { ArrowLeft, Download, BarChart3, Inbox, ExternalLink, X, Calendar } from 'lucide-react'

interface Props {
  form: Form
  questions: Question[]
  responses: Response[]
  answers: Array<{ response_id: string; question_id: string; value: string }>
}

export default function ResponsesView({ form, questions, responses, answers }: Props) {
  const [filter, setFilter] = useState('')
  const [selectedResponse, setSelectedResponse] = useState<Response | null>(null)

  function getAnswer(responseId: string, questionId: string) {
    return answers.find(a => a.response_id === responseId && a.question_id === questionId)?.value ?? ''
  }

  function fmtFull(s: string) {
    return new Date(s).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  }

  function fmtShort(s: string) {
    return new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  function exportCSV() {
    const headers = ['Submitted', ...questions.map(q => q.title || 'Untitled')]
    const rows = responses.map(r => [
      fmtFull(r.submitted_at),
      ...questions.map(q => `"${(getAnswer(r.id, q.id)).replace(/"/g, '""')}"`)
    ])
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    const date = new Date().toISOString().split('T')[0]
    a.download = `${form.slug}-responses-${date}.csv`
    a.click()
  }

  const filtered = filter
    ? responses.filter(r => questions.some(q => getAnswer(r.id, q.id).toLowerCase().includes(filter.toLowerCase())))
    : responses

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="h-14 bg-[#0a0a0a]/90 backdrop-blur-sm border-b border-white/[0.06] flex items-center px-6 sticky top-0 z-40">
        <div className="flex items-center gap-2.5 mr-auto">
          <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
            <span className="text-black font-black text-xs">A</span>
          </div>
          <span className="font-semibold tracking-tight">Askly</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-start gap-4 mb-6 flex-wrap">
          <Link href="/dashboard" className="p-2 text-[#444] hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors mt-0.5">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold truncate tracking-tight">{form.title}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1.5 text-sm text-[#555]">
                <BarChart3 className="w-3.5 h-3.5" />
                {responses.length} response{responses.length !== 1 ? 's' : ''}
              </span>
              <a href={`/f/${form.slug}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-[#444] hover:text-white transition-colors">
                <ExternalLink className="w-3 h-3" /> Open form
              </a>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Search responses…"
              className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors w-52 outline-none" />
            <button onClick={exportCSV} disabled={responses.length === 0}
              className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] hover:border-white/20 text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-40">
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <Link href={`/builder/${form.id}`}
              className="bg-white text-black text-sm font-bold px-4 py-2 rounded-xl hover:bg-[#f0f0f0] transition-colors">
              Edit form
            </Link>
          </div>
        </div>

        {responses.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-white/[0.04] border border-white/[0.07] rounded-2xl flex items-center justify-center mb-5">
              <Inbox className="w-7 h-7 text-[#333]" />
            </div>
            <h2 className="text-lg font-semibold mb-2">No responses yet</h2>
            <p className="text-[#555] text-sm mb-4">Share your form to start collecting responses</p>
            <a href={`/f/${form.slug}`} target="_blank" rel="noopener noreferrer"
              className="text-sm text-white hover:underline font-medium">Open form →</a>
          </motion.div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-2xl border border-white/[0.07]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/[0.06]">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[#333] uppercase tracking-wider">#</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[#333] uppercase tracking-wider whitespace-nowrap">Submitted</th>
                    {questions.map(q => (
                      <th key={q.id} className="text-left px-4 py-3 min-w-36 max-w-56">
                        <span className="block truncate text-xs font-medium text-[#555]">{q.title || 'Untitled'}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => (
                    <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => setSelectedResponse(r)}
                      className="border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors cursor-pointer">
                      <td className="px-4 py-3 text-[#333] text-xs">{filtered.length - i}</td>
                      <td className="px-4 py-3 text-[#555] whitespace-nowrap text-xs">{fmtFull(r.submitted_at)}</td>
                      {questions.map(q => {
                        const val = getAnswer(r.id, q.id)
                        return (
                          <td key={q.id} className="px-4 py-3 max-w-56">
                            <span className={`block truncate text-sm ${val ? 'text-[#ccc]' : 'text-[#2a2a2a]'}`}>
                              {val || '—'}
                            </span>
                          </td>
                        )
                      })}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && filter && (
                <div className="text-center py-10 text-[#333] text-sm">No responses match &ldquo;{filter}&rdquo;</div>
              )}
            </div>
            <p className="text-xs text-[#333] mt-3 text-right">Showing {filtered.length} of {responses.length} responses</p>
          </>
        )}
      </main>

      {/* Response detail panel */}
      <AnimatePresence>
        {selectedResponse && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40" onClick={() => setSelectedResponse(null)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0f0f0f] border-l border-white/[0.08] z-50 flex flex-col shadow-2xl">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] flex-shrink-0">
                <div>
                  <h3 className="font-semibold text-sm">Response detail</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#444] mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {fmtFull(selectedResponse.submitted_at)}
                  </div>
                </div>
                <button onClick={() => setSelectedResponse(null)}
                  className="p-1.5 text-[#444] hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                {questions.map((q, i) => {
                  const val = getAnswer(selectedResponse.id, q.id)
                  return (
                    <div key={q.id}>
                      <p className="text-xs text-[#444] uppercase tracking-wider font-medium mb-1">
                        {i + 1}. {q.title || 'Untitled question'}
                      </p>
                      <div className="bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-sm">
                        {val ? (
                          <span className="text-white break-words">{val}</span>
                        ) : (
                          <span className="text-[#333] italic">No answer</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className="px-5 py-4 border-t border-white/[0.06] flex-shrink-0">
                <p className="text-xs text-[#333] text-center">
                  Submitted {fmtShort(selectedResponse.submitted_at)}
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
