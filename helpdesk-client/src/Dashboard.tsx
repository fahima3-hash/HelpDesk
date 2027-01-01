import { useEffect, useState } from 'react'
import { api } from './api'

type Data = {
  summary: { total: number; openCount: number; inProgressCount: number; resolvedCount: number; closedCount: number }
  byCategory: { category: string; total: number }[]
  recentActivities: { id: number; action: string; createdAt: string }[]
}

function describe(action: string) {
  const [method, path] = action.split(' ')
  if (path.includes('/auth/login')) return 'Someone logged in'
  if (path.includes('/auth/register')) return 'A new account was created'
  if (path.includes('/assign')) return 'A ticket was assigned'
  const thing = path.includes('comments') ? 'comment' : path.includes('tickets') ? 'ticket'
    : path.toLowerCase().includes('categories') ? 'category' : path.includes('users') ? 'user role' : 'profile'
  const verb = method === 'POST' ? 'added' : method === 'PUT' ? 'updated' : 'deleted'
  return `A ${thing} was ${verb}`
}

export default function Dashboard() {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<Data>('/dashboard').then(setData).catch(e => setError(e.message))
  }, [])

  if (error) return <p>{error}</p>
  if (!data) return <p>Loading...</p>

  const s = data.summary
  const stats = [
    { label: 'Open', value: s.openCount, color: '#2563eb' },
    { label: 'In Progress', value: s.inProgressCount, color: '#d97706' },
    { label: 'Resolved', value: s.resolvedCount, color: '#16a34a' },
    { label: 'Closed', value: s.closedCount, color: '#64748b' },
  ]
  const total = Math.max(s.total, 1)
  let start = 0
  const slices = stats.map(x => {
    const end = start + (x.value / total) * 100
    const slice = `${x.color} ${start}% ${end}%`
    start = end
    return slice
  }).join(', ')

  return (
    <div className="dash">
      <h1>Dashboard</h1>
      <div className="stats">
        {[{ label: 'Total tickets', value: s.total, color: '#0b57d0' }, ...stats].map(x => (
          <div className="stat" key={x.label} style={{ borderLeftColor: x.color }}>
            <span>{x.label}</span>
            <strong style={{ color: x.color }}>{x.value}</strong>
          </div>
        ))}
      </div>

      <div className="panels">
        <section className="panel">
          <h3>Ticket status</h3>
          <div className="donut" style={{ background: s.total ? `conic-gradient(${slices})` : '#e8eaed' }}>
            <div>{Math.round((s.resolvedCount + s.closedCount) / total * 100)}%<small>solved</small></div>
          </div>
          {stats.map(x => (
            <div className="row" key={x.label}>
              <span><i style={{ background: x.color }} />{x.label}</span><b>{x.value}</b>
            </div>
          ))}
        </section>

        <section className="panel">
          <h3>Tickets by category</h3>
          {data.byCategory.map(c => (
            <div key={c.category}>
              <div className="row"><span>{c.category}</span><b>{c.total}</b></div>
              <div className="track"><div style={{ width: `${c.total / total * 100}%` }} /></div>
            </div>
          ))}
        </section>

        <section className="panel">
          <h3>Recent activity</h3>
          {data.recentActivities.map(a => (
            <div className="activity" key={a.id}>
              {describe(a.action)}
              <small>{new Date(a.createdAt.replace('Z', '') + 'Z').toLocaleString()}</small>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}