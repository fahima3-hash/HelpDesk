import { useEffect, useState } from 'react'
import { api } from './api'

type Me = { id: number; fullName: string; email: string; role: string }
type Ticket = { status: string; createdByUserId: number | null; assignedToUserId: number | null }

const done = (t: Ticket) => t.status === 'Resolved' || t.status === 'Closed'

export default function Profile() {
  const [me, setMe] = useState<Me | null>(null)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [users, setUsers] = useState<Me[]>([])
  const [info, setInfo] = useState('')

  useEffect(() => {
    api<Me>('/profile').then(p => {
      setMe(p)
      if (p.role === 'Admin') api<Me[]>('/users').then(setUsers).catch(e => setInfo(e.message))
    }).catch(e => setInfo(e.message))
    api<Ticket[]>('/notifications').then(setTickets).catch(e => setInfo(e.message))
  }, [])

  if (!me) return <p>{info || 'Loading...'}</p>

  async function save(e: { preventDefault(): void }) {
    e.preventDefault()
    await api('/profile', { method: 'PUT', body: JSON.stringify({ fullName: me!.fullName }) })
      .then(() => setInfo('Saved successfully'))
      .catch(err => setInfo(err.message))
  }

  const stats = (u: Me) => {
    const mine = tickets.filter(t => (u.role === 'Agent' ? t.assignedToUserId : t.createdByUserId) === u.id)
    const solved = mine.filter(done).length
    return { total: mine.length, solved, pending: mine.length - solved }
  }

  const s = stats(me)
  const agent = me.role === 'Agent'

  return (
    <div>
      <form onSubmit={save}>
        <h2>Profile</h2>
        <input required value={me.fullName} onChange={e => setMe({ ...me, fullName: e.target.value })} />
        <p>{me.email} ({me.role})</p>
        <button>Save</button>
        <p className="success">{info}</p>
      </form>

      <div className="cards">
        <div className="card">{agent ? 'Assigned to me' : 'Submitted by me'}<strong>{s.total}</strong></div>
        <div className="card">Resolved<strong>{s.solved}</strong></div>
        <div className="card">Pending<strong>{s.pending}</strong></div>
      </div>

      {me.role === 'Admin' && (
        <div className="table-box">
          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Submitted / Assigned</th><th>Resolved</th><th>Pending</th></tr></thead>
            <tbody>
              {users.map(u => {
                const r = stats(u)
                return (
                  <tr key={u.id}>
                    <td>{u.fullName}</td><td>{u.role}</td><td>{r.total}</td><td>{r.solved}</td><td>{r.pending}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}