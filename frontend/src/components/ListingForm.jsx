import { useState } from 'react'

const EMPTY = {
  title: '', vendor: '', area: '', category: '',
  original_price: '', discounted_price: '', quantity: '', pickup_until: '',image_url: '',
}

function toForm(listing) {
  return {
    title: listing.title,
    vendor: listing.vendor,
    area: listing.area,
    category: listing.category,
    original_price: String(listing.original_price),
    discounted_price: String(listing.discounted_price),
    quantity: String(listing.quantity),
    pickup_until: listing.pickup_until,
    image_url: listing.image_url || '',
  }
}

function ListingForm({ onSubmit, initialData, defaultVendor = '' }) {
  const isEditing = Boolean(initialData)
  const [formData, setFormData] = useState(
    isEditing ? toForm(initialData) : { ...EMPTY, vendor: defaultVendor }
  )
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

        const required = Object.entries(formData).filter(([key]) => key !== 'image_url')
    if (required.some(([, value]) => String(value).trim() === '')) {
      setError('Please fill in all fields.')
      return
    }

    const original_price = Number(formData.original_price)
    const discounted_price = Number(formData.discounted_price)
    const quantity = Number(formData.quantity)

    if (discounted_price >= original_price) {
      setError('Discounted price must be lower than original price.')
      return
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Quantity must be a whole number of at least 1.')
      return
    }

    setBusy(true)
    try {
      await onSubmit({ ...formData, original_price, discounted_price, quantity })
      setError('')
      if (!isEditing) setFormData({ ...EMPTY, vendor: defaultVendor })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Edit Listing' : 'Post a Food Listing'}</h2>

      {error && <p className="form-error">{error}</p>}

      <div className="form-grid">
        <input type="text" name="title" placeholder="Food name" value={formData.title} onChange={handleChange} />
        <input type="text" name="vendor" placeholder="Vendor name" value={formData.vendor} onChange={handleChange} />
        <input type="text" name="area" placeholder="Location / Area" value={formData.area} onChange={handleChange} />

        <select name="category" value={formData.category} onChange={handleChange}>
          <option value="">Select category</option>
          <option value="Meals">Meals</option>
          <option value="Bakery">Bakery</option>
          <option value="Snacks">Snacks</option>
          <option value="Drinks">Drinks</option>
        </select>

        <input type="number" name="original_price" placeholder="Original price (KSh)" value={formData.original_price} onChange={handleChange} />
        <input type="number" name="discounted_price" placeholder="Discounted price (KSh)" value={formData.discounted_price} onChange={handleChange} />
        <input type="number" name="quantity" placeholder="Available quantity" value={formData.quantity} onChange={handleChange} />
        <input type="text" name="pickup_until" placeholder="Pickup deadline (e.g. 8:00 PM)" value={formData.pickup_until} onChange={handleChange} />
        <input type="url" name="image_url" placeholder="Image link (optional, https://...)" value={formData.image_url} onChange={handleChange} />
      </div>

      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Listing'}
      </button>
    </form>
  )
}

export default ListingForm