import { useEffect, useState } from 'react'
import { api } from './api'

type Data = {
  summary: { total: number; openCount: number; inProgressCount: number; resolvedCount: number; closedCount: number }
  byCategory: { category: string; total: number }[]
  recentActivities: { id: number; action: string; createdAt: string }[]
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
  const cards = [
    ['Total', s.total], ['Open', s.openCount], ['In Progress', s.inProgressCount],
    ['Resolved', s.resolvedCount], ['Closed', s.closedCount],
  ]

  return (
    <div>
      <div className="cards">
        {cards.map(([label, value]) => (
          <div className="card" key={label}><span>{label}</span><strong>{value}</strong></div>
        ))}
      </div>
      <h3>Tickets by Category</h3>
      {data.byCategory.map(c => (
        <div key={c.category}>
          {c.category} ({c.total})
          <div className="bar" style={{ width: `${(c.total / Math.max(s.total, 1)) * 100}%` }} />
        </div>
      ))}
      <h3>Recent Activity</h3>
      <ul>
        {data.recentActivities.map(a => (
          <li key={a.id}>{a.action} ({new Date(a.createdAt + 'Z').toLocaleString()})</li>
        ))}
      </ul>
    </div>
  )
}