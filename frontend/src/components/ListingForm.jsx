import { useState } from 'react'

function ListingForm({ onAdd }) {

  const [formData, setFormData] = useState({
    title: '',
    vendor: '',
    area: '',
    category: '',
    original_price: '',
    discounted_price: '',
    quantity: '',
    pickup_until: ''
  })

  const [error, setError] = useState('')



const handleChange = (e) => {
  const { name, value } = e.target

  setFormData({
    ...formData,
    [name]: value
  })
}

const handleSubmit = (e) => {
  e.preventDefault()

  const emptyField = Object.values(formData).some(
    (value) => value.trim() === ''
  )

  if (emptyField) {
    setError('Please fill in all fields.')
    return
  }

  const originalPrice = Number(formData.original_price)
  const discountedPrice = Number(formData.discounted_price)
  const quantity = Number(formData.quantity)

  if (discountedPrice >= originalPrice) {
    setError('Discounted price must be lower than original price.')
    return
  }

  if (quantity < 1) {
    setError('Quantity must be at least 1.')
    return
  }

  const newListing = {
    ...formData,
    id: Date.now(),
    original_price: originalPrice,
    discounted_price: discountedPrice,
    quantity: quantity
  }

  onAdd(newListing)

  setError('')

  setFormData({
    title: '',
    vendor: '',
    area: '',
    category: '',
    original_price: '',
    discounted_price: '',
    quantity: '',
    pickup_until: ''
  })
}
return (
  <form className="listing-form" onSubmit={handleSubmit}>

    <h2>Post a Food Listing</h2>

    {error && <p className="form-error">{error}</p>}

    <div className="form-grid">

      <input
        type="text"
        name="title"
        placeholder="Food name"
        value={formData.title}
        onChange={handleChange}
      />

      <input
        type="text"
        name="vendor"
        placeholder="Vendor name"
        value={formData.vendor}
        onChange={handleChange}
      />

      <input
        type="text"
        name="area"
        placeholder="Location / Area"
        value={formData.area}
        onChange={handleChange}
      />

      <select
        name="category"
        value={formData.category}
        onChange={handleChange}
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
      />

      <input
        type="number"
        name="discounted_price"
        placeholder="Discounted price (KSh)"
        value={formData.discounted_price}
        onChange={handleChange}
      />

      <input
        type="number"
        name="quantity"
        placeholder="Available quantity"
        value={formData.quantity}
        onChange={handleChange}
      />

      <input
        type="text"
        name="pickup_until"
        placeholder="Pickup deadline (e.g. 8:00 PM)"
        value={formData.pickup_until}
        onChange={handleChange}
      />

    </div>

    <button type="submit" className="btn">
      Publish Listing
    </button>

  </form>
)
}
export default ListingForm
