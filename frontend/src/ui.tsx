export const card = 'rounded-3xl border border-violet-200 bg-white/70 p-6 shadow-lg shadow-violet-500/5 backdrop-blur dark:border-white/10 dark:bg-white/5'
export const field = 'w-full rounded-xl border border-violet-200 bg-white p-3 outline-none focus:border-violet-500 dark:border-white/10 dark:bg-slate-900'
export const btn = 'rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:-translate-y-0.5'
export const muted = 'text-slate-500 dark:text-slate-400'

export type Req = { name: string; status: string; evidence: string }
export type Analysis = { requirements: Req[]; summary: string }
export type Job = { id: number; title: string; description: string; status?: string; score?: number; analysis?: Analysis }

export function Stats({ items }: { items: [string, string | number][] }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map(([label, value]) => (
        <div key={label} className={card}>
          <p className={`text-sm ${muted}`}>{label}</p>
          <p className="mt-1 text-3xl font-bold">{value}</p>
        </div>
      ))}
    </div>
  )
}

export function Skills({ list }: { list: Req[] }) {
  const tone: Record<string, string> = {
    MET: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    PARTIAL: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    MISSING: 'bg-red-500/15 text-red-700 dark:text-red-300',
  }
  return (
    <div className="flex flex-wrap gap-2">
      {list.map(q => <span key={q.name} title={q.evidence} className={`rounded-full px-3 py-1 text-sm ${tone[q.status]}`}>{q.status === 'MISSING' ? '✕' : '✓'} {q.name}</span>)}
    </div>
  )
}
