import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:8080/api',
  withCredentials: false
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers = config.headers ?? {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

export type Channel = { id: string; name: string }

export async function fetchChannels(): Promise<Channel[]> {
  const res = await api.get('/chat/channels')
  return res.data as Channel[]
}

export async function login(email: string, password: string): Promise<void> {
  const res = await api.post('/auth/login', { email, password })
  const { access_token } = res.data || { access_token: 'demo' }
  localStorage.setItem('access_token', access_token || 'demo')
}


