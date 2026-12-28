import { useEffect, useState } from 'react'
import { api } from './api'

type Ticket = { id: number; title: string; status: string; priority: string }

export default function Tickets({ onLogout }: { onLogout: () => void }) {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    api<{ items: Ticket[] }>('/tickets')
      .then(d => setTickets(d.items))
      .catch(e => setError(e.message))
  }, [])

  return (
    <div>
      <h2>Tickets</h2>
      <button onClick={onLogout}>Logout</button>
      <p>{error}</p>
      <ul>
        {tickets.map(t => (
          <li key={t.id}>{t.title} | {t.status} | {t.priority}</li>
        ))}
      </ul>
    </div>
  )
}