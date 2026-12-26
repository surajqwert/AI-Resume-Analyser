import { useState } from 'react'
import { api } from './api'
import { useTheme } from './theme'
import { btn, card, field, muted } from './ui'
import Candidate from './Candidate'
import Recruiter from './Recruiter'

type Role = 'RECRUITER' | 'CANDIDATE'

export default function App() {
  const [dark, toggle] = useTheme()
  const [role, setRole] = useState(sessionStorage.getItem('role') as Role | null)
  const [portal, setPortal] = useState<Role | null>(null)
  const logout = () => { sessionStorage.clear(); setRole(null); setPortal(null) }

  return (
    <div className="min-h-screen bg-violet-50 bg-[radial-gradient(ellipse_at_top,#ddd6fe_0%,transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top,#4c1d95_0%,transparent_60%)] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
          <button className="mr-auto text-xl font-extrabold" onClick={() => setPortal(null)}>Talent<span className="text-violet-500">Lens</span></button>
          <button onClick={toggle} aria-label="Switch theme">{dark ? '☀️ Light' : '🌙 Dark'}</button>
          {role && <button className={muted} onClick={logout}>Log out</button>}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        {role === 'RECRUITER' ? <Recruiter /> : role === 'CANDIDATE' ? <Candidate />
          : portal ? <Auth portal={portal} done={setRole} /> : <Home pick={setPortal} />}
      </main>
    </div>
  )
}

function Home({ pick }: { pick: (r: Role) => void }) {
  return (
    <div className="space-y-10 py-10 text-center">
      <h1 className="text-4xl font-extrabold sm:text-6xl">Hiring with <span className="bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">visible proof</span></h1>
      <p className={`text-lg ${muted}`}>Match resumes to jobs and see the reason behind every score.</p>
      <div className="grid gap-5 text-left sm:grid-cols-2">
        {([['CANDIDATE', '🎯 I’m looking for a job', 'Apply, see your match and find skill gaps.'],
          ['RECRUITER', '🏢 I’m hiring', 'Post jobs, rank applicants and shortlist.']] as const).map(([r, title, text]) => (
          <button key={r} onClick={() => pick(r)} className={`${card} text-left transition hover:-translate-y-1 hover:!border-violet-500`}>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className={`mt-2 ${muted}`}>{text}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {["1. Upload a resume", "2. Match it to a job", "3. See the evidence"].map(step => <div key={step} className={`${card} font-semibold`}>{step}</div>)}
      </div>
    </div>
  )
}

function Auth({ portal, done }: { portal: Role; done: (r: Role) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      if (isNew) await api('/api/auth/register', 'POST', { email, password, role: portal })
      const data = await api('/api/auth/login', 'POST', { email, password })
      if (data.role !== portal) return setError('This account belongs to the other portal.')
      sessionStorage.setItem('token', data.token)
      sessionStorage.setItem('role', data.role)
      done(data.role)
    } catch (err) {
      const code = (err as Error).message
      setError(code === '403' ? 'Recruiter sign-up is by invitation.' : code === '409' ? 'Account exists. Sign in instead.' : 'Check your email and password (8+ characters).')
    }
  }

  return (
    <form onSubmit={submit} className={`${card} mx-auto max-w-sm space-y-4`}>
      <h2 className="text-2xl font-bold">{portal === 'RECRUITER' ? 'Recruiter' : 'Candidate'} {isNew ? 'sign up' : 'sign in'}</h2>
      <input className={field} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input className={field} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button className={`${btn} w-full`}>{isNew ? 'Create account' : 'Sign in'}</button>
      <button type="button" className={`w-full text-sm ${muted}`} onClick={() => setNew(!isNew)}>{isNew ? 'Have an account? Sign in' : 'New here? Create an account'}</button>
    </form>
  )
}
