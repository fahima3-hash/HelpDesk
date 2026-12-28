import { useState } from 'react'
import { api } from './api'

export default function Register({ onBack }: { onBack: () => void }) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [info, setInfo] = useState('')

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault()
    await api('/auth/register', { method: 'POST', body: JSON.stringify(form) })
      .then(() => setInfo('Registration successful. Ekhon login korun.'))
      .catch(err => setInfo(err.message))
  }

  return (
    <form onSubmit={submit}>
      <h2>Register</h2>
      <input placeholder="Full name" required value={form.fullName}
        onChange={e => setForm({ ...form, fullName: e.target.value })} />
      <input type="email" placeholder="Email" required value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })} />
      <input type="password" placeholder="Password" required minLength={6} value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })} />
      <button>Register</button>
      <button type="button" onClick={onBack}>Back to Login</button>
      <p>{info}</p>
    </form>
  )
}