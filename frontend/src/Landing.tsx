import { useState } from 'react'
import type { ReactNode } from 'react'

const features = [
  ['Evidence for every score', 'See the resume line behind each matched skill.'],
  ['Bulk screening', 'Drop in several resumes and compare their scores.'],
  ['Privacy aware', 'Common contact details are redacted before analysis.'],
]

export default function Landing({ children }: { children: ReactNode }) {
  const [signIn, setSignIn] = useState(false)
  if (signIn) return <>{children}</>

  return (
    <div className="mx-auto max-w-5xl py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-400">TalentLens</p>
      <h1 className="mt-4 text-5xl font-extrabold leading-tight sm:text-6xl">
        Screen resumes with <span className="text-indigo-400">proof</span>, not guesswork
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
        Upload resumes, match them to a job and see why each candidate got their score.
      </p>
      <button onClick={() => setSignIn(true)}
        className="mt-10 rounded-xl bg-indigo-600 px-8 py-4 font-semibold hover:bg-indigo-500">
        Get started →
      </button>
      <div className="mt-20 grid gap-4 text-left sm:grid-cols-3">
        {features.map(([title, text]) => (
          <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-slate-400">{text}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 text-xs text-slate-500">Scores assist human reviewers. They do not make hiring decisions.</p>
    </div>
  )
}
