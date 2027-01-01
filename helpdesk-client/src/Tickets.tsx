import { useEffect, useState } from 'react'
import { api } from './api'
import { viewQuery } from './views'

type Person = { id: number; fullName: string; email: string }
type Ticket = { id: number; title: string; status: string; priority: string; createdByUserId: number | null }
type Page = { items: Ticket[]; totalCount: number }

type Props = { view: string; me: { id: number; role: string }; onOpen: (id: number) => void }

export default function Tickets({ view, me, onOpen }: Props) {
  const staff = me.role !== 'Employee'
  const [people, setPeople] = useState<Person[]>([])
  const [data, setData] = useState<Page>({ items: [], totalCount: 0 })
  const [mine, setMine] = useState({ total: 0, solved: 0 })
  const [filter, setFilter] = useState({ search: '', priority: '', sort: 'date-true', page: 1 })
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium' })
  const [panel, setPanel] = useState('')
  const [reload, setReload] = useState(0)
  const [info, setInfo] = useState('')

  const fail = (e: Error) => setInfo(e.message)
  const count = (q: string) => api<Page>(`/tickets?pageSize=1${q}`).then(r => r.totalCount)

  useEffect(() => {
    if (staff) api<Person[]>('/customers').then(setPeople).catch(fail)
    else api<Person>('/profile').then(p => setPeople([p])).catch(fail)
  }, [])

  useEffect(() => {
    if (staff) return
    Promise.all([count(''), count('&status=Resolved'), count('&status=Closed')])
      .then(([total, resolved, closed]) => setMine({ total, solved: resolved + closed })).catch(fail)
  }, [reload])

  useEffect(() => {
    const [sortBy, desc] = filter.sort.split('-')
    const query = new URLSearchParams({
      ...viewQuery(view, me.id), search: filter.search, priority: filter.priority,
      sortBy, desc, page: String(filter.page), pageSize: '8',
    })
    api<Page>(`/tickets?${query}`).then(setData).catch(fail)
  }, [filter, reload])

  const change = (part: Partial<typeof filter>) => setFilter({ ...filter, page: 1, ...part })

  async function create(e: { preventDefault(): void }) {
    e.preventDefault()
    try {
      await api('/tickets', { method: 'POST', body: JSON.stringify(form) })
      setForm({ title: '', description: '', priority: 'Medium' })
      setPanel('')
      setInfo('Saved successfully')
      setReload(r => r + 1)
    } catch (err) {
      fail(err as Error)
    }
  }

  return (
    <div className="inbox">
      <section>
        <div className="tools">
          <input placeholder="Search tickets" value={filter.search} onChange={e => change({ search: e.target.value })} />
          <button onClick={() => setPanel(panel === 'filter' ? '' : 'filter')}>Filter</button>
        </div>

        <h1>{staff ? view : 'My tickets'}</h1>
        {!staff && (
          <div className="cards">
            <div className="card">Submitted<strong>{mine.total}</strong></div>
            <div className="card">Solved<strong>{mine.solved}</strong></div>
            <div className="card">Pending<strong>{mine.total - mine.solved}</strong></div>
          </div>
        )}
        <div className="tools">
          <button onClick={() => setPanel(panel === 'new' ? '' : 'new')}>+ New ticket</button>
        </div>

        {panel === 'filter' && (
          <div className="tools">
            <select value={filter.priority} onChange={e => change({ priority: e.target.value })}>
              <option value="">All priority</option><option>Low</option><option>Medium</option><option>High</option>
            </select>
            <select value={filter.sort} onChange={e => change({ sort: e.target.value })}>
              <option value="date-true">Newest</option><option value="date-false">Oldest</option>
              <option value="title-false">Title A-Z</option><option value="title-true">Title Z-A</option>
            </select>
          </div>
        )}

        {panel === 'new' && (
          <form onSubmit={create}>
            <h2>New ticket</h2>
            <input placeholder="Title" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <textarea placeholder="Describe the problem" required value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
            <button>Create ticket</button>
          </form>
        )}

        <p className="success">{info}</p>
        <div className="table-box">
          <table>
            <thead><tr><th>Employee</th><th>Subject</th><th>Priority</th><th>Status</th></tr></thead>
            <tbody>
              {data.items.map(t => {
                const p = people.find(x => x.id === t.createdByUserId)
                return (
                  <tr key={t.id} onClick={() => onOpen(t.id)}>
                    <td>{p?.fullName ?? 'Unknown'}</td>
                    <td>{t.title}</td>
                    <td><span className="badge" data-v={t.priority}>{t.priority}</span></td>
                    <td><span className="badge" data-v={t.status}>{t.status}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <button disabled={filter.page === 1} onClick={() => change({ page: filter.page - 1 })}>Previous</button>
        <span> Page {filter.page} </span>
        <button disabled={filter.page * 8 >= data.totalCount} onClick={() => change({ page: filter.page + 1 })}>Next</button>
      </section>
    </div>
  )
}