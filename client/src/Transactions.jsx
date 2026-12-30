import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { CATEGORIES, METHODS, cardClass, inputClass, today } from './shared.js'
import TransactionList from './TransactionList.jsx'

const blank = () => ({ type: 'expense', amount: '', category: 'Food', date: today(), description: '', paymentMethod: 'UPI' })
const noFilters = { from: '', to: '', type: '', category: '' }

export default function Transactions() {
  const [items, setItems] = useState([])
  const [filters, setFilters] = useState(noFilters)
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v))
    return api(`/transactions?${query}`)
      .then((d) => setItems(d.transactions))
      .catch((e) => setError(e.message))
  }, [filters])

  useEffect(() => { load() }, [load])

  const change = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value, ...(name === 'type' && { category: CATEGORIES[value][0] }) }))
  }
  const filter = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }))

  async function save(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const { id, ...body } = form
      await api(id ? `/transactions/${id}` : '/transactions', body, id ? 'PUT' : 'POST')
      setForm(blank())
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(t) {
    if (!confirm('Delete this transaction?')) return
    try {
      await api(`/transactions/${t.id}`, undefined, 'DELETE')
      if (form.id === t.id) setForm(blank())
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const options = (list) => list.map((v) => <option key={v}>{v}</option>)
  const allCategories = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])]

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Transactions</h2>
      <form onSubmit={save} className={`${cardClass} grid gap-3 sm:grid-cols-3`}>
        <select name="type" aria-label="Type" value={form.type} onChange={change} className={inputClass}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input name="amount" type="number" min="0.01" step="0.01" required placeholder="Amount (₹)" aria-label="Amount" value={form.amount} onChange={change} className={inputClass} />
        <select name="category" aria-label="Category" value={form.category} onChange={change} className={inputClass}>{options(CATEGORIES[form.type])}</select>
        <input name="date" type="date" required aria-label="Date" value={form.date} onChange={change} className={inputClass} />
        <select name="paymentMethod" aria-label="Payment method" value={form.paymentMethod} onChange={change} className={inputClass}>{options(METHODS)}</select>
        <input name="description" maxLength="200" placeholder="Note" aria-label="Note" value={form.description} onChange={change} className={inputClass} />
        <button disabled={busy} className="rounded-lg bg-violet-600 py-2 font-semibold disabled:opacity-50">{form.id ? 'Save changes' : 'Add'}</button>
        {form.id && <button type="button" onClick={() => setForm(blank())} className="text-sm text-slate-400">Cancel edit</button>}
        {error && <p role="alert" className="text-sm text-red-400 sm:col-span-3">{error}</p>}
      </form>

      <div className={cardClass}>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <label className="text-sm text-slate-400">From <input type="date" name="from" value={filters.from} onChange={filter} className={inputClass} /></label>
          <label className="text-sm text-slate-400">To <input type="date" name="to" value={filters.to} onChange={filter} className={inputClass} /></label>
          <select name="type" aria-label="Filter by type" value={filters.type} onChange={filter} className={inputClass}>
            <option value="">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <select name="category" aria-label="Filter by category" value={filters.category} onChange={filter} className={inputClass}>
            <option value="">All categories</option>
            {options(allCategories)}
          </select>
          <button type="button" onClick={() => setFilters(noFilters)} className="text-sm text-blue-400">Clear</button>
        </div>
        <TransactionList items={items} onEdit={(t) => setForm({ ...t, amount: String(t.amount) })} onDelete={remove} />
      </div>
    </section>
  )
}
