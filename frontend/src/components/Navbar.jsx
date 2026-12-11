import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, logout } = useAuth()
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light')

  return (
    <nav className="navbar">
      <NavLink to="/" className="brand">Mtaani</NavLink>
      <div className="nav-links">
        <NavLink to="/chakula">Chakula Rescue</NavLink>
        <NavLink to="/kazi">Kazi Micro-Gigs</NavLink>

        {user ? (
          <>
            <NavLink to="/reservations">{user.role === 'vendor' ? 'Orders' : 'My Reservations'}</NavLink>
            <span className="user-chip">{user.username} · {user.role}</span>
            <button className="btn-link" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}

        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>
    </nav>
  )
}

export default Navbar