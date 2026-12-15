
import { useState } from 'react'

const EMPTY = {
  title: '',
  vendor: '',
  area: '',
  category: '',
  original_price: '',
  discounted_price: '',
  quantity: '',
  pickup_until: '',
  image_url: '',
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

  const [imageFile, setImageFile] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const required = Object.entries(formData).filter(
      ([key]) => key !== 'image_url'
    )

    if (required.some(([, value]) => String(value).trim() === '')) {
      setError('Please fill in all required fields.')
      return
    }

    const original_price = Number(formData.original_price)
    const discounted_price = Number(formData.discounted_price)
    const quantity = Number(formData.quantity)

    if (
      !Number.isFinite(original_price) ||
      !Number.isFinite(discounted_price) ||
      original_price <= 0 ||
      discounted_price <= 0
    ) {
      setError('Enter valid prices greater than zero.')
      return
    }

    if (discounted_price >= original_price) {
      setError('Discounted price must be lower than original price.')
      return
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Quantity must be a whole number of at least 1.')
      return
    }

    const data = new FormData()

    Object.entries({
      ...formData,
      original_price,
      discounted_price,
      quantity,
    }).forEach(([key, value]) => {
      data.append(key, value)
    })

    if (imageFile) {
      data.append('image', imageFile)
    }

    setBusy(true)

    try {
      await onSubmit(data)
      setError('')

      if (!isEditing) {
        setFormData({ ...EMPTY, vendor: defaultVendor })
        setImageFile(null)

        const fileInput = document.getElementById('food-image')
        if (fileInput) fileInput.value = ''
      }
    } catch (err) {
      setError(err.message || 'Failed to save listing.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Edit Listing' : 'Post a Food Listing'}</h2>

      {error && <p className="form-error">{error}</p>}

      <div className="form-grid">
        <input
          type="text"
          name="title"
          placeholder="Food name"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="vendor"
          placeholder="Vendor name"
          value={formData.vendor}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="area"
          placeholder="Location / Area"
          value={formData.area}
          onChange={handleChange}
          required
        />

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="">Select category</option>
          <option value="Meals">Meals</option>
          <option value="Bakery">Bakery</option>
          <option value="Snacks">Snacks</option>
          <option value="Drinks">Drinks</option>
        </select>

        <input
          type="number"
          name="original_price"
          placeholder="Original price (KSh)"
          value={formData.original_price}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="discounted_price"
          placeholder="Discounted price (KSh)"
          value={formData.discounted_price}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="quantity"
          placeholder="Available quantity"
          value={formData.quantity}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="pickup_until"
          placeholder="Pickup deadline (e.g. 8:00 PM)"
          value={formData.pickup_until}
          onChange={handleChange}
          required
        />

        <input
          type="url"
          name="image_url"
          placeholder="Online image URL (optional)"
          value={formData.image_url}
          onChange={handleChange}
        />

        <label className="image-upload-field">
          Upload food photograph (optional)
          <input
            id="food-image"
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
        </label>

        {imageFile && (
          <p className="image-selected">
            Selected image: {imageFile.name}
          </p>
        )}
      </div>

      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Listing'}
      </button>
    </form>
  )
}

export default ListingForm
