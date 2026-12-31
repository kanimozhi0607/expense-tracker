import { useEffect, useState } from 'react'
import { api } from './api.js'
import { cardClass, inputClass, money, today } from './shared.js'
import TransactionList from './TransactionList.jsx'
import BudgetList from './BudgetList.jsx'

export default function Dashboard() {
  const [month, setMonth] = useState(today().slice(0, 7))
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true // ignore replies for a month that is no longer selected
    setData(null)
    setError('')
    Promise.all([api(`/transactions/summary?month=${month}`), api(`/budgets?month=${month}`)])
      .then(([summary, b]) => current && setData({ ...summary, budgets: b.budgets }))
      .catch((e) => current && setError(e.message))
    return () => { current = false }
  }, [month])

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Dashboard</h2>
        <input type="month" aria-label="Month" className={inputClass} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!data && !error && <p>Loading...</p>}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[['Total balance', data.balance], ['Income', data.income], ['Expenses', data.expenses], ['Savings', data.savings]].map(([label, value]) => (
              <div key={label} className={cardClass}>
                <p className="text-sm text-slate-400">{label}</p>
                <p className="mt-1 text-xl font-bold break-words">{money(value)}</p>
              </div>
            ))}
          </div>
          <div className={cardClass}>
            <h3 className="mb-3 font-semibold">Budget progress</h3>
            <BudgetList items={data.budgets} />
          </div>
          <div className={cardClass}>
            <h3 className="font-semibold">Recent transactions</h3>
            <TransactionList items={data.recent} />
          </div>
        </>
      )}
    </section>
  )
}
