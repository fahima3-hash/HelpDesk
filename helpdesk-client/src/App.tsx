import { useState } from 'react'
import Login from './Login'
import Tickets from './Tickets'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))

  function logout() {
    localStorage.removeItem('token')
    setLoggedIn(false)
  }

  return loggedIn
    ? <Tickets onLogout={logout} />
    : <Login onLogin={() => setLoggedIn(true)} />
}