import { useState } from 'react'
import { api } from './api'

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault()
    setError('')
    try {
      const data = await api<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      localStorage.setItem('token', data.token)
      onLogin()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Help Desk Login</h2>
      <input type="email" placeholder="Email" value={email} required
        onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} required
        onChange={e => setPassword(e.target.value)} />
      <button>Login</button>
      <p>{error}</p>
    </form>
  )
}