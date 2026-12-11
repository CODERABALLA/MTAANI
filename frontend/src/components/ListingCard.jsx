import { Link } from 'react-router-dom'

function ListingCard({ listing, user, onReserve, onEdit, onDelete }) {
  const discount = Math.round(
    ((listing.original_price - listing.discounted_price) / listing.original_price) * 100
  )
  const isOwner = user && listing.owner === user.id
  const soldOut = listing.quantity === 0

  return (
    <article className="listing-card">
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
      <p className="meta">{listing.quantity} left · pickup by {listing.pickup_until}</p>

      <div className="card-actions">
        {!user && <Link to="/login" className="btn">Log in to reserve</Link>}

        {user?.role === 'customer' && (
          <button className="btn" disabled={soldOut} onClick={() => onReserve?.(listing)}>
            {soldOut ? 'Sold out' : 'Reserve'}
          </button>
        )}

        {isOwner && (
          <>
            <button className="btn btn-secondary" onClick={() => onEdit(listing)}>Edit</button>
            <button className="btn btn-danger" onClick={() => onDelete(listing)}>Delete</button>
          </>
        )}
      </div>
    </article>
  )
}

export default ListingCard