import { useState, type FormEvent } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'

export function LoginScreen() {
  const [mode, setMode] = useState<'sign_in' | 'sign_up'>('sign_in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    const { error: authError } =
      mode === 'sign_in'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

    setSubmitting(false)
    if (authError) setError(authError.message)
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-bg px-6">
      <h1 className="font-display text-3xl font-semibold text-text-primary">Fitness Coach</h1>
      <p className="mt-1 text-text-secondary">
        {mode === 'sign_in' ? 'Sign in to your training.' : 'Create your account.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-touch-sm rounded-md border border-border bg-surface px-4 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
        />
        <input
          type="password"
          required
          minLength={6}
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-touch-sm rounded-md border border-border bg-surface px-4 text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
        />

        {error && <p className="text-sm text-error">{error}</p>}

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Please wait…' : mode === 'sign_in' ? 'Sign in' : 'Sign up'}
        </Button>
      </form>

      <button
        type="button"
        onClick={() => setMode(mode === 'sign_in' ? 'sign_up' : 'sign_in')}
        className="mt-6 text-sm text-text-secondary underline-offset-4 hover:underline"
      >
        {mode === 'sign_in' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
      </button>
    </div>
  )
}
