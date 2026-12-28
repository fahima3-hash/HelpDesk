import { useState } from 'react'
import Login from './Login'
import Tickets from './Tickets'
import Dashboard from './Dashboard'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))
  const [page, setPage] = useState<'tickets' | 'dashboard'>('tickets')

  function logout() {
    localStorage.removeItem('token')
    setLoggedIn(false)
    setPage('tickets')
  }

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />

  return (
    <>
      <nav>
        <button onClick={() => setPage('tickets')}>Tickets</button>
        <button onClick={() => setPage('dashboard')}>Dashboard</button>
      </nav>
      {page === 'tickets' ? <Tickets onLogout={logout} /> : <Dashboard />}
    </>
  )
}