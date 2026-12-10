import { useState } from 'react'

function TaskForm({ onAdd }) {
  const [formData, setFormData] = useState({
    title: '',
    poster: '',
    area: '',
    category: '',
    pay: '',
    description: ''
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

    const pay = Number(formData.pay)

    if (!Number.isFinite(pay) || pay <= 0) {
      setError('Payment must be greater than 0.')
      return
    }

    const newTask = {
      ...formData,
      id: Date.now(),
      pay: pay,
      status: 'open',
      applicants: 0
    }

    onAdd(newTask)

    setError('')

    setFormData({
      title: '',
      poster: '',
      area: '',
      category: '',
      pay: '',
      description: ''
    })
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit}>
      <h2>Post a Task</h2>

      {error && <p className="form-error">{error}</p>}

      <div className="form-grid">
        <input
          type="text"
          name="title"
          placeholder="Task title"
          value={formData.title}
          onChange={handleChange}
        />

        <input
          type="text"
          name="poster"
          placeholder="Your name"
          value={formData.poster}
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
          <option value="Errands">Errands</option>
          <option value="Tutoring">Tutoring</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Delivery">Delivery</option>
          <option value="Repairs">Repairs</option>
        </select>

        <input
          type="number"
          name="pay"
          placeholder="Payment amount (KSh)"
          value={formData.pay}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Describe the task"
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="btn">
        Publish Task
      </button>
    </form>
  )
}

export default TaskForm