import { useEffect, useState } from 'react'
import { api } from './api'

type User = { id: number; fullName: string; role: string }

export default function AssignAgent({ ticketId, current }: { ticketId: number; current: number | null }) {
  const [agents, setAgents] = useState<User[] | null>(null)
  const [value, setValue] = useState(current)
  const [info, setInfo] = useState('')

  useEffect(() => {
    api<User[]>('/users')
      .then(list => setAgents(list.filter(u => u.role === 'Agent')))
      .catch(() => setAgents(null)) // Admin chara keu dekhbe na
  }, [])

  if (!agents) return null

  async function assign(agentId: number | null) {
    await api(`/tickets/${ticketId}/assign`, { method: 'PUT', body: JSON.stringify({ agentId }) })
      .then(() => { setValue(agentId); setInfo('Assigned') })
      .catch(e => setInfo(e.message))
  }

  return (
    <p>
      Assigned to{' '}
      <select value={value ?? ''} onChange={e => assign(e.target.value ? Number(e.target.value) : null)}>
        <option value="">Nobody</option>
        {agents.map(a => <option key={a.id} value={a.id}>{a.fullName}</option>)}
      </select>{' '}
      {info}
    </p>
  )
}