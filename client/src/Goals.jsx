import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { cardClass, inputClass, money } from './shared.js'
import Progress from './Progress.jsx'

export default function Goals() {
  const [goals, setGoals] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(
    () => api('/goals').then((d) => setGoals(d.goals)).catch((e) => setError(e.message)),
    [],
  )

  useEffect(() => { load() }, [load])

  async function run(action) {
    setError('')
    try {
      await action()
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  // Sends a form to the server, then clears it
  function submit(path) {
    return (e) => {
      e.preventDefault()
      const form = e.currentTarget
      run(async () => {
        await api(path, Object.fromEntries(new FormData(form)))
        form.reset()
      })
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Savings Goals</h2>
      <form onSubmit={submit('/goals')} className={`${cardClass} flex flex-wrap items-center gap-3`}>
        <input name="title" required maxLength="80" placeholder="Goal (e.g. Laptop)" aria-label="Goal name" className={inputClass} />
        <input name="target" type="number" min="0.01" step="0.01" required placeholder="Target (₹)" aria-label="Target amount" className={inputClass} />
        <label className="text-sm text-slate-400">By <input name="targetDate" type="date" className={inputClass} /></label>
        <button className="rounded-lg bg-violet-600 px-4 py-2 font-semibold">Add goal</button>
      </form>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {!goals.length && <p className="text-slate-400">No savings goals yet.</p>}
      {goals.map((g) => (
        <article key={g.id} className={`${cardClass} space-y-2`}>
          <div className="flex flex-wrap justify-between gap-2">
            <h3 className="font-semibold break-words">{g.title}</h3>
            {g.targetDate && <span className="text-sm text-slate-400">By {g.targetDate}</span>}
          </div>
          <Progress percent={g.percent} warn={false} />
          <p className="text-sm text-slate-400">
            {money(g.saved)} of {money(g.target)} ({g.percent}%) · {g.remaining ? `${money(g.remaining)} to go` : 'Goal reached'}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <form onSubmit={submit(`/goals/${g.id}/contributions`)} className="flex flex-wrap gap-2">
              <input name="amount" type="number" min="0.01" step="0.01" required placeholder="Add money (₹)" aria-label={`Add money to ${g.title}`} className={inputClass} />
              <button className="rounded-lg border border-slate-700 px-3 py-2">Save</button>
            </form>
            <button onClick={() => confirm('Delete this goal?') && run(() => api(`/goals/${g.id}`, undefined, 'DELETE'))} className="text-sm text-red-400">Delete</button>
          </div>
        </article>
      ))}
    </section>
  )
}
