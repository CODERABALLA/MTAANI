
import { useState, useEffect } from 'react'
import ListingCard from '../components/ListingCard'
import ListingForm from '../components/ListingForm'
import { getListings, createListing } from '../services/api'

function Chakula() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [items, setItems] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Fetch listings from Django when the page opens
  useEffect(() => {
    getListings()
      .then((data) => {
        setItems(data)
      })
      .catch((error) => {
        setLoadError(error.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // Save a new listing through the Django API
  const addListing = async (newListing) => {
    try {
      const created = await createListing(newListing)

      setItems((prevItems) => [created, ...prevItems])
      setShowForm(false)
    } catch (error) {
      alert(error.message)
    }
  }

  const query = search.toLowerCase().trim()

  const visibleListings = items.filter((listing) => {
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

      <button
        className="btn"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? 'Close Form' : 'Post a Listing'}
      </button>

      {showForm && (
        <ListingForm onAdd={addListing} />
      )}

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

        {loading && <p>Loading...</p>}

        {!loading && loadError && (
          <p className="empty">{loadError}</p>
        )}

        {!loading && !loadError && visibleListings.length > 0 && (
          visibleListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))
        )}

        {!loading && !loadError && visibleListings.length === 0 && (
          <p className="empty">
            No listings match your search. Try another search or category.
          </p>
        )}

      </div>
    </section>
  )
}

export default Chakula
