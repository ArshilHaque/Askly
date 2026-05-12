'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import type { Form, Question } from '@/lib/types'
import { Check, Loader2, ArrowRight, ArrowLeft } from 'lucide-react'

export default function RespondentView({ form, questions }: { form: Form; questions: Question[] }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [direction, setDirection] = useState(1)

  const current = questions[index]
  const isLast = index === questions.length - 1
  const progress = questions.length > 0 ? (index / questions.length) * 100 : 0

  const advance = useCallback(async () => {
    if (!current) return
    if (current.required && !answers[current.id]?.trim()) {
      setError('This question is required'); return
    }
    setError('')

    if (!isLast) { setDirection(1); setIndex(i => i + 1); return }

    setSubmitting(true)
    const supabase = createClient()
    const { data: response, error: respErr } = await supabase
      .from('responses').insert({ form_id: form.id }).select().single()

    if (respErr || !response) {
      setError('Failed to submit. Please try again.'); setSubmitting(false); return
    }

    const toInsert = questions
      .filter(q => answers[q.id] !== undefined)
      .map(q => ({ response_id: response.id, question_id: q.id, value: answers[q.id] ?? '' }))

    if (toInsert.length > 0) await supabase.from('answers').insert(toInsert)

    setSubmitted(true)
    setSubmitting(false)
  }, [current, answers, isLast, form.id, questions])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Enter' || e.shiftKey) return
      if ((e.target as HTMLElement).tagName === 'TEXTAREA') return
      e.preventDefault(); advance()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advance])

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-2xl font-bold mb-2">{form.title}</h1>
        <p className="text-[#888]">This form has no questions yet.</p>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-center px-6">
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring', bounce: 0.4 }}>
          <div className="w-20 h-20 bg-[#facc15] rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10 text-black" strokeWidth={3} />
          </div>
          <h1 className="text-3xl font-bold mb-3">All done!</h1>
          <p className="text-[#888] max-w-sm mb-8">
            Thanks for filling out <span className="text-white font-medium">{form.title}</span>. Your response has been recorded.
          </p>
          <Link href="/" className="inline-flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] text-sm px-5 py-3 rounded-xl hover:border-[#3a3a3a] transition-colors">
            ← Back to home
          </Link>
        </motion.div>
      </div>
    )
  }

  const variants = {
    enter: (d: number) => ({ opacity: 0, y: d > 0 ? 40 : -40 }),
    center: { opacity: 1, y: 0 },
    exit: (d: number) => ({ opacity: 0, y: d > 0 ? -40 : 40 }),
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col">
      <div className="h-1 bg-[#1a1a1a] fixed top-0 left-0 right-0 z-50">
        <motion.div className="h-full bg-[#facc15] rounded-full"
          animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
      </div>
      <div className="fixed top-5 left-6 text-xs text-[#444] font-medium z-50 truncate max-w-xs">{form.title}</div>
      <div className="fixed top-5 right-6 text-xs text-[#555] z-50">{index + 1} / {questions.length}</div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-20 pb-36 overflow-hidden">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div key={current.id} custom={direction}
              variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}>
              {current.description && (
                <p className="text-sm text-[#666] mb-4 leading-relaxed">{current.description}</p>
              )}
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-2">
                {current.title || <span className="text-[#444]">Untitled question</span>}
                {current.required && <span className="text-[#facc15] ml-1">*</span>}
              </h2>
              <div className="mt-8">
                <QuestionInput question={current} value={answers[current.id] ?? ''}
                  onChange={v => { setAnswers(p => ({ ...p, [current.id]: v })); setError('') }}
                  onSubmit={advance} />
              </div>
              <AnimatePresence>
                {error && (
                  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="text-sm text-red-400 mt-4">{error}</motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 px-6 pb-8 pt-12 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/90 to-transparent flex items-center justify-center gap-4">
        {index > 0 && (
          <button onClick={() => { setDirection(-1); setIndex(i => i - 1); setError('') }}
            className="p-3 bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#3a3a3a] rounded-xl text-[#888] hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <button onClick={advance} disabled={submitting}
          className="flex items-center gap-2 bg-[#facc15] text-black font-bold px-7 py-3.5 rounded-xl hover:bg-[#fbbf24] transition-all active:scale-95 disabled:opacity-60 text-sm">
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
            <>{isLast ? 'Submit' : 'OK'}{isLast ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}</>
          )}
        </button>
        {!isLast && (
          <span className="text-xs text-[#444]">
            press <kbd className="bg-[#1a1a1a] border border-[#2a2a2a] px-1.5 py-0.5 rounded text-[#666] text-xs">Enter ↵</kbd>
          </span>
        )}
      </div>
    </div>
  )
}

