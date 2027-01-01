import { useEffect, useState } from 'react'
import { api } from './api'

type Ticket = { id: number; title: string; status: string; createdAt: string; resolvedAt?: string | null }

const date = (d?: string | null) => (d ? new Date(d.replace('Z', '') + 'Z').toLocaleString() : '-')

export default function Notifications({ onOpen }: { onOpen: (id: number) => void }) {
  const [items, setItems] = useState<Ticket[]>([])
  const [me, setMe] = useState({ id: 0, role: '' })
  const [seen, setSeen] = useState<number[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    api<{ id: number; role: string }>('/profile').then(p => {
      setMe(p)
      setSeen(JSON.parse(localStorage.getItem(`seen-${p.id}`) ?? '[]'))
    }).catch(() => {})
    const load = () => api<Ticket[]>('/notifications').then(setItems).catch(() => {})
    load()
    const timer = setInterval(load, 15000)
    return () => clearInterval(timer)
  }, [])

  const list = me.role === 'Employee'
    ? items.filter(t => t.status === 'Resolved' || t.status === 'Closed')
    : items
  const unseen = list.filter(t => !seen.includes(t.id)).length

  function toggle() {
    setOpen(!open)
    const ids = list.map(t => t.id)
    setSeen(ids)
    localStorage.setItem(`seen-${me.id}`, JSON.stringify(ids))
  }

  return (
    <div className="notice">
      <button onClick={toggle}>🔔 {unseen > 0 && unseen}</button>
      {open && (
        <div className="table-box">
          <table>
            <thead><tr><th>Title</th><th>Status</th><th>Submitted</th><th>Solved</th></tr></thead>
            <tbody>
              {list.map(t => (
                <tr key={t.id} onClick={() => { onOpen(t.id); setOpen(false) }}>
                  <td>{t.title}</td><td><span className="badge" data-v={t.status}>{t.status}</span></td><td>{date(t.createdAt)}</td><td>{date(t.resolvedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}