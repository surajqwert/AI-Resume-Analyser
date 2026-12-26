export async function api(path: string, method = 'GET', body?: object) {
  const token = sessionStorage.getItem('token')
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  const isFile = body instanceof FormData
  if (body && !isFile) headers['Content-Type'] = 'application/json'
  const res = await fetch((import.meta.env.VITE_API_URL ?? 'http://localhost:8080') + path, {
    method, headers, body: isFile ? body : body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(String(res.status))
  const text = await res.text()
  return text ? JSON.parse(text) : null
}
