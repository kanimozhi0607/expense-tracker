// Purple below 80%, amber from 80%, red from 100%
export default function Progress({ percent, warn = true }) {
  const color = warn && percent >= 100 ? 'bg-red-500' : warn && percent >= 80 ? 'bg-amber-400' : 'bg-violet-500'
  return (
    <div role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" className="h-2 overflow-hidden rounded-full bg-slate-800">
      <div className={`h-full ${color}`} style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  )
}
