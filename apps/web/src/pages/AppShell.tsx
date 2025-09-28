import { useQuery } from '@tanstack/react-query'
import { fetchChannels } from '../lib/api'
import { useAuth } from '../store/auth'

export default function AppShell() {
  const { data, isLoading, error } = useQuery({ queryKey: ['channels'], queryFn: fetchChannels })
  const logout = useAuth((s) => s.logout)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', height: '100vh' }}>
      <aside className="sidebar" style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <strong style={{ letterSpacing: .3 }}>Acme Corp</strong>
          <button className="btn" onClick={logout} style={{ fontSize: 12, padding: '6px 10px' }}>Logout</button>
        </div>
        <div style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--muted)' }}>Channels</div>
          {isLoading && <div>Loading…</div>}
          {error && <div style={{ color: 'crimson' }}>Failed to load channels</div>}
          <ul className="list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {(data || []).map((c) => (
              <li key={c.id}>#{c.name}</li>
            ))}
          </ul>
        </div>
      </aside>
      <main style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0 }}>Chat</h2>
        <p style={{ color: 'var(--muted)' }}>Select a channel to start chatting.</p>
      </main>
    </div>
  )
}


