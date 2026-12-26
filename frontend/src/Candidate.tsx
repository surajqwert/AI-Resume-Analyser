import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import { btn, card, field, muted, Skills, Stats } from './ui'
import type { Job } from './ui'

export default function Candidate() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const load = useCallback(() => api('/api/candidate/jobs').then(setJobs).catch(() => setMessage('Could not load jobs.')), [])
  useEffect(() => { load() }, [load])

  async function apply(id: number, file?: File) {
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    setMessage('Submitting…')
    try { await api(`/api/candidate/jobs/${id}/apply`, 'POST', form); await load(); setMessage('') }
    catch { setMessage('Could not apply. Use a PDF or DOCX under 5 MB.') }
  }

  const applied = jobs.filter(j => j.status)
  const shown = jobs.filter(j => `${j.title} ${j.description}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Find your next role</h1>
      <Stats items={[['Open roles', jobs.length], ['Applied', applied.length], ['Shortlisted', applied.filter(j => j.status === 'SHORTLISTED').length]]} />
      <input className={field} placeholder="Search by title or skill" value={query} onChange={e => setQuery(e.target.value)} />
      {message && <p className="text-amber-600">{message}</p>}
      {!shown.length && <p className={muted}>No roles to show yet.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {shown.map(j => (
          <article key={j.id} className={`${card} space-y-3`}>
            <h2 className="text-xl font-semibold">{j.title}</h2>
            <p className={muted}>{j.description}</p>
            {!j.status ? (
              <label className={`${btn} inline-block cursor-pointer`}>Apply with resume
                <input type="file" accept=".pdf,.docx" className="hidden" onChange={e => apply(j.id, e.target.files?.[0])} />
              </label>
            ) : <p className="font-semibold text-violet-500">{j.status === 'DONE' ? 'Under review' : j.status.replace('_', ' ')}{j.score != null && ` · ${j.score}% match`}</p>}
            {j.analysis && <Skills list={j.analysis.requirements} />}
          </article>
        ))}
      </div>
    </div>
  )
}
