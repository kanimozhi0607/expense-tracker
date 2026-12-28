import { useState } from 'react'
import { api } from './api.js'

const inputClass =
  'w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 outline-none focus:border-violet-500'

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const form = Object.fromEntries(new FormData(event.currentTarget))
      const { user } = await api(isNew ? '/auth/register' : '/auth/login', form)
      onLogin(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-3xl font-bold text-violet-400">SmartSpend</h1>
        <p className="text-slate-400">{isNew ? 'Create your account' : 'Log in to your account'}</p>
        {isNew && <input className={inputClass} name="name" placeholder="Name" aria-label="Name" maxLength="60" required />}
        <input className={inputClass} name="email" type="email" placeholder="Email" aria-label="Email" required />
        <input className={inputClass} name="password" type="password" placeholder="Password" aria-label="Password" minLength="8" required />
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-violet-600 py-2 font-semibold hover:bg-violet-500 disabled:opacity-50">
          {isNew ? 'Sign up' : 'Log in'}
        </button>
        <button
          type="button"
          className="text-sm text-blue-400"
          onClick={() => {
            setIsNew(!isNew)
            setError('')
          }}
        >
          {isNew ? 'I already have an account' : 'Create an account'}
        </button>
      </form>
    </main>
  )
}
