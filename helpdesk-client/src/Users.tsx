import { useEffect, useState } from 'react'
import { api } from './api'

type User = { id: number; fullName: string; email: string; role: string }
type Ticket = { status: string; createdByUserId: number | null; assignedToUserId: number | null }

const done = (t: Ticket) => t.status === 'Resolved' || t.status === 'Closed'

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [group, setGroup] = useState('Agent')
  const [info, setInfo] = useState('')

  const load = () => api<User[]>('/users').then(setUsers).catch(e => setInfo(e.message))
  useEffect(() => {
    load()
    api<Ticket[]>('/notifications').then(setTickets).catch(e => setInfo(e.message))
  }, [])

  async function changeRole(id: number, role: string) {
    await api(`/users/${id}`, { method: 'PUT', body: JSON.stringify({ role }) })
      .then(() => { setInfo('Role updated'); load() })
      .catch(e => setInfo(e.message))
  }

  const heads = group === 'Agent' ? ['Total assigned', 'Solved', 'Currently assigned']
    : group === 'Employee' ? ['Submitted', 'Solved', 'Pending'] : []

  const numbers = (u: User) => {
    if (group === 'Admin') return []
    const mine = tickets.filter(t => (group === 'Agent' ? t.assignedToUserId : t.createdByUserId) === u.id)
    const solved = mine.filter(done).length
    return [mine.length, solved, mine.length - solved]
  }

  return (
    <div>
      <h1>Users ({users.length})</h1>
      <div className="cards">
        {['Admin', 'Agent', 'Employee'].map(r => (
          <button key={r} className="card" onClick={() => setGroup(r)}
            style={{ borderTopColor: group === r ? '#f59e0b' : undefined }}>
            {r}<strong>{users.filter(u => u.role === r).length}</strong>
          </button>
        ))}
      </div>
      <p>{info}</p>
      <div className="table-box">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th>{heads.map(h => <th key={h}>{h}</th>)}<th>Role</th></tr>
          </thead>
          <tbody>
            {users.filter(u => u.role === group).map(u => (
              <tr key={u.id}>
                <td>{u.fullName}</td><td>{u.email}</td>
                {numbers(u).map((n, i) => <td key={i}>{n}</td>)}
                <td>
                  <select value={u.role} onChange={e => changeRole(u.id, e.target.value)}>
                    <option>Admin</option><option>Agent</option><option>Employee</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}