import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="hero">
      <div className="hero-inner card">
        <h1 style={{ marginTop: 0, marginBottom: 8 }}>Multi‑Tenant Collab Platform</h1>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          Realtime chat and file sharing with schema‑per‑tenant isolation. Built for scale and observability.
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <Link to="/login" className="btn">Sign in</Link>
          <a className="btn" href="https://github.com/" target="_blank" rel="noreferrer" style={{ background: '#2c7be5' }}>Docs</a>
        </div>
      </div>
    </div>
  )
}


