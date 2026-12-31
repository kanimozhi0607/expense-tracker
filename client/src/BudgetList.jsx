import { money } from './shared.js'
import Progress from './Progress.jsx'

export default function BudgetList({ items, onDelete }) {
  if (!items.length) return <p className="text-slate-400">No budgets for this month.</p>
  return (
    <ul className="space-y-4">
      {items.map((b) => (
        <li key={b.id} className="space-y-1">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="font-medium">{b.category}</span>
            <span className="text-sm text-slate-400">{money(b.spent)} of {money(b.limit)}</span>
          </div>
          <Progress percent={b.percent} />
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span className={b.percent >= 100 ? 'text-red-400' : b.percent >= 80 ? 'text-amber-400' : 'text-slate-400'}>
              {b.remaining < 0
                ? `Over budget by ${money(-b.remaining)}`
                : b.percent >= 100
                  ? 'Limit reached'
                  : `${b.percent >= 80 ? 'Almost at the limit: ' : ''}${money(b.remaining)} left`}
            </span>
            {onDelete && <button onClick={() => onDelete(b)} className="text-red-400">Delete</button>}
          </div>
        </li>
      ))}
    </ul>
  )
}
