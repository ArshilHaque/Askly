'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import type { Form, Question } from '@/lib/types'
import { Check, Loader2, ArrowRight, ArrowLeft } from 'lucide-react'
import {
  parseDesign, getBgStyle, getButtonRadius,
  getContrastColor, getThemeTokens, loadGoogleFont,
} from '@/lib/design'

export default function RespondentView({ form, questions }: { form: Form; questions: Question[] }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [direction, setDirection] = useState(1)

  const design = parseDesign(form.design)
  const tokens = getThemeTokens(design.theme)
  const btnRadius = getButtonRadius(design.buttonStyle)
  const accentContrast = getContrastColor(design.accent)
  const bgStyle = getBgStyle(design)
  const isImageBg = design.bg.type === 'image' && design.bg.imageUrl

  useEffect(() => { loadGoogleFont(design.font) }, [design.font])

  const current = questions[index]
  const isLast = index === questions.length - 1
  const progress = questions.length > 0 ? (index / questions.length) * 100 : 0

  const answersRef = useRef(answers)
  answersRef.current = answers

  const advance = useCallback(async () => {
    if (!current) return
    const latestAnswers = answersRef.current
    if (current.required && !latestAnswers[current.id]?.trim()) {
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
      .filter(q => latestAnswers[q.id] !== undefined)
      .map(q => ({ response_id: response.id, question_id: q.id, value: latestAnswers[q.id] ?? '' }))

    if (toInsert.length > 0) await supabase.from('answers').insert(toInsert)

    setSubmitted(true)
    setSubmitting(false)
  }, [current, isLast, form.id, questions])

  const advanceRef = useRef(advance)
  advanceRef.current = advance

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Enter' || e.shiftKey) return
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'TEXTAREA' || tag === 'BUTTON') return
      e.preventDefault(); advanceRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const containerStyle = isImageBg
    ? { backgroundImage: bgStyle as string, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }
    : { background: bgStyle }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6"
        style={{ ...containerStyle, fontFamily: `'${design.font}', sans-serif`, color: tokens.text }}>
        <h1 className="text-2xl font-bold mb-2">{form.title}</h1>
        <p style={{ color: tokens.textMuted }}>This form has no questions yet.</p>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6"
        style={{ ...containerStyle, fontFamily: `'${design.font}', sans-serif`, color: tokens.text }}>
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring', bounce: 0.4 }}>
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ background: design.accent }}>
            <Check className="w-10 h-10" strokeWidth={3} style={{ color: accentContrast }} />
          </div>
          <h1 className="text-3xl font-bold mb-3" style={{ color: tokens.text }}>All done!</h1>
          <p className="max-w-sm mb-8" style={{ color: tokens.textMuted }}>
            Thanks for filling out <span style={{ color: tokens.text }} className="font-medium">{form.title}</span>. Your response has been recorded.
          </p>
          <Link href="/"
            className="inline-flex items-center gap-2 text-sm px-5 py-3 rounded-xl transition-colors"
            style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, color: tokens.text }}>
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

  const bottomGradient = isImageBg
    ? 'linear-gradient(to top, rgba(0,0,0,0.75) 60%, transparent)'
    : `linear-gradient(to top, ${design.bg.type === 'solid' ? design.bg.color : 'rgba(0,0,0,0.6)'} 60%, transparent)`

  return (
    <div className="min-h-screen flex flex-col" style={{ ...containerStyle, fontFamily: `'${design.font}', sans-serif` }}>
      {/* Progress bar */}
      <div className="h-1 fixed top-0 left-0 right-0 z-50" style={{ background: tokens.border }}>
        <motion.div className="h-full rounded-full"
          style={{ background: design.accent }}
          animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
      </div>
      <div className="fixed top-5 left-6 text-xs font-medium z-50 truncate max-w-xs" style={{ color: tokens.textMuted }}>{form.title}</div>
      <div className="fixed top-5 right-6 text-xs z-50" style={{ color: tokens.textMuted }}>{index + 1} / {questions.length}</div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-20 pb-36 overflow-hidden">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div key={current.id} custom={direction}
              variants={variants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.3, ease: 'easeOut' }}>
              {current.description && (
                <p className="text-sm mb-4 leading-relaxed" style={{ color: tokens.textMuted }}>{current.description}</p>
              )}
              <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-2" style={{ color: tokens.text }}>
                {current.title || <span style={{ color: tokens.border }}>Untitled question</span>}
                {current.required && <span className="ml-1" style={{ color: design.accent }}>*</span>}
              </h2>
              <div className="mt-8">
                <QuestionInput
                  question={current}
                  value={answers[current.id] ?? ''}
                  onChange={v => { setAnswers(p => ({ ...p, [current.id]: v })); setError('') }}
                  onSubmit={advance}
                  accent={design.accent}
                  tokens={tokens}
                />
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

      <div className="fixed bottom-0 left-0 right-0 px-6 pb-8 pt-12 flex items-center justify-center gap-4"
        style={{ background: bottomGradient }}>
        {index > 0 && (
          <button onClick={() => { setDirection(-1); setIndex(i => i - 1); setError('') }}
            className="p-3 rounded-xl transition-colors"
            style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, color: tokens.textMuted }}>
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <button onClick={advance} disabled={submitting}
          className="flex items-center gap-2 font-bold px-7 py-3.5 rounded-xl transition-all active:scale-95 disabled:opacity-60 text-sm"
          style={{ background: design.accent, color: accentContrast, borderRadius: btnRadius }}>
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (
            <>{isLast ? 'Submit' : 'OK'}{isLast ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}</>
          )}
        </button>
        {!isLast && (
          <span className="text-xs" style={{ color: tokens.border }}>
            press <kbd className="px-1.5 py-0.5 rounded text-xs" style={{ background: tokens.surface, border: `1px solid ${tokens.border}`, color: tokens.textMuted }}>Enter ↵</kbd>
          </span>
        )}
      </div>
    </div>
  )
}

