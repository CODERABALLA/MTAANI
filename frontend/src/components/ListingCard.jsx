
import { Link } from 'react-router-dom'

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
).replace(/\/api\/?$/, '')

const CATEGORY_IMAGES = {
  Meals: '/static/meals.jpg',
  Bakery: '/static/bakery.jpg',
  Snacks: '/static/snacks.jpg',
  Drinks: '/static/drinks.jpg',
}

function ListingCard({ listing, user, onReserve, onEdit, onDelete }) {
  const discount = listing.original_price > 0
    ? Math.round(
        ((listing.original_price - listing.discounted_price) /
          listing.original_price) * 100
      )
    : 0

  const isOwner = user && listing.owner === user.id
  const soldOut = listing.quantity === 0

  const categoryKey = String(listing.category || '').trim()
  const fallback = CATEGORY_IMAGES[categoryKey] || CATEGORY_IMAGES.Meals

  const uploadedImage = listing.image
    ? listing.image.startsWith('http')
      ? listing.image
      : `${API_ORIGIN}${listing.image}`
    : ''

  const foodImage = uploadedImage || listing.image_url || fallback

  return (
    <article className="listing-card">
      <img
        className="listing-image"
        src={foodImage}
        alt={listing.title}
        onError={(e) => {
          e.currentTarget.onerror = null
          e.currentTarget.src = fallback
        }}
      />

      <div className="listing-body">
        <div className="listing-top">
          <span className="badge">{listing.category}</span>
          <span className="discount">-{discount}%</span>
        </div>

        <h3>{listing.title}</h3>
        <p className="vendor">{listing.vendor} · {listing.area}</p>

        <p className="price">
          <strong>KSh {listing.discounted_price}</strong>
          <s>KSh {listing.original_price}</s>
        </p>

        <p className="meta">
          {listing.quantity} left · pickup by {listing.pickup_until}
        </p>

        <div className="card-actions">
          {!user && (
            <Link to="/login" className="btn">
              Log in to reserve
            </Link>
          )}

          {user?.role === 'customer' && (
            <button
              className="btn"
              disabled={soldOut}
              onClick={() => onReserve?.(listing)}
            >
              {soldOut ? 'Sold out' : 'Reserve'}
            </button>
          )}

          {isOwner && (
            <>
              <button
                className="btn btn-secondary"
                onClick={() => onEdit(listing)}
              >
                Edit
              </button>

              <button
                className="btn btn-danger"
                onClick={() => onDelete(listing)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export default ListingCard
