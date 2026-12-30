import { useEffect, useState } from 'react'
import { api } from './api'

type User = { id: number; fullName: string; email: string; role: string }

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [info, setInfo] = useState('')

  const load = () => api<User[]>('/users').then(setUsers).catch(e => setInfo(e.message))
  useEffect(() => { load() }, [])

  async function changeRole(id: number, role: string) {
    await api(`/users/${id}`, { method: 'PUT', body: JSON.stringify({ role }) })
      .then(() => { setInfo('Role updated'); load() })
      .catch(e => setInfo(e.message))
  }

  return (
    <div>
      <h1>Users ({users.length})</h1>
      <p>{info}</p>
      <div className="table-box">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.fullName}</td><td>{u.email}</td>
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