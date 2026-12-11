import { useState, useEffect } from 'react'
import ListingCard from '../components/ListingCard'
import ListingForm from '../components/ListingForm'
import { useAuth } from '../context/AuthContext'
import { getListings, createListing, updateListing, deleteListing } from '../services/api'

function Chakula() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    getListings()
      .then(setItems)
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (data) => {
    if (editing) {
      const updated = await updateListing(editing.id, data)
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setEditing(null)
    } else {
      const created = await createListing(data)
      setItems((prev) => [created, ...prev])
    }
    setShowForm(false)
  }

  const handleEdit = (listing) => {
    setEditing(listing)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (listing) => {
    if (!window.confirm(`Delete "${listing.title}"?`)) return
    try {
      await deleteListing(listing.id)
      setItems((prev) => prev.filter((item) => item.id !== listing.id))
    } catch (error) {
      alert(error.message)
    }
  }

  const toggleForm = () => {
    setEditing(null)
    setShowForm(!showForm)
  }

  const query = search.toLowerCase().trim()

  const visibleListings = items.filter((listing) => {
    const matchesSearch =
      listing.title.toLowerCase().includes(query) ||
      listing.vendor.toLowerCase().includes(query) ||
      listing.area.toLowerCase().includes(query)
    const matchesCategory = category === 'All' || listing.category === category
    return matchesSearch && matchesCategory
  })

  return (
    <section>
      <h1>Chakula Rescue</h1>
      <p className="tagline">
        Discounted food from kibandas and restaurants near you, before it goes to waste.
      </p>

      {user?.role === 'vendor' && (
        <button className="btn" onClick={toggleForm}>
          {showForm ? 'Close Form' : 'Post a Listing'}
        </button>
      )}

      {showForm && (
        <ListingForm
          key={editing ? editing.id : 'new'}
          onSubmit={handleSave}
          initialData={editing}
          defaultVendor={user?.username}
        />
      )}

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search food, vendors or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          <option value="Meals">Meals</option>
          <option value="Bakery">Bakery</option>
          <option value="Snacks">Snacks</option>
          <option value="Drinks">Drinks</option>
        </select>
      </div>

      <div className="card-grid">
        {loading && <p>Loading...</p>}
        {!loading && loadError && <p className="empty">{loadError}</p>}

        {!loading && !loadError && visibleListings.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            user={user}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}

        {!loading && !loadError && visibleListings.length === 0 && (
          <p className="empty">No listings match your search. Try another search or category.</p>
        )}
      </div>
    </section>
  )
}

export default Chakula