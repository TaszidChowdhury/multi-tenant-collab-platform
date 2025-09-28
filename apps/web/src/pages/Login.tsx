import { FormEvent, useState } from 'react'
import { login } from '../lib/api'
import { useAuth } from '../store/auth'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [email, setEmail] = useState('owner@acme.test')
  const [password, setPassword] = useState('Passw0rd!')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const setAuth = useAuth((s) => s.setAuthenticated)
  const navigate = useNavigate()

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
      setAuth(true)
      navigate('/app')
    } catch (err: any) {
      setError(err?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
      <div className="card" style={{ width: 460, padding: 28 }}>
        <h2 style={{ marginTop: 0, marginBottom: 8, letterSpacing: .3 }}>Welcome back</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>Use the demo credentials pre‑filled below.</p>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <label>
            <div style={{ marginBottom: 6 }}>Email</div>
            <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            <div style={{ marginBottom: 6 }}>Password</div>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <div style={{ color: 'crimson' }}>{error}</div>}
          <button className="btn" disabled={loading} type="submit">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}


