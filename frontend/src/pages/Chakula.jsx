import { useState } from 'react'
import ListingCard from '../components/ListingCard'
import { listings } from '../data/listings'

function Chakula() {
  const [search, setSearch] = useState('')
const [category, setCategory] = useState('All')
const query = search.toLowerCase().trim()

const visibleListings = listings.filter((listing) => {

  const matchesSearch =
    listing.title.toLowerCase().includes(query) ||
    listing.vendor.toLowerCase().includes(query) ||
    listing.area.toLowerCase().includes(query)

  const matchesCategory =
    category === 'All' || listing.category === category

  return matchesSearch && matchesCategory

})
  return (
    <section>
      <h1>Chakula Rescue</h1>
      <p className="tagline">
        Discounted food from kibandas and restaurants near you, before it goes to waste.
      </p>

      <div className="toolbar">

  <input
    type="text"
    placeholder="Search food, vendors or location..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />

  <select
    value={category}
    onChange={(e) => setCategory(e.target.value)}
  >
    <option value="All">All Categories</option>
    <option value="Meals">Meals</option>
    <option value="Bakery">Bakery</option>
    <option value="Snacks">Snacks</option>
    <option value="Drinks">Drinks</option>
  </select>

</div>
      <div className="card-grid">
       {visibleListings.length > 0 ? (
  visibleListings.map((listing) => (
    <ListingCard key={listing.id} listing={listing} />
  ))
) : (
  <p className="empty">No listings match your search. Try another search or category.</p>
)}
      </div>
    </section>
  )
}

export default Chakula