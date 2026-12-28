import TicketDetails from './TicketDetails'
import { useEffect, useState } from 'react'
import { api } from './api'

type Ticket = { id: number; title: string; status: string; priority: string }

export default function Tickets({ onLogout }: { onLogout: () => void }) {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [reload, setReload] = useState(0)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    const query = new URLSearchParams({ search, page: String(page), pageSize: '5' })
    api<{ items: Ticket[]; totalCount: number }>(`/tickets?${query}`)
      .then(d => { setTickets(d.items); setTotal(d.totalCount); setError('') })
      .catch(e => setError(e.message))
  }, [search, page, reload])

  async function create(e: { preventDefault(): void }) {
    e.preventDefault()
    try {
      await api('/tickets', { method: 'POST', body: JSON.stringify({ title, description, priority }) })
      setTitle('')
      setDescription('')
      setPage(1)
      setReload(r => r + 1)
    } catch (err) {
      setError((err as Error).message)
    }
  }
  if (selected !== null)   
    return <TicketDetails id={selected} onBack={() => { setSelected(null); setReload(r => r + 1) }} />
  return (
    <div>
      <header>
        <h2>Help Desk</h2>
        <button onClick={onLogout}>Logout</button>
      </header>

      <form onSubmit={create}>
        <h3>New Ticket</h3>
        <input placeholder="Title" value={title} required onChange={e => setTitle(e.target.value)} />
        <textarea placeholder="Description" value={description} required onChange={e => setDescription(e.target.value)} />
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <button>Create</button>
      </form>

      <input placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
      <p>{error}</p>

      <table>
        <thead><tr><th>Title</th><th>Status</th><th>Priority</th></tr></thead>
        <tbody>
          {tickets.map(t => (
                        <tr key={t.id} onClick={() => setSelected(t.id)} style={{ cursor: 'pointer' }}>
              <td>{t.title}</td><td>{t.status}</td><td>{t.priority}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span> Page {page} </span>
      <button disabled={page * 5 >= total} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  )
}