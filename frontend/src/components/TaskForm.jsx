
import { useState } from 'react'

function TaskForm({ onAdd, category }) {
  const [formData, setFormData] = useState({
    title: '',
    area: '',
    pay: '',
    description: '',
  })

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (
      !formData.title.trim() ||
      !formData.area.trim() ||
      !formData.description.trim() ||
      !formData.pay
    ) {
      setError('Please fill in all fields.')
      return
    }

    const pay = Number(formData.pay)

    if (!Number.isFinite(pay) || pay <= 0) {
      setError('Payment must be greater than zero.')
      return
    }

    setSaving(true)

    try {
      await onAdd({
        title: formData.title.trim(),
        description: formData.description.trim(),
        area: formData.area.trim(),
        category,
        pay,
      })

      setFormData({
        title: '',
        area: '',
        pay: '',
        description: '',
      })
    } catch (err) {
      setError(err.message || 'Could not publish the task.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="listing-form" onSubmit={handleSubmit}>
      <h2>Post a {category} Task</h2>

      {error && <p className="form-error">{error}</p>}

      <div className="form-grid">
        <input
          type="text"
          name="title"
          placeholder="Task title"
          value={formData.title}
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

        <input
          type="number"
          name="pay"
          placeholder="Payment amount (KSh)"
          min="0.01"
          step="0.01"
          value={formData.pay}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Describe the task"
          value={formData.description}
          onChange={handleChange}
          required
        />
      </div>

      <button type="submit" className="btn" disabled={saving}>
        {saving ? 'Publishing...' : 'Publish Task'}
      </button>
    </form>
  )
}

export default TaskForm
