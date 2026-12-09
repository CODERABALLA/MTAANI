import { NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="brand">Mtaani</NavLink>
      <div className="nav-links">
        <NavLink to="/chakula">Chakula Rescue</NavLink>
        <NavLink to="/kazi">Kazi Micro-Gigs</NavLink>
      </div>
    </nav>
  )
}

export default Navbar