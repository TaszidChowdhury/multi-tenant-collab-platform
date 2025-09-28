import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchChannels, fetchMessages, postMessage } from '../lib/api'
import { useAuth } from '../store/auth'
import { useState } from 'react'

export default function AppShell() {
  const { data, isLoading, error } = useQuery({ queryKey: ['channels'], queryFn: fetchChannels })
  const [active, setActive] = useState<string | null>(null)
  const qc = useQueryClient()
  const messages = useQuery({
    queryKey: ['messages', active],
    queryFn: () => fetchMessages(active as string),
    enabled: !!active
  })
  const [draft, setDraft] = useState('')
  const send = useMutation({
    mutationFn: () => postMessage(active as string, draft),
    onSuccess: (msg) => {
      setDraft('')
      // Optimistically update list so the message appears immediately
      qc.setQueryData<any[]>(['messages', active], (old) => (old ? [...old, msg] : [msg]))
    }
  })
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
              <li key={c.id} onClick={() => setActive(c.id)} style={{ cursor: 'pointer', background: active===c.id? '#1a2140': undefined }}>#{c.name}</li>
            ))}
          </ul>
        </div>
      </aside>
      <main style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0 }}>Chat</h2>
        {/* Admin-only create channel (demo via header) */}
        <details style={{ marginBottom: 12 }}>
          <summary style={{ cursor: 'pointer', color: 'var(--muted)' }}>Admin: Create channel</summary>
          <CreateChannelForm onCreated={() => qc.invalidateQueries({ queryKey: ['channels'] })} />
        </details>
        {!active && <p style={{ color: 'var(--muted)' }}>Select a channel to start chatting.</p>}
        {active && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={{ minHeight: 240, padding: 8, border: '1px solid var(--border)', borderRadius: 8 }}>
              {messages.isLoading && <div>Loading messages…</div>}
              {messages.error && <div style={{ color: 'crimson' }}>Failed to load messages</div>}
              {(messages.data || []).map(m => (
                <div key={m.id} style={{ padding: '6px 0' }}>{m.body}</div>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) send.mutate() }} style={{ display: 'flex', gap: 8 }}>
              <input className="input" placeholder="Write a message…" value={draft} onChange={(e)=>setDraft(e.target.value)} />
              <button className="btn" disabled={send.isPending || !draft.trim()} type="submit">Send</button>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}

function CreateChannelForm({ onCreated }: { onCreated: ()=>void }) {
  const [name, setName] = useState('new-channel')
  const create = useMutation({
    mutationFn: async () => {
      // Gateway passes through; send admin header in demo
      const res = await fetch(import.meta.env.VITE_API_BASE + '/chat/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Role': 'ADMIN' },
        body: JSON.stringify({ name })
      })
      if (!res.ok) throw new Error('Failed to create channel')
      return res.json()
    },
    onSuccess: () => { setName(''); onCreated() }
  })
  return (
    <form onSubmit={(e)=>{e.preventDefault(); if(name.trim()) create.mutate()}} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
      <input className="input" placeholder="#channel-name" value={name} onChange={(e)=>setName(e.target.value)} />
      <button className="btn" disabled={create.isPending || !name.trim()} type="submit">Create</button>
    </form>
  )
}


