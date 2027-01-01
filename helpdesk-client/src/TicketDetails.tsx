import { useEffect, useState } from 'react'
import { api } from './api'
import AssignAgent from './AssignAgent'

type Ticket = { id: number; title: string; description: string; status: string; priority: string; categoryId: number | null; assignedToUserId: number | null }
type Comment = { id: number; message: string }
type Category = { id: number; name: string }

export default function TicketDetails({ id, onBack }: { id: number; onBack: () => void }) {
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [message, setMessage] = useState('')
  const [info, setInfo] = useState('')

  const fail = (e: Error) => setInfo(e.message)
  const loadComments = () => api<Comment[]>(`/tickets/${id}/comments`).then(setComments).catch(fail)

  useEffect(() => {
    api<Ticket>(`/tickets/${id}`).then(setTicket).catch(fail)
    api<Category[]>('/categories').then(setCategories).catch(fail)
    loadComments()
  }, [id])

  if (!ticket) return <p>{info || 'Loading...'}</p>

  const change = (part: Partial<Ticket>) => { setTicket({ ...ticket, ...part }); setInfo('') }

  async function save(e: { preventDefault(): void }) {
    e.preventDefault()
    await api(`/tickets/${id}`, { method: 'PUT', body: JSON.stringify(ticket) })
      .then(() => setInfo('Saved successfully')).catch(fail)
  }

  async function remove() {
    if (!confirm('Delete this ticket?')) return
    await api(`/tickets/${id}`, { method: 'DELETE' }).then(onBack).catch(fail)
  }

  async function addComment(e: { preventDefault(): void }) {
    e.preventDefault()
    await api(`/tickets/${id}/comments`, { method: 'POST', body: JSON.stringify({ message }) })
      .then(() => { setMessage(''); loadComments() }).catch(fail)
  }

  async function editComment(c: Comment) {
    const text = prompt('Edit comment', c.message)
    if (!text) return
    await api(`/comments/${c.id}`, { method: 'PUT', body: JSON.stringify({ message: text }) })
      .then(loadComments).catch(fail)
  }

  async function deleteComment(commentId: number) {
    if (!confirm('Delete this comment?')) return
    await api(`/comments/${commentId}`, { method: 'DELETE' }).then(loadComments).catch(fail)
  }

  return (
    <div>
      <button onClick={onBack}>Back</button>
      <AssignAgent ticketId={id} current={ticket.assignedToUserId} />

      <form onSubmit={save}>
        <input value={ticket.title} required onChange={e => change({ title: e.target.value })} />
        <textarea value={ticket.description} required onChange={e => change({ description: e.target.value })} />
               <select data-v={ticket.status} value={ticket.status} onChange={e => change({ status: e.target.value })}>
          <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
        </select>
                <select data-v={ticket.priority} value={ticket.priority} onChange={e => change({ priority: e.target.value })}>
          <option>Low</option><option>Medium</option><option>High</option>
        </select>
        <select value={ticket.categoryId ?? ''}
          onChange={e => change({ categoryId: e.target.value ? Number(e.target.value) : null })}>
          <option value="">No category</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button>Save</button>
        <button type="button" onClick={remove}>Delete Ticket</button>
        <p className="success">{info}</p>
      </form>

      <h3>Comments</h3>
      <ul>
        {comments.map(c => (
          <li key={c.id}>
            {c.message}{' '}
            <button onClick={() => editComment(c)}>Edit</button>{' '}
            <button onClick={() => deleteComment(c.id)}>Delete</button>
          </li>
        ))}
      </ul>

      <form onSubmit={addComment}>
        <input placeholder="Write a comment" value={message} required onChange={e => setMessage(e.target.value)} />
        <button>Add Comment</button>
      </form>
    </div>
  )
}