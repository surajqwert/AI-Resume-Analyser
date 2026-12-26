import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import type { Job } from './api'

type Resume = { id: number; fileName: string; status: string; score: number | null }
type Requirement = { name: string; status: string; evidence: string }
type Result = { score: number; analysis: { skills: string[]; requirements: Requirement[]; summary: string } }

const colors: Record<string, string> = {
  MET: 'border-emerald-500', PARTIAL: 'border-amber-500', MISSING: 'border-red-500',
}

function ScoreRing({ score }: { score: number }) {
  const c = 2 * Math.PI * 42
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#334155" strokeWidth="8" />
      <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} transform="rotate(-90 50 50)" />
      <text x="50" y="58" textAnchor="middle" fontSize="24" fill="white">{score}</text>
    </svg>
  )
}

export default function JobPage({ job, onBack }: { job: Job; onBack: () => void }) {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [result, setResult] = useState<Result | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(
    () => api(`/api/jobs/${job.id}/resumes`).then(setResumes).catch(e => setMessage(e.message)),
    [job.id])

  useEffect(() => { load() }, [load])

  async function upload(files: File[]) {
    if (busy) return
    setBusy(true)
    const failed: string[] = []
    for (const file of files) {
      try {
        setMessage(`Screening ${file.name}...`)
        const data = new FormData()
        data.append('file', file)
        const saved = await api(`/api/jobs/${job.id}/resumes`, 'POST', data)
        if (saved.status !== 'NEEDS_REVIEW')
          setResult(await api(`/api/resumes/${saved.id}/analyze`, 'POST'))
      } catch {
        failed.push(file.name)
      }
      await load()
    }
    setMessage(failed.length ? `Could not screen: ${failed.join(', ')}` : '')
    setBusy(false)
  }

  async function open(id: number) {
    try { setResult(await api(`/api/resumes/${id}`)); setMessage('') }
    catch { setResult(null); setMessage('Could not load the score for this resume.') }
  }

  async function remove(id: number) {
    try { await api(`/api/resumes/${id}`, 'DELETE'); setResult(null); await load() }
    catch { setMessage('Could not delete the resume.') }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button className="text-slate-400 hover:text-white" onClick={onBack}>← All jobs</button>
      <div>
        <h1 className="text-3xl font-bold">{job.title}</h1>
        <p className="mt-1 text-slate-400">{job.description}</p>
      </div>

      <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-slate-700 p-10 text-center hover:border-indigo-500"
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); upload(Array.from(e.dataTransfer.files)) }}>
        <p className="font-semibold">Drop resumes here or click to choose</p>
        <p className="text-sm text-slate-400">PDF or DOCX, up to 5 MB each</p>
        <input type="file" multiple accept=".pdf,.docx" className="hidden"
          onChange={e => { upload(Array.from(e.target.files ?? [])); e.target.value = '' }} />
      </label>
      {message && <p className="text-amber-400">{message}</p>}

      <ul className="space-y-2">
        {resumes.map(r => (
          <li key={r.id} className="flex items-center gap-4 rounded-xl bg-slate-900 p-4">
            <button className="flex-1 text-left hover:text-indigo-400" onClick={() => open(r.id)}>{r.fileName}</button>
            <span className="font-bold">{r.score ?? r.status}</span>
            <button className="text-sm text-slate-500 hover:text-red-400" onClick={() => remove(r.id)}>Delete</button>
          </li>
        ))}
      </ul>

      {result && (
        <section className="space-y-4 rounded-2xl bg-slate-900 p-6">
          <div className="flex items-center gap-5">
            <ScoreRing score={result.score} />
            <p className="text-slate-300">{result.analysis.summary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.analysis.skills.map(s => (
              <span key={s} className="rounded-full bg-indigo-950 px-3 py-1 text-sm text-indigo-300">{s}</span>
            ))}
          </div>
          {result.analysis.requirements.map(q => (
            <div key={q.name} className={`border-l-4 pl-4 ${colors[q.status]}`}>
              <p className="font-semibold">{q.name} · {q.status}</p>
              <p className="text-sm text-slate-400">{q.evidence || 'No evidence found'}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
