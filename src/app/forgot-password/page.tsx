'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Loader2, ArrowLeft, Mail } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/reset-password`,
    })
    if (error) {
      toast.error(error.message)
      setLoading(false)
    } else {
      setSent(true)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }} className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2.5 mb-10 justify-center">
          <div className="w-7 h-7 bg-white rounded-md flex items-center justify-center">
            <span className="text-black font-black text-sm">A</span>
          </div>
          <span className="font-semibold text-lg tracking-tight">Askly</span>
        </Link>

        {sent ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="text-center">
            <div className="w-16 h-16 bg-white/[0.05] border border-white/[0.1] rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Mail className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-xl font-bold mb-2 tracking-tight">Check your email</h1>
            <p className="text-[#555] text-sm mb-6 leading-relaxed">
              We sent a password reset link to <span className="text-white font-medium">{email}</span>. Check your inbox and follow the link to reset your password.
            </p>
            <Link href="/login" className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
            </Link>
          </motion.div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center mb-1 tracking-tight">Reset password</h1>
            <p className="text-[#555] text-sm text-center mb-8">
              Enter your email and we&rsquo;ll send you a reset link
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#888] mb-1.5">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  required placeholder="you@example.com"
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#333] focus:border-white/30 transition-colors outline-none" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-[#f0f0f0] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Send reset link
              </button>
            </form>
            <p className="text-center text-sm text-[#444] mt-6">
              Remembered it?{' '}
              <Link href="/login" className="text-white hover:underline font-medium">Sign in</Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  )
}
