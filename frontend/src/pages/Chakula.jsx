import { useState, useEffect } from 'react'
import ListingCard from '../components/ListingCard'
import ListingForm from '../components/ListingForm'
import { useAuth } from '../context/AuthContext'

import {
  getListings,
  createListing,
  updateListing,
  deleteListing,
  reserveListing,
  payReservation,
  getReservation,
} from '../services/api'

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
    try {
      if (editing) {
        const updated = await updateListing(editing.id, data)

        setItems((prev) =>
          prev.map((item) =>
            item.id === updated.id ? updated : item
          )
        )

        setEditing(null)
      } else {
        const created = await createListing(data)
        setItems((prev) => [created, ...prev])
      }

      setShowForm(false)
    } catch (error) {
      alert(error.message || 'Failed to save listing.')
      throw error
    }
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

      setItems((prev) =>
        prev.filter((item) => item.id !== listing.id)
      )
    } catch (error) {
      alert(error.message || 'Failed to delete listing.')
    }
  }

  const toggleForm = () => {
    setEditing(null)
    setShowForm(!showForm)
  }

  const query = search.toLowerCase().trim()

  const normalizeCategory = (value) =>
    String(value || '').trim().toLowerCase()

  const visibleListings = items.filter((listing) => {
    const matchesSearch =
      String(listing.title || '').toLowerCase().includes(query) ||
      String(listing.vendor || '').toLowerCase().includes(query) ||
      String(listing.area || '').toLowerCase().includes(query)

    const matchesCategory =
      category === 'All' ||
      normalizeCategory(listing.category) === normalizeCategory(category)

    return matchesSearch && matchesCategory
  })

  const handleReserve = async (listing) => {
    const quantityInput = window.prompt(
      `How many units of ${listing.title} would you like to reserve?`
    )

    if (quantityInput === null) return

    const quantity = Number(quantityInput)

    if (!Number.isInteger(quantity) || quantity < 1) {
      alert('Enter a valid quantity.')
      return
    }

    if (quantity > listing.quantity) {
      alert('The requested quantity is not available.')
      return
    }

    const phone = window.prompt(
      'Enter your M-PESA phone number (e.g. 0712345678):'
    )

    if (!phone) return

    let reservation

    try {
      reservation = await reserveListing(listing.id, {
        quantity,
        phone,
      })
    } catch (error) {
      alert(error.message || 'Reservation failed.')
      return
    }

    try {
      await payReservation(reservation.id)
      alert('Check your phone and enter your M-Pesa PIN to complete payment.')
    } catch (error) {
      alert(
        `${error.message || 'Could not send M-Pesa prompt.'}\n\n` +
        'You can try paying again later.'
      )
    }

    let attempts = 0
    const poll = setInterval(async () => {
      attempts += 1

      try {
        const updated = await getReservation(reservation.id)

        if (updated.status === 'paid') {
          clearInterval(poll)
          alert(
            `Payment received!\n\n` +
            `Pickup code: ${updated.pickup_code}\n` +
            `Amount: KSh ${updated.amount}\n\n` +
            `Show this code at the vendor to collect your food.`
          )
          const updatedListings = await getListings()
          setItems(updatedListings)
        } else if (updated.status === 'cancelled' || attempts >= 20) {
          clearInterval(poll)
        }
      } catch {
        clearInterval(poll)
      }
    }, 3000)

    const updatedListings = await getListings()
    setItems(updatedListings)
  }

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

        {!loading && !loadError && visibleListings.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            user={user}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onReserve={handleReserve}
          />
        ))}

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