function ListingCard({ listing }) {
  const discount = Math.round(
    ((listing.original_price - listing.discounted_price) / listing.original_price) * 100
  )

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
      <button className="btn" disabled={listing.quantity === 0}>
        {listing.quantity === 0 ? 'Sold out' : 'Reserve'}
      </button>
    </article>
  )
}

export default ListingCard