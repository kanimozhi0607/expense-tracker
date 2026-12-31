import { useEffect, useState } from 'react'
import { api } from './api.js'
import AuthForm from './AuthForm.jsx'
import Dashboard from './Dashboard.jsx'
import Transactions from './Transactions.jsx'
import Budgets from './Budgets.jsx'
import Goals from './Goals.jsx'

const PAGES = { Dashboard, Transactions, Budgets, 'Savings Goals': Goals }

export default function App() {
  const [user, setUser] = useState(undefined) // undefined means still checking
  const [page, setPage] = useState('Dashboard')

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
      setPage('Dashboard')
    } catch (err) {
      alert(err.message)
    }
  }

  const Page = PAGES[page]

  return (
    <div className="min-h-screen md:flex">
      <aside className="flex flex-wrap items-center gap-2 border-b border-slate-800 bg-slate-900 p-4 md:w-56 md:flex-col md:items-stretch md:border-r md:border-b-0">
        <h1 className="mr-auto text-2xl font-bold text-violet-400 md:mr-0 md:mb-4">SmartSpend</h1>
        {Object.keys(PAGES).map((name) => (
          <button key={name} onClick={() => setPage(name)} className={`rounded-lg px-3 py-2 text-left ${page === name ? 'bg-violet-600' : 'hover:bg-slate-800'}`}>
            {name}
          </button>
        ))}
        <p className="text-sm text-slate-400 md:mt-auto">{user.name}</p>
        <button onClick={logout} className="rounded-lg border border-slate-700 px-3 py-2">Log out</button>
      </aside>
      <main className="mx-auto w-full max-w-4xl flex-1 p-4 md:p-6">
        <Page />
      </main>
    </div>
  )
}
