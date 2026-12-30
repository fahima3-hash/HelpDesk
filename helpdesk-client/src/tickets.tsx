import { useEffect, useState } from 'react'
import { api } from './api'
import TicketDetails from './TicketDetails'

type Ticket = { id: number; title: string; status: string; priority: string }
type Category = { id: number; name: string }

export default function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState({ search: '', status: '', priority: '', categoryId: '', sort: 'date-true', page: 1 })
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium' })
  const [selected, setSelected] = useState<number | null>(null)
  const [reload, setReload] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    api<Category[]>('/categories').then(setCategories).catch(e => setError(e.message))
  }, [])

  useEffect(() => {
    const [sortBy, desc] = filter.sort.split('-')
    const query = new URLSearchParams({
      search: filter.search, status: filter.status, priority: filter.priority,
      sortBy, desc, page: String(filter.page), pageSize: '5',
    })
    if (filter.categoryId) query.set('categoryId', filter.categoryId)
    api<{ items: Ticket[]; totalCount: number }>(`/tickets?${query}`)
      .then(d => { setTickets(d.items); setTotal(d.totalCount); setError('') })
      .catch(e => setError(e.message))
  }, [filter, reload])

  const change = (part: Partial<typeof filter>) => setFilter({ ...filter, page: 1, ...part })

  async function create(e: { preventDefault(): void }) {
    e.preventDefault()
    try {
      await api('/tickets', { method: 'POST', body: JSON.stringify(form) })
      setForm({ title: '', description: '', priority: 'Medium' })
      change({})
      setReload(r => r + 1)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (selected !== null)
    return <TicketDetails id={selected} onBack={() => { setSelected(null); setReload(r => r + 1) }} />

  return (
    <div className="layout">
      <section>
        <h1>Tickets ({total})</h1>
        <div className="filters">
          <input placeholder="Search tickets" value={filter.search} onChange={e => change({ search: e.target.value })} />
          <select value={filter.status} onChange={e => change({ status: e.target.value })}>
            <option value="">All status</option>
            <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
          </select>
          <select value={filter.priority} onChange={e => change({ priority: e.target.value })}>
            <option value="">All priority</option>
            <option>Low</option><option>Medium</option><option>High</option>
          </select>
          <select value={filter.categoryId} onChange={e => change({ categoryId: e.target.value })}>
            <option value="">All category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={filter.sort} onChange={e => change({ sort: e.target.value })}>
            <option value="date-true">Newest</option>
            <option value="date-false">Oldest</option>
            <option value="title-false">Title A-Z</option>
            <option value="title-true">Title Z-A</option>
          </select>
        </div>
        <p>{error}</p>

        <div className="table-box">
          <table>
            <thead><tr><th>Title</th><th>Status</th><th>Priority</th></tr></thead>
            <tbody>
              {tickets.map(t => (
                <tr key={t.id} data-p={t.priority} onClick={() => setSelected(t.id)}>
                  <td>{t.title}</td>
                  <td><span className="badge" data-v={t.status}>{t.status}</span></td>
                  <td><span className="badge" data-v={t.priority}>{t.priority}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button disabled={filter.page === 1} onClick={() => change({ page: filter.page - 1 })}>Previous</button>
        <span> Page {filter.page} </span>
        <button disabled={filter.page * 5 >= total} onClick={() => change({ page: filter.page + 1 })}>Next</button>
      </section>

      <form onSubmit={create}>
        <h2>New ticket</h2>
        <input placeholder="Title" value={form.title} required
          onChange={e => setForm({ ...form, title: e.target.value })} />
        <textarea placeholder="Describe the problem" value={form.description} required
          onChange={e => setForm({ ...form, description: e.target.value })} />
        <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <button>Create ticket</button>
      </form>
    </div>
  )
}