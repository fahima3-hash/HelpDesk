import Users from './Users'
import UserBar from './UserBar'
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
    return (
      <div className="auth">
        {registering
          ? <Register onBack={() => setRegistering(false)} />
          : <>
              <Login onLogin={() => setLoggedIn(true)} />
              <button onClick={() => setRegistering(true)}>Create account</button>
            </>}
      </div>
    )

  return (
    <>
      <nav>
        <span className="brand">Help Desk</span>
        {['Tickets', 'Dashboard', 'Categories', 'Profile', 'Users'].map(p => (
          <button key={p} className={page === p ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
        ))}
       
      </nav>
      <main>
        <UserBar onLogout={logout} />
        {page === 'Tickets' && <Tickets />}
        {page === 'Dashboard' && <Dashboard />}
        {page === 'Categories' && <Categories />}
        {page === 'Profile' && <Profile />}
        {page === 'Users' && <Users />}
      </main>
    </>
  )
}