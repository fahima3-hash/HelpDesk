import { useEffect, useState } from 'react'
import { api } from './api'

export default function Profile() {
  const [profile, setProfile] = useState({ fullName: '', email: '', role: '' })
  const [info, setInfo] = useState('')

  useEffect(() => {
    api<typeof profile>('/profile').then(setProfile).catch(e => setInfo(e.message))
  }, [])

  async function save(e: { preventDefault(): void }) {
    e.preventDefault()
    await api('/profile', { method: 'PUT', body: JSON.stringify({ fullName: profile.fullName }) })
      .then(() => setInfo('Saved'))
      .catch(err => setInfo(err.message))
  }

  return (
    <form onSubmit={save}>
      <h2>Profile</h2>
      <input required value={profile.fullName}
        onChange={e => setProfile({ ...profile, fullName: e.target.value })} />
      <p>{profile.email} ({profile.role})</p>
      <button>Save</button>
      <p>{info}</p>
    </form>
  )
}