import { useEffect, useState } from 'react'
import { api } from './api'
import { views, viewQuery } from './views'
import Login from './Login'
import Register from './Register'
import Tickets from './Tickets'
import TicketDetails from './TicketDetails'
import Dashboard from './Dashboard'
import Categories from './Categories'
import Profile from './Profile'
import Users from './Users'
import UserBar from './UserBar'
import Notifications from './Notifications'

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'))
  const [registering, setRegistering] = useState(false)
  const [page, setPage] = useState('Tickets')
  const [view, setView] = useState('All')
  const [openId, setOpenId] = useState<number | null>(null)
  const [me, setMe] = useState({ id: 0, role: '' })
  const [counts, setCounts] = useState<number[]>([])
  const staff = me.role === 'Admin' || me.role === 'Agent'

  useEffect(() => {
    if (loggedIn) api<{ id: number; role: string }>('/profile').then(setMe).catch(() => {})
  }, [loggedIn])

  useEffect(() => {
    if (!loggedIn || !staff) return
    Promise.all(views.map(v =>
      api<{ totalCount: number }>(`/tickets?${new URLSearchParams({ ...viewQuery(v, me.id), pageSize: '1' })}`)))
      .then(r => setCounts(r.map(x => x.totalCount))).catch(() => {})
  }, [loggedIn, me, page, view, openId])

  function go(p: string) {
    setPage(p)
    setView('All')
    setOpenId(null)
  }

  function logout() {
    localStorage.removeItem('token')
    setLoggedIn(false)
    setMe({ id: 0, role: '' })
    go('Tickets')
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

  const menu = me.role === 'Admin' ? ['Tickets', 'Dashboard', 'Categories', 'Profile', 'Users']
    : me.role === 'Agent' ? ['Tickets', 'Dashboard', 'Categories', 'Profile']
    : ['Tickets', 'Profile']

  return (
    <>
      <nav>
        <span className="brand">Help Desk</span>
        {menu.map(p => (
          <div key={p} className="item">
            <button className={page === p ? 'active' : ''} onClick={() => go(p)}>{p}</button>
            {p === 'Tickets' && page === 'Tickets' && staff && views.map((v, i) => (
              <button key={v} className={view === v ? 'sub on' : 'sub'}
                onClick={() => { setView(v); setOpenId(null) }}>
                <span>{v}</span><span>{counts[i] ?? ''}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>
      <main>
        <UserBar onLogout={logout} />
        <Notifications onOpen={setOpenId} />
        {openId !== null
          ? <TicketDetails key={openId} id={openId} onBack={() => setOpenId(null)} />
          : <>
              {page === 'Tickets' && me.id > 0 && <Tickets key={view} view={view} me={me} onOpen={setOpenId} />}
              {page === 'Dashboard' && <Dashboard />}
              {page === 'Categories' && <Categories />}
              {page === 'Profile' && <Profile />}
              {page === 'Users' && <Users />}
            </>}
      </main>
    </>
  )
}