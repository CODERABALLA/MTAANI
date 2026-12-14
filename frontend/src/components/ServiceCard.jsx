import { Link } from 'react-router-dom'

function ServiceCard({ image, title, description, to }) {
  return (
    <Link to={to} className="service-card">
      <img src={image} alt={`${title} preview`} className="service-image" />
      <div className="service-body">
        <h2>{title}</h2>
        <p>{description}</p>
        <span className="service-cta">Open {title}</span>
      </div>
    </Link>
  )
}

export default ServiceCard