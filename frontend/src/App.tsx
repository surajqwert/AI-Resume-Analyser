import { useEffect, useState } from 'react'
import JobPage from './JobPage'
import Landing from './Landing'
import { api } from './api'
import type { Job } from './api'

const input = 'w-full rounded-lg bg-slate-800 border border-slate-700 p-3 outline-none focus:border-indigo-500'
const button = 'rounded-lg bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!sessionStorage.getItem('token'))

  function logout() {
    sessionStorage.removeItem('token')
    setLoggedIn(false)
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6">
      {loggedIn
        ? <Dashboard onLogout={logout} />
        : <Landing><Login onLogin={() => setLoggedIn(true)} /></Landing>}
    </main>
  )
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit() {
    try {
      const data = await api('/api/auth/login', 'POST', { email, password })
      sessionStorage.setItem('token', data.token)
      onLogin()
    } catch {
      setError('Login failed. Check your details and that the backend is running.')
    }
  }

  return (
    <div className="mx-auto mt-24 max-w-sm space-y-4 rounded-2xl bg-slate-900 p-8">
      <h1 className="text-3xl font-bold">Talent<span className="text-indigo-400">Lens</span></h1>
      <p className="text-slate-400">Resume screening with evidence</p>
      <input className={input} placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input className={input} type="password" placeholder="Password" value={password}
        onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button className={`${button} w-full`} onClick={submit}>Sign in</button>
    </div>
  )
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [selected, setSelected] = useState<Job | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/jobs').then(setJobs).catch(() => setError('Could not load jobs. Log out and sign in again.'))
  }, [])

  async function create() {
    try {
      const job = await api('/api/jobs', 'POST', { title, description })
      setJobs([job, ...jobs])
      setTitle('')
      setDescription('')
      setError('')
    } catch {
      setError('Could not create the job. Fill in both fields or sign in again.')
    }
  }

  if (selected) return <JobPage job={selected} onBack={() => setSelected(null)} />

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Talent<span className="text-indigo-400">Lens</span></h1>
        <button className="text-slate-400 hover:text-white" onClick={onLogout}>Log out</button>
      </header>
      <section className="space-y-3 rounded-2xl bg-slate-900 p-6">
        <h2 className="font-semibold">New job</h2>
        <input className={input} placeholder="Job title" value={title} onChange={e => setTitle(e.target.value)} />
        <textarea className={input} rows={3} placeholder="Job description" value={description}
          onChange={e => setDescription(e.target.value)} />
        <button className={button} onClick={create}>Create job</button>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {jobs.map(j => (
          <article key={j.id} onClick={() => setSelected(j)}
            className="cursor-pointer rounded-2xl border border-slate-800 bg-slate-900 p-5 hover:border-indigo-500">
            <h3 className="text-lg font-semibold">{j.title}</h3>
            <p className="mt-2 line-clamp-3 text-sm text-slate-400">{j.description}</p>
            <p className="mt-3 text-sm text-indigo-400">Open →</p>
          </article>
        ))}
      </section>
    </div>
  )
}
