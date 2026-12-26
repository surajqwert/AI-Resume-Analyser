import { useEffect, useState } from 'react'
import { api } from './api'
import { btn, card, field, muted, Skills, Stats } from './ui'
import type { Analysis, Job } from './ui'

type Applicant = { id: number; fileName: string; status: string; score: number | null }

export default function Recruiter() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [open, setOpen] = useState<Job | null>(null)
  const [people, setPeople] = useState<Applicant[]>([])
  const [detail, setDetail] = useState<{ id: number; analysis: Analysis } | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [message, setMessage] = useState('')
  const fail = () => setMessage('Something went wrong. Please try again.')

  useEffect(() => { api('/api/jobs').then(setJobs).catch(fail) }, [])
  const loadPeople = (id: number) => api(`/api/jobs/${id}/resumes`).then(setPeople).catch(fail)
  const select = (job: Job) => { setOpen(job); setDetail(null); setPeople([]); setMessage(''); loadPeople(job.id) }

  async function create() {
    try { const job = await api('/api/jobs', 'POST', { title, description }); setJobs([job, ...jobs]); setTitle(''); setDescription(''); select(job) }
    catch { fail() }
  }
  async function view(id: number) {
    try { setDetail({ id, ...(await api(`/api/resumes/${id}`)) }) } catch { setMessage('No score for this resume yet.') }
  }
  async function decide(id: number, status: string) {
    try { await api(`/api/resumes/${id}/status`, 'PUT', { status }); await loadPeople(open!.id) } catch { fail() }
  }

  const scores = people.flatMap(p => p.score ?? [])
  const average = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : '–'
  const shown = people.filter(p => filter === 'ALL' || p.status === filter)

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <aside className="space-y-3">
        <div className={`${card} space-y-3`}>
          <input className={field} placeholder="Job title" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea className={field} rows={3} placeholder="Skills and description" value={description} onChange={e => setDescription(e.target.value)} />
          <button className={`${btn} w-full`} onClick={create}>Post job</button>
        </div>
        {jobs.map(j => <button key={j.id} onClick={() => select(j)} className={`${card} block w-full text-left ${open?.id === j.id ? '!border-violet-500' : ''}`}>{j.title}</button>)}
      </aside>
      <section className="space-y-4">
        {message && <p className="text-red-500">{message}</p>}
        <h1 className="text-2xl font-bold">{open?.title ?? 'Choose a job to see applicants'}</h1>
        {open && <>
          <Stats items={[['Applicants', people.length], ['Average score', average], ['Shortlisted', people.filter(p => p.status === 'SHORTLISTED').length]]} />
          <select className={field} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="ALL">All applicants</option><option value="SHORTLISTED">Shortlisted</option><option value="REJECTED">Rejected</option>
          </select>
        </>}
        {shown.map((p, i) => (
          <div key={p.id} className={card}>
            <button className="flex w-full items-center gap-4 text-left" onClick={() => view(p.id)}>
              <span className={muted}>#{i + 1}</span>
              <span className="flex-1 font-semibold">{p.fileName}<span className={`block text-xs ${muted}`}>{p.status}</span></span>
              <span className="text-2xl font-bold text-violet-500">{p.score ?? '–'}</span>
            </button>
            <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-2 rounded-full bg-violet-500" style={{ width: `${p.score ?? 0}%` }} /></div>
            <div className="mt-3 flex gap-4 text-sm font-semibold">
              <button className="text-emerald-600" onClick={() => decide(p.id, 'SHORTLISTED')}>Shortlist</button>
              <button className="text-red-500" onClick={() => decide(p.id, 'REJECTED')}>Reject</button>
            </div>
            {detail?.id === p.id && <div className="mt-4 space-y-2"><Skills list={detail.analysis.requirements} /><p className={`text-sm ${muted}`}>{detail.analysis.summary}</p></div>}
          </div>
        ))}
      </section>
    </div>
  )
}
