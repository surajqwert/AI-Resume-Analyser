export type Job = { id: number; title: string; description: string }

export async function api(path: string, method = 'GET', body?: object) {
  const token = sessionStorage.getItem('token')
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  const isFile = body instanceof FormData
  if (body && !isFile) headers['Content-Type'] = 'application/json'
  const res = await fetch((import.meta.env.VITE_API_URL ?? 'http://localhost:8080') + path, {
    method, headers,
    body: isFile ? body : body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.status === 204 || res.headers.get('content-length') === '0' ? null : res.json()
}
