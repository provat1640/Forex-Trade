'use client'

import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'

interface Props {
  supabase: SupabaseClient
  onDone: () => void
}

export default function AuthPanel({ supabase, onDone }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password })
        if (err) throw err
        onDone()
      } else {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        })
        if (err) throw err
        if (data.session) onDone()
        else setInfo('Account created. Check your email to confirm, then sign in.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }

  const input =
    'w-full rounded-lg border border-line bg-obsidian px-3 py-2 text-sm text-white outline-none focus:border-gold'

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex gap-2 text-sm font-semibold">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`flex-1 rounded-lg px-3 py-2 ${mode === m ? 'btn-gold' : 'border border-line text-slate-300'}`}
          >
            {m === 'login' ? 'Sign in' : 'Create account'}
          </button>
        ))}
      </div>
      {mode === 'register' && (
        <input className={input} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
      )}
      <input
        className={input}
        type="email"
        required
        placeholder="Email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className={input}
        type="password"
        required
        minLength={8}
        placeholder="Password (min 8 characters)"
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p className="text-xs text-bear">{error}</p>}
      {info && <p className="text-xs text-bull">{info}</p>}
      <button disabled={busy} className="btn-gold w-full rounded-lg px-3 py-2 text-sm disabled:opacity-60">
        {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
      </button>
    </form>
  )
}
