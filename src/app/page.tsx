'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Zap, Shield, BarChart3 } from 'lucide-react'

const features = [
  { icon: Zap,        title: 'One question at a time', desc: 'Keep respondents focused with a conversational flow that feels natural.' },
  { icon: Shield,     title: 'Beautiful by default',   desc: 'Dark theme, smooth animations, and pixel-perfect design out of the box.' },
  { icon: BarChart3,  title: 'Real-time responses',    desc: 'Watch responses come in and export to CSV whenever you need.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#f5f5f5] flex flex-col">
      <header className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[#facc15] rounded-md flex items-center justify-center">
            <span className="text-black font-black text-sm">A</span>
          </div>
          <span className="font-bold text-lg tracking-tight">Askly</span>
        </div>
        <Link href="/dashboard"
          className="text-sm bg-[#facc15] text-black font-semibold px-4 py-2 rounded-lg hover:bg-[#fbbf24] transition-colors">
          Open demo →
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center max-w-5xl mx-auto w-full">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
          <div className="inline-flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full px-4 py-2 text-sm text-[#888] mb-8">
            <span className="w-2 h-2 bg-[#facc15] rounded-full animate-pulse" />
            Interactive demo — no login required
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.05] mb-6">
            Forms people<br />
            <span className="text-[#facc15]">actually enjoy</span>
          </h1>
          <p className="text-lg sm:text-xl text-[#888] max-w-2xl mx-auto mb-10 leading-relaxed">
            Askly turns your questions into beautiful, conversational experiences. One question at a time,
            smooth animations, and real-time analytics.
          </p>

          <Link href="/dashboard"
            className="inline-flex items-center gap-2 bg-[#facc15] text-black font-bold px-8 py-4 rounded-xl hover:bg-[#fbbf24] transition-all hover:scale-[1.02] active:scale-[0.98] text-base">
            Try the demo
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {/* Mock preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
          className="mt-20 w-full max-w-xl"
        >
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden shadow-2xl">
            <div className="h-1 bg-[#2a2a2a]">
              <div className="h-full bg-[#facc15] w-2/5 rounded-full" />
            </div>
            <div className="p-8 text-left">
              <p className="text-xs text-[#555] mb-3 uppercase tracking-widest font-medium">2 / 5</p>
              <h3 className="text-xl font-semibold mb-6">Which plan are you most interested in?</h3>
              <div className="space-y-2.5">
                {['Starter (Free)', 'Pro ($29/mo)', 'Business ($99/mo)', 'Enterprise'].map((opt, i) => (
                  <div key={i} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    i === 1 ? 'border-[#facc15] bg-[#facc15]/10 text-[#facc15]' : 'border-[#2a2a2a] text-[#f5f5f5]'
                  }`}>
                    <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                      i === 1 ? 'border-[#facc15] bg-[#facc15] text-black' : 'border-[#444]'
                    }`}>{i === 1 ? '✓' : String.fromCharCode(65 + i)}</span>
                    <span className="text-sm">{opt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-5 w-full"
        >
          {features.map((f, i) => (
            <div key={i} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 text-left hover:border-[#3a3a3a] transition-colors">
              <div className="w-10 h-10 bg-[#facc15]/10 rounded-xl flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-[#facc15]" />
              </div>
              <h3 className="font-semibold mb-1.5">{f.title}</h3>
              <p className="text-sm text-[#888] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>

      <footer className="text-center py-6 text-xs text-[#444] border-t border-[#1a1a1a]">
        Built with Next.js 14, Tailwind CSS &amp; Framer Motion
      </footer>
    </div>
  )
}
