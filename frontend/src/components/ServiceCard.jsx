import { Link } from 'react-router-dom'

function ServiceCard({ icon, title, description, to }) {
  return (
    <Link to={to} className="service-card">
      <span className="service-icon">{icon}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <span className="service-cta">Open →</span>
    </Link>
  )
}

export default ServiceCard