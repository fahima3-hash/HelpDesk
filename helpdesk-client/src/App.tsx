import { useState } from 'react'
import Login from './Login'
import Register from './Register'
import Tickets from './Tickets'
import Dashboard from './Dashboard'
import Categories from './Categories'
import Profile from './Profile'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))
  const [registering, setRegistering] = useState(false)
  const [page, setPage] = useState('Tickets')

  function logout() {
    localStorage.removeItem('token')
    setLoggedIn(false)
    setPage('Tickets')
  }

  if (!loggedIn)
    return registering
      ? <Register onBack={() => setRegistering(false)} />
      : <>
          <Login onLogin={() => setLoggedIn(true)} />
          <button onClick={() => setRegistering(true)}>Create account</button>
        </>

  return (
    <>
      <nav>
        {['Tickets', 'Dashboard', 'Categories', 'Profile'].map(p => (
          <button key={p} onClick={() => setPage(p)}>{p}</button>
        ))}
      </nav>
      {page === 'Tickets' && <Tickets onLogout={logout} />}
      {page === 'Dashboard' && <Dashboard />}
      {page === 'Categories' && <Categories />}
      {page === 'Profile' && <Profile />}
    </>
  )
}