function QuestionInput({ question, value, onChange, onSubmit, accent, tokens }: {
  question: Question; value: string; onChange: (v: string) => void; onSubmit: () => void
  accent: string; tokens: ReturnType<typeof getThemeTokens>
}) {
  const accentContrast = getContrastColor(accent)

  switch (question.type) {
    case 'short_text': case 'email': case 'number':
      return (
        <input type={question.type === 'email' ? 'email' : question.type === 'number' ? 'number' : 'text'}
          value={value} onChange={e => onChange(e.target.value)} onKeyDown={e => e.key === 'Enter' && onSubmit()}
          autoFocus
          placeholder={question.type === 'email' ? 'your@email.com' : question.type === 'number' ? 'Enter a number…' : 'Type your answer…'}
          className="w-full bg-transparent border-0 border-b-2 text-xl pb-3 transition-colors focus:outline-none"
          style={{ borderColor: accent, color: tokens.text }}
        />
      )
    case 'long_text':
      return (
        <textarea value={value} onChange={e => onChange(e.target.value)} autoFocus rows={4}
          placeholder="Type your answer…"
          className="w-full rounded-xl px-4 py-3 text-base transition-colors resize-none focus:outline-none border"
          style={{ background: tokens.inputBg, borderColor: tokens.border, color: tokens.text }}
        />
      )
    case 'multiple_choice':
      return (
        <div className="space-y-3">
          {(question.options ?? []).map((opt, i) => (
            <motion.button key={i} onClick={() => onChange(opt)} whileHover={{ x: 4 }} transition={{ duration: 0.1 }}
              className="w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-colors"
              style={{
                borderColor: value === opt ? accent : tokens.border,
                background: value === opt ? `${accent}15` : 'transparent',
                color: value === opt ? accent : tokens.text,
              }}>
              <span className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{
                  borderColor: value === opt ? accent : tokens.border,
                  background: value === opt ? accent : 'transparent',
                  color: value === opt ? accentContrast : tokens.textMuted,
                }}>
                {value === opt ? <Check className="w-3.5 h-3.5" /> : String.fromCharCode(65 + i)}
              </span>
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
              className="w-14 h-14 rounded-xl border-2 text-lg font-bold transition-all"
              style={{
                borderColor: value === String(n) ? accent : tokens.border,
                background: value === String(n) ? accent : 'transparent',
                color: value === String(n) ? accentContrast : tokens.textMuted,
              }}>
              {n}
            </motion.button>
          ))}
        </div>
      )
    case 'yes_no':
      return (
        <div className="flex gap-4">
          {['Yes', 'No'].map(opt => (
            <motion.button key={opt} onClick={() => onChange(opt)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              className="flex items-center gap-3 px-8 py-4 rounded-xl border-2 font-semibold text-base transition-all"
              style={{
                borderColor: value === opt ? accent : tokens.border,
                background: value === opt ? `${accent}15` : 'transparent',
                color: value === opt ? accent : tokens.textMuted,
              }}>
              {opt === 'Yes'
                ? <Check className="w-5 h-5" style={{ color: value === opt ? accent : '#4ade80' }} />
                : <span className="text-lg" style={{ color: value === opt ? accent : '#f87171' }}>✕</span>}
              {opt}
            </motion.button>
          ))}
        </div>
      )
    default: return null
  }
}
