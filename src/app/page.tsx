'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, Check, ChevronRight, Star, Zap, BarChart3,
  Smartphone, Download, GitBranch, Menu, X,
} from 'lucide-react'

// ─── Nav ─────────────────────────────────────────────────────────────────────

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function scrollTo(id: string) {
    setMobileOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-[#0f0f0f]/95 backdrop-blur border-b border-[#1a1a1a]' : 'bg-transparent'
    }`}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 bg-[#facc15] rounded-md flex items-center justify-center">
            <span className="text-black font-black text-sm">A</span>
          </div>
          <span className="font-bold text-lg tracking-tight">Askly</span>
        </Link>

        {/* Center links */}
        <nav className="hidden md:flex items-center gap-1 mx-auto">
          {[['Features', 'features'], ['Pricing', 'pricing'], ['Demo', 'demo']].map(([label, id]) => (
            <button key={id} onClick={() => scrollTo(id)}
              className="text-sm text-[#888] hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors">
              {label}
            </button>
          ))}
        </nav>

        {/* Right auth */}
        <div className="hidden md:flex items-center gap-3 ml-auto">
          <Link href="/login" className="text-sm text-[#888] hover:text-white transition-colors px-3 py-2">
            Login
          </Link>
          <Link href="/signup"
            className="text-sm bg-[#facc15] text-black font-semibold px-4 py-2 rounded-lg hover:bg-[#fbbf24] transition-colors">
            Get started
          </Link>
        </div>

        {/* Mobile menu button */}
        <button onClick={() => setMobileOpen(v => !v)} className="md:hidden ml-auto text-[#888] hover:text-white p-2">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="md:hidden bg-[#0f0f0f] border-b border-[#1a1a1a] px-6 pb-4 space-y-1">
            {[['Features', 'features'], ['Pricing', 'pricing'], ['Demo', 'demo']].map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)}
                className="block w-full text-left text-sm text-[#888] hover:text-white py-2.5 px-3 rounded-lg hover:bg-white/5 transition-colors">
                {label}
              </button>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/login" onClick={() => setMobileOpen(false)}
                className="text-sm text-center text-[#888] py-2.5 border border-[#2a2a2a] rounded-lg hover:border-[#3a3a3a] transition-colors">
                Login
              </Link>
              <Link href="/signup" onClick={() => setMobileOpen(false)}
                className="text-sm text-center bg-[#facc15] text-black font-semibold py-2.5 rounded-lg hover:bg-[#fbbf24] transition-colors">
                Get started free
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

// ─── Inline demo ─────────────────────────────────────────────────────────────

const DEMO_QUESTIONS = [
  { id: 'q1', type: 'short_text',      text: 'What\'s your first name?',             placeholder: 'Type your answer…' },
  { id: 'q2', type: 'multiple_choice', text: 'What best describes your role?',       options: ['Founder / CEO', 'Product Manager', 'Designer', 'Engineer', 'Other'] },
  { id: 'q3', type: 'rating',          text: 'How painful is your current form tool?', label: '1 = Fine, 5 = Unbearable' },
  { id: 'q4', type: 'yes_no',          text: 'Would you switch to a better solution today?' },
]

function InlineDemo() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const [direction, setDirection] = useState(1)

  const q = DEMO_QUESTIONS[index]
  const progress = ((index) / DEMO_QUESTIONS.length) * 100

  function advance(value?: string) {
    const val = value ?? answers[q.id] ?? ''
    const updated = { ...answers, [q.id]: val }
    setAnswers(updated)
    if (index === DEMO_QUESTIONS.length - 1) { setDone(true); return }
    setDirection(1)
    setIndex(i => i + 1)
  }

  function restart() {
    setIndex(0); setAnswers({}); setDone(false)
  }

  const variants = {
    enter: (d: number) => ({ opacity: 0, y: d > 0 ? 30 : -30 }),
    center: { opacity: 1, y: 0 },
    exit: (d: number) => ({ opacity: 0, y: d > 0 ? -30 : 30 }),
  }

  return (
    <div className="bg-[#141414] border border-[#2a2a2a] rounded-2xl overflow-hidden shadow-2xl max-w-xl w-full mx-auto">
      {/* Progress */}
      <div className="h-1 bg-[#1e1e1e]">
        <motion.div className="h-full bg-[#facc15] rounded-full"
          animate={{ width: done ? '100%' : `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }} />
      </div>

      <div className="p-8 min-h-72 flex flex-col">
        {done ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-14 h-14 bg-[#facc15] rounded-full flex items-center justify-center">
              <Check className="w-7 h-7 text-black" strokeWidth={3} />
            </div>
            <div>
              <p className="font-bold text-lg">
                Thanks{answers['q1'] ? `, ${answers['q1']}` : ''}!
              </p>
              <p className="text-sm text-[#888] mt-1">That&rsquo;s the Askly experience.</p>
            </div>
            <button onClick={restart}
              className="text-xs text-[#facc15] hover:underline mt-1 transition-colors">
              ↺ Try again
            </button>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div key={q.id} custom={direction} variants={variants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="flex-1 flex flex-col">
              <p className="text-xs text-[#555] font-medium mb-4 uppercase tracking-wider">
                {index + 1} / {DEMO_QUESTIONS.length}
              </p>

              <h3 className="text-lg font-bold mb-1">{q.text}</h3>
              {q.type === 'rating' && q.label && (
                <p className="text-xs text-[#666] mb-5">{q.label}</p>
              )}

              <div className="mt-5 flex-1">
                {q.type === 'short_text' && (
                  <input autoFocus
                    value={answers[q.id] ?? ''}
                    onChange={e => setAnswers(p => ({ ...p, [q.id]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && advance()}
                    placeholder={q.placeholder}
                    className="w-full bg-transparent border-0 border-b-2 border-[#2a2a2a] focus:border-[#facc15] text-base text-white placeholder:text-[#333] pb-2 transition-colors"
                  />
                )}

                {q.type === 'multiple_choice' && (
                  <div className="space-y-2">
                    {q.options?.map((opt, i) => (
                      <button key={i} onClick={() => advance(opt)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm text-left transition-all ${
                          answers[q.id] === opt
                            ? 'border-[#facc15] bg-[#facc15]/10 text-[#facc15]'
                            : 'border-[#2a2a2a] hover:border-[#3a3a3a] text-[#ddd]'
                        }`}>
                        <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          answers[q.id] === opt ? 'border-[#facc15] bg-[#facc15] text-black' : 'border-[#444] text-[#555]'
                        }`}>
                          {answers[q.id] === opt ? <Check className="w-3 h-3" /> : String.fromCharCode(65 + i)}
                        </span>
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {q.type === 'rating' && (
                  <div className="flex gap-2">
                    {[1,2,3,4,5].map(n => (
                      <motion.button key={n} onClick={() => advance(String(n))}
                        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
                        className={`w-12 h-12 rounded-xl border-2 font-bold transition-all ${
                          answers[q.id] === String(n)
                            ? 'border-[#facc15] bg-[#facc15] text-black'
                            : 'border-[#2a2a2a] hover:border-[#facc15]/50 text-[#888]'
                        }`}>
                        {n}
                      </motion.button>
                    ))}
                  </div>
                )}

                {q.type === 'yes_no' && (
                  <div className="flex gap-3">
                    {['Yes', 'No'].map(opt => (
                      <motion.button key={opt} onClick={() => advance(opt)}
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl border-2 font-semibold transition-all ${
                          answers[q.id] === opt
                            ? 'border-[#facc15] bg-[#facc15]/10 text-[#facc15]'
                            : 'border-[#2a2a2a] hover:border-[#3a3a3a] text-[#888]'
                        }`}>
                        {opt === 'Yes'
                          ? <Check className={`w-4 h-4 ${answers[q.id] === opt ? 'text-[#facc15]' : 'text-green-400'}`} />
                          : <span className={answers[q.id] === opt ? 'text-[#facc15]' : 'text-red-400'}>✕</span>}
                        {opt}
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>

              {(q.type === 'short_text') && (
                <div className="flex items-center gap-3 mt-6">
                  <button onClick={() => advance()}
                    className="flex items-center gap-2 bg-[#facc15] text-black font-bold px-5 py-2.5 rounded-xl hover:bg-[#fbbf24] transition-all text-sm">
                    OK <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs text-[#444]">press <kbd className="bg-[#1a1a1a] border border-[#2a2a2a] px-1.5 py-0.5 rounded text-[#555] text-xs">Enter ↵</kbd></span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

// ─── Features ─────────────────────────────────────────────────────────────────

const FEATURES = [
  { icon: Zap,        title: 'One question at a time',  desc: 'Guided, conversational flow keeps completion rates 3× higher than traditional forms.' },
  { icon: Star,       title: 'Beautiful by default',    desc: 'Dark theme, smooth animations, and pixel-perfect design. No design skills needed.' },
  { icon: BarChart3,  title: 'Real-time responses',     desc: 'Watch submissions come in live. Every answer stored instantly in your dashboard.' },
  { icon: GitBranch,  title: 'Logic jumps',             desc: 'Show or skip questions based on previous answers. Build smart, adaptive forms.' },
  { icon: Smartphone, title: 'Mobile responsive',       desc: 'Flawless on every screen size. Optimized for thumbs, keyboards, and everything in between.' },
  { icon: Download,   title: 'Export to CSV',           desc: 'Download all your responses with one click. Take your data anywhere.' },
]

// ─── Pricing ──────────────────────────────────────────────────────────────────

const PLANS = [
  {
    name: 'Free',
    monthly: 0,
    desc: 'Perfect for getting started',
    features: ['3 forms', '100 responses / month', 'All question types', 'Shareable link', 'CSV export'],
    cta: 'Get started free',
    href: '/signup',
    highlight: false,
  },
  {
    name: 'Pro',
    monthly: 29,
    desc: 'For teams that move fast',
    features: ['Unlimited forms', '10,000 responses / month', 'Logic jumps', 'Custom thank-you page', 'Remove Askly branding', 'Priority email support'],
    cta: 'Start free trial',
    href: '/signup',
    highlight: true,
  },
  {
    name: 'Business',
    monthly: 99,
    desc: 'For serious scale',
    features: ['Everything in Pro', 'Unlimited responses', 'Team members', 'Custom domain', 'SSO / SAML', 'Dedicated support'],
    cta: 'Contact us',
    href: '/signup',
    highlight: false,
  },
]

// ─── Testimonials ─────────────────────────────────────────────────────────────

const TESTIMONIALS = [
  { initials: 'SL', name: 'Sarah Lin', role: 'Head of Growth', company: 'Beam Analytics', color: '#6366f1', text: 'We switched from Typeform and our form completion rate jumped from 34% to 71% in the first week. The one-question flow makes a huge difference.' },
  { initials: 'MK', name: 'Marcus Kim', role: 'Founder', company: 'Loopback', color: '#f59e0b', text: 'Built our entire onboarding survey in 20 minutes. Clean UI, works perfectly on mobile, and the CSV export just works. Nothing to complain about.' },
  { initials: 'PT', name: 'Priya Thapar', role: 'Product Manager', company: 'Fieldnotes', color: '#10b981', text: "Our NPS surveys went from an afterthought to something our customers actually enjoy filling out. Askly's design does the heavy lifting." },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [annual, setAnnual] = useState(false)

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#f5f5f5]">
      <Navbar />

      {/* ── Hero ── */}
      <section className="pt-40 pb-24 px-6 text-center max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          {/* Social proof pill */}
          <div className="inline-flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full px-4 py-2 text-sm text-[#888] mb-8">
            <div className="flex -space-x-1.5">
              {['#6366f1','#f59e0b','#10b981'].map((c, i) => (
                <div key={i} style={{ background: c }} className="w-5 h-5 rounded-full border-2 border-[#1a1a1a]" />
              ))}
            </div>
            <span>Trusted by <span className="text-white font-medium">500+ teams</span></span>
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.05] mb-6">
            Forms people<br />
            <span className="text-[#facc15]">actually enjoy</span>
          </h1>

          <p className="text-lg sm:text-xl text-[#888] max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop losing responses to boring forms. Askly turns your questions into a
            slick, one-at-a-time conversation that gets <span className="text-white">3× higher completion rates</span>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup"
              className="inline-flex items-center gap-2 bg-[#facc15] text-black font-bold px-8 py-4 rounded-xl hover:bg-[#fbbf24] transition-all hover:scale-[1.02] active:scale-[0.98] text-base w-full sm:w-auto justify-center">
              Start for free <ArrowRight className="w-4 h-4" />
            </Link>
            <button onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2 bg-[#1a1a1a] text-[#f5f5f5] font-semibold px-8 py-4 rounded-xl border border-[#2a2a2a] hover:border-[#3a3a3a] hover:bg-[#222] transition-all text-base w-full sm:w-auto justify-center">
              See how it works <ChevronRight className="w-4 h-4 text-[#666]" />
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-6 mt-10 text-xs text-[#555]">
            {['No credit card required', 'Free forever plan', 'Set up in 2 minutes'].map((t, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#facc15]" />{t}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Live Demo ── */}
      <section id="demo" className="py-24 px-6 bg-[#0a0a0a]">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <span className="inline-block text-xs font-semibold text-[#facc15] uppercase tracking-widest mb-3">
              Try it yourself
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">See the experience live</h2>
            <p className="text-[#888]">This is exactly what your respondents will see. Go ahead — answer the questions.</p>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}>
          <InlineDemo />
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="text-center mb-14">
            <span className="inline-block text-xs font-semibold text-[#facc15] uppercase tracking-widest mb-3">Features</span>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Everything you need, nothing you don&rsquo;t</h2>
            <p className="text-[#888] max-w-xl mx-auto">Built for speed, designed for results. Ship your first form in under 5 minutes.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.4 }}
                className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 hover:border-[#3a3a3a] transition-colors group">
                <div className="w-10 h-10 bg-[#facc15]/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#facc15]/20 transition-colors">
                  <f.icon className="w-5 h-5 text-[#facc15]" />
                </div>
                <h3 className="font-semibold mb-1.5">{f.title}</h3>
                <p className="text-sm text-[#888] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 px-6 bg-[#0a0a0a]">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="text-center mb-12">
            <span className="inline-block text-xs font-semibold text-[#facc15] uppercase tracking-widest mb-3">Pricing</span>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Simple, transparent pricing</h2>
            <p className="text-[#888] mb-8">Start free. Upgrade when you need to.</p>

            {/* Annual toggle */}
            <div className="inline-flex items-center gap-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-1">
              <button onClick={() => setAnnual(false)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!annual ? 'bg-[#facc15] text-black' : 'text-[#888] hover:text-white'}`}>
                Monthly
              </button>
              <button onClick={() => setAnnual(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${annual ? 'bg-[#facc15] text-black' : 'text-[#888] hover:text-white'}`}>
                Annual
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${annual ? 'bg-black/20 text-black' : 'bg-[#facc15]/20 text-[#facc15]'}`}>
                  −20%
                </span>
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PLANS.map((plan, i) => {
              const price = annual && plan.monthly > 0
                ? Math.round(plan.monthly * 0.8)
                : plan.monthly
              return (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.4 }}
                  className={`relative rounded-2xl p-6 flex flex-col ${
                    plan.highlight
                      ? 'bg-[#facc15] text-black border-2 border-[#facc15]'
                      : 'bg-[#1a1a1a] border border-[#2a2a2a]'
                  }`}>
                  {plan.highlight && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-black text-[#facc15] text-xs font-bold px-3 py-1 rounded-full border border-[#facc15]/30">
                      Most popular
                    </div>
                  )}

                  <div className="mb-6">
                    <h3 className={`font-bold text-lg mb-1 ${plan.highlight ? 'text-black' : 'text-white'}`}>
                      {plan.name}
                    </h3>
                    <p className={`text-sm mb-4 ${plan.highlight ? 'text-black/70' : 'text-[#888]'}`}>{plan.desc}</p>
                    <div className="flex items-end gap-1">
                      <span className={`text-4xl font-extrabold ${plan.highlight ? 'text-black' : 'text-white'}`}>
                        ${price}
                      </span>
                      <span className={`text-sm mb-1.5 ${plan.highlight ? 'text-black/60' : 'text-[#666]'}`}>/mo</span>
                    </div>
                    {annual && plan.monthly > 0 && (
                      <p className={`text-xs mt-1 ${plan.highlight ? 'text-black/60' : 'text-[#555]'}`}>
                        billed annually (${price * 12}/yr)
                      </p>
                    )}
                  </div>

                  <ul className="space-y-2.5 mb-8 flex-1">
                    {plan.features.map((feat, j) => (
                      <li key={j} className={`flex items-center gap-2.5 text-sm ${plan.highlight ? 'text-black' : 'text-[#ccc]'}`}>
                        <Check className={`w-4 h-4 flex-shrink-0 ${plan.highlight ? 'text-black' : 'text-[#facc15]'}`} />
                        {feat}
                      </li>
                    ))}
                  </ul>

                  <Link href={plan.href}
                    className={`w-full text-center py-3 rounded-xl font-bold text-sm transition-all ${
                      plan.highlight
                        ? 'bg-black text-[#facc15] hover:bg-[#111]'
                        : 'bg-[#facc15] text-black hover:bg-[#fbbf24]'
                    }`}>
                    {plan.cta}
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="text-center mb-14">
            <div className="flex items-center justify-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-[#facc15] text-[#facc15]" />)}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Teams love Askly</h2>
            <p className="text-[#888]">Don&rsquo;t take our word for it.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.4 }}
                className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 hover:border-[#3a3a3a] transition-colors">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-[#facc15] text-[#facc15]" />)}
                </div>
                <p className="text-sm text-[#ccc] leading-relaxed mb-6">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div style={{ background: t.color }}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-[#666]">{t.role}, {t.company}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-24 px-6 bg-[#0a0a0a]">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.5 }}
          className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl sm:text-5xl font-extrabold mb-4 leading-tight">
            Ready to build forms people <span className="text-[#facc15]">love</span>?
          </h2>
          <p className="text-[#888] mb-8">Join 500+ teams using Askly to collect better responses.</p>
          <Link href="/signup"
            className="inline-flex items-center gap-2 bg-[#facc15] text-black font-bold px-10 py-4 rounded-xl hover:bg-[#fbbf24] transition-all hover:scale-[1.02] active:scale-[0.98] text-base">
            Start for free <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-xs text-[#555] mt-4">No credit card required · Free forever plan available</p>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[#1a1a1a] py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-[#facc15] rounded-md flex items-center justify-center">
                  <span className="text-black font-black text-xs">A</span>
                </div>
                <span className="font-bold">Askly</span>
              </div>
              <p className="text-xs text-[#555] max-w-xs">
                Beautiful, conversational forms that get real answers from real people.
              </p>
            </div>

            <div className="flex gap-16 text-sm">
              <div>
                <p className="font-semibold mb-3 text-white text-xs uppercase tracking-wider">Product</p>
                <div className="space-y-2">
                  {[['Features', '#features'], ['Pricing', '#pricing'], ['Demo', '#demo']].map(([l, h]) => (
                    <a key={l} href={h} className="block text-[#666] hover:text-white transition-colors text-sm">{l}</a>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold mb-3 text-white text-xs uppercase tracking-wider">Company</p>
                <div className="space-y-2">
                  {[['Blog', '#'], ['Docs', '#'], ['Support', '#']].map(([l, h]) => (
                    <a key={l} href={h} className="block text-[#666] hover:text-white transition-colors text-sm">{l}</a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#1a1a1a] flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-[#444]">© {new Date().getFullYear()} Askly. All rights reserved.</p>
            <div className="flex gap-4 text-xs text-[#555]">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
