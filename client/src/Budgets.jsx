import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { CATEGORIES, cardClass, inputClass, today } from './shared.js'
import BudgetList from './BudgetList.jsx'

export default function Budgets() {
  const [month, setMonth] = useState(today().slice(0, 7))
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(
    () => api(`/budgets?month=${month}`).then((d) => setItems(d.budgets)).catch((e) => setError(e.message)),
    [month],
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

  function save(e) {
    e.preventDefault()
    const form = e.currentTarget
    run(async () => {
      await api('/budgets', { ...Object.fromEntries(new FormData(form)), month }, 'PUT')
      form.reset()
    })
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Budgets</h2>
        <input type="month" aria-label="Month" className={inputClass} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </div>
      <form onSubmit={save} className={`${cardClass} flex flex-wrap gap-3`}>
        <select name="category" aria-label="Category" className={inputClass}>
          {CATEGORIES.expense.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input name="limit" type="number" min="0.01" step="0.01" required placeholder="Monthly limit (₹)" aria-label="Monthly limit" className={inputClass} />
        <button className="rounded-lg bg-violet-600 px-4 py-2 font-semibold">Set budget</button>
        {error && <p role="alert" className="w-full text-sm text-red-400">{error}</p>}
      </form>
      <div className={cardClass}>
        <BudgetList items={items} onDelete={(b) => confirm('Delete this budget?') && run(() => api(`/budgets/${b.id}`, undefined, 'DELETE'))} />
      </div>
    </section>
  )
}
