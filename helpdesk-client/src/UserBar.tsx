import { useEffect, useState } from 'react'
import { api } from './api'

export default function UserBar({ onLogout }: { onLogout: () => void }) {
  const [user, setUser] = useState({ email: '', role: '' })

  useEffect(() => {
    api<{ email: string; role: string }>('/profile').then(setUser).catch(() => {})
  }, [])

  return (
    <div className="userbar">
      <span>{user.email}</span>
      <strong>{user.role}</strong>
      <button onClick={onLogout}>Logout</button>
    </div>
  )
}