function QuestionInput({ question, value, onChange, onSubmit }: {
  question: Question; value: string; onChange: (v: string) => void; onSubmit: () => void
}) {
  switch (question.type) {
    case 'short_text': case 'email': case 'number':
      return (
        <input type={question.type === 'email' ? 'email' : question.type === 'number' ? 'number' : 'text'}
          value={value} onChange={e => onChange(e.target.value)} onKeyDown={e => e.key === 'Enter' && onSubmit()}
          autoFocus
          placeholder={question.type === 'email' ? 'your@email.com' : question.type === 'number' ? 'Enter a number…' : 'Type your answer…'}
          className="w-full bg-transparent border-0 border-b-2 border-[#2a2a2a] focus:border-[#facc15] text-xl text-white placeholder:text-[#2a2a2a] pb-3 transition-colors" />
      )
    case 'long_text':
      return (
        <textarea value={value} onChange={e => onChange(e.target.value)} autoFocus rows={4}
          placeholder="Type your answer…"
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] focus:border-[#facc15] rounded-xl px-4 py-3 text-base text-white placeholder:text-[#333] transition-colors resize-none" />
      )
    case 'multiple_choice':
      return (
        <div className="space-y-3">
          {(question.options ?? []).map((opt, i) => (
            <motion.button key={i} onClick={() => onChange(opt)} whileHover={{ x: 4 }} transition={{ duration: 0.1 }}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-colors ${
                value === opt ? 'border-[#facc15] bg-[#facc15]/10 text-[#facc15]' : 'border-[#2a2a2a] hover:border-[#3a3a3a] text-[#f5f5f5]'
              }`}>
              <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                value === opt ? 'border-[#facc15] bg-[#facc15] text-black' : 'border-[#444] text-[#666]'
              }`}>{value === opt ? <Check className="w-3.5 h-3.5" /> : String.fromCharCode(65 + i)}</span>
              <span className="font-medium">{opt}</span>
            </motion.button>
          ))}
        </div>
      )
    case 'rating':
      return (
        <div className="flex gap-3 flex-wrap">
          {[1,2,3,4,5].map(n => (
            <motion.button key={n} onClick={() => onChange(String(n))} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
              className={`w-14 h-14 rounded-xl border-2 text-lg font-bold transition-all ${
                value === String(n) ? 'border-[#facc15] bg-[#facc15] text-black' : 'border-[#2a2a2a] hover:border-[#facc15]/50 text-[#888]'
              }`}>{n}</motion.button>
          ))}
        </div>
      )
    case 'yes_no':
      return (
        <div className="flex gap-4">
          {['Yes', 'No'].map(opt => (
            <motion.button key={opt} onClick={() => onChange(opt)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className={`flex items-center gap-3 px-8 py-4 rounded-xl border-2 font-semibold text-base transition-all ${
                value === opt ? 'border-[#facc15] bg-[#facc15]/10 text-[#facc15]' : 'border-[#2a2a2a] hover:border-[#3a3a3a] text-[#888]'
              }`}>
              {opt === 'Yes'
                ? <Check className={`w-5 h-5 ${value === opt ? 'text-[#facc15]' : 'text-green-400'}`} />
                : <span className={`text-lg ${value === opt ? 'text-[#facc15]' : 'text-red-400'}`}>✕</span>}
              {opt}
            </motion.button>
          ))}
        </div>
      )
    default: return null
  }
}
