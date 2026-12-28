import { useEffect, useState } from 'react'
import { api } from './api'

type Category = { id: number; name: string }

export default function Categories() {
  const [items, setItems] = useState<Category[]>([])
  const [name, setName] = useState('')
  const [info, setInfo] = useState('')

  const fail = (e: Error) => setInfo(e.message)
  const load = () => api<Category[]>('/categories').then(setItems).catch(fail)
  useEffect(() => { load() }, [])

  async function send(path: string, method: string, value?: string) {
    setInfo('')
    await api(path, { method, body: value ? JSON.stringify({ name: value }) : undefined })
      .then(() => { setName(''); load() })
      .catch(fail)
  }

  return (
    <div>
      <h2>Categories</h2>
      <p>{info}</p>
      <form onSubmit={e => { e.preventDefault(); send('/categories', 'POST', name) }}>
        <input placeholder="New category" required value={name} onChange={e => setName(e.target.value)} />
        <button>Add</button>
      </form>
      <ul>
        {items.map(c => (
          <li key={c.id}>
            {c.name}{' '}
            <button onClick={() => {
              const value = prompt('New name', c.name)
              if (value) send(`/categories/${c.id}`, 'PUT', value)
            }}>Edit</button>{' '}
            <button onClick={() => {
              if (confirm('Delete?')) send(`/categories/${c.id}`, 'DELETE')
            }}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}