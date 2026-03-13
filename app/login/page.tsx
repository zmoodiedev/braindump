'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  async function handleGoogleLogin() {
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) {
      setError(error.message)
    } else {
      setMagicLinkSent(true)
    }
    setLoading(false)
  }

  if (magicLinkSent) {
    return <CheckEmailScreen email={email} onBack={() => setMagicLinkSent(false)} />
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      {/* Ambient background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(124,109,250,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-8">
        {/* Logo / Wordmark */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
            style={{
              background: 'var(--gradient-accent)',
              boxShadow: '0 0 40px var(--color-accent-glow-strong)',
            }}
          >
            🧠
          </div>
          <h1
            className="text-5xl font-bold tracking-tight"
            style={{
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.03em',
              background: 'var(--gradient-accent)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            BrainDump
          </h1>
          <p
            className="text-base leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Brain dump. AI organizes.
            <br />
            Your thoughts, finally under control.
          </p>
        </div>

        {/* Auth card */}
        <div
          className="flex w-full flex-col gap-4 rounded-2xl p-6"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
          }}
        >
          {/* Google button */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="tap-feedback flex h-12 w-full items-center justify-center gap-3 rounded-xl font-medium transition-all"
            style={{
              background: 'var(--gradient-accent)',
              color: '#fff',
              fontSize: '15px',
              fontFamily: 'var(--font-body)',
              boxShadow: loading ? 'none' : '0 0 24px var(--color-accent-glow)',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? (
              <Spinner />
            ) : (
              <GoogleIcon />
            )}
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'var(--color-border)' }} />
            <span className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
              or
            </span>
            <div className="h-px flex-1" style={{ background: 'var(--color-border)' }} />
          </div>

          {/* Magic link form */}
          <form onSubmit={handleMagicLink} className="flex flex-col gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              autoComplete="email"
              className="input-glow h-12 w-full rounded-xl px-4 text-sm transition-all"
              style={{
                background: 'var(--color-surface-high)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-primary)',
                fontFamily: 'var(--font-body)',
                outline: 'none',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--color-border-glow)'
                e.target.style.boxShadow = '0 0 0 3px var(--color-accent-glow)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--color-border)'
                e.target.style.boxShadow = 'none'
              }}
            />
            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="tap-feedback flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium transition-all"
              style={{
                background: 'var(--color-surface-high)',
                border: '1px solid var(--color-border)',
                color: email.trim() ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)',
                fontFamily: 'var(--font-body)',
                opacity: loading ? 0.6 : 1,
                cursor: !email.trim() ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? <Spinner /> : 'Send magic link →'}
            </button>
          </form>

          {/* Error */}
          {error && (
            <p
              className="rounded-lg px-3 py-2 text-sm"
              style={{
                background: 'rgba(248, 113, 113, 0.1)',
                color: 'var(--color-danger)',
                border: '1px solid rgba(248, 113, 113, 0.2)',
              }}
            >
              {error}
            </p>
          )}
        </div>

        <p className="text-center text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
          Your data is private and only visible to you.
        </p>
      </div>
    </div>
  )
}

function CheckEmailScreen({ email, onBack }: { email: string; onBack: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6">
      <div
        className="flex w-full max-w-sm flex-col items-center gap-6 rounded-2xl p-8 text-center"
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div className="text-5xl">📬</div>
        <div className="flex flex-col gap-2">
          <h2
            className="text-xl font-semibold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
          >
            Check your inbox
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            We sent a magic link to{' '}
            <span style={{ color: 'var(--color-text-primary)' }}>{email}</span>.
            <br />
            Click it to sign in — no password needed.
          </p>
        </div>
        <button
          onClick={onBack}
          className="tap-feedback text-sm transition-colors"
          style={{ color: 'var(--color-text-tertiary)' }}
        >
          Use a different email
        </button>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
        fill="rgba(255,255,255,0.9)"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
        fill="rgba(255,255,255,0.9)"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
        fill="rgba(255,255,255,0.9)"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
        fill="rgba(255,255,255,0.9)"
      />
    </svg>
  )
}

function Spinner() {
  return (
    <svg
      className="animate-spin"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
