import { money } from './shared.js'

export default function TransactionList({ items, onEdit, onDelete }) {
  if (!items.length) return <p className="text-slate-400">No transactions found.</p>
  return (
    <ul className="divide-y divide-slate-800">
      {items.map((t) => (
        <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <div>
            <p className="font-medium">{t.category}</p>
            <p className="text-sm text-slate-400">
              {t.date} · {t.paymentMethod}{t.description && ` · ${t.description}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}>
              {t.type === 'income' ? '+' : '-'}{money(t.amount)}
            </span>
            {onEdit && <button onClick={() => onEdit(t)} className="text-sm text-blue-400">Edit</button>}
            {onDelete && <button onClick={() => onDelete(t)} className="text-sm text-red-400">Delete</button>}
          </div>
        </li>
      ))}
    </ul>
  )
}
