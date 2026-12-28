import { useEffect, useState } from 'react'
import { api } from './api.js'
import AuthForm from './AuthForm.jsx'

export default function App() {
  const [user, setUser] = useState(undefined) // undefined means still checking

  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
  }, [])

  if (user === undefined) return <p className="p-6">Loading...</p>
  if (!user) return <AuthForm onLogin={setUser} />

  async function logout() {
    try {
      await api('/auth/logout', undefined, 'POST')
      setUser(null)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-violet-400">SmartSpend</h1>
        <button onClick={logout} className="rounded-lg border border-slate-700 px-4 py-2">Log out</button>
      </header>
      <p className="mt-8 text-lg">Welcome, {user.name}.</p>
    </main>
  )
}
