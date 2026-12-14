
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getTasks,
  createTask,
  deleteTask,
  applyToTask,
  withdrawFromTask,
  assignTask,
  completeTask,
} from '../services/api'
import TaskCard from '../components/TaskCard'
import TaskForm from '../components/TaskForm'

const categories = [
  { name: 'Errands', description: 'Shopping, collections and everyday assistance.' },
  { name: 'Tutoring', description: 'Academic support and learning opportunities.' },
  { name: 'Cleaning', description: 'Household and neighbourhood cleaning tasks.' },
  { name: 'Delivery', description: 'Local deliveries and item transportation.' },
  { name: 'Repairs', description: 'Repairs, maintenance and practical skills.' },
]

function Kazi() {
  const { user } = useAuth()

  const [selectedCategory, setSelectedCategory] = useState(null)
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadTasks = async () => {
    if (!selectedCategory) return

    setLoading(true)
    setError('')

    try {
      const data = await getTasks({
        category: selectedCategory,
        status: status === 'All' ? '' : status,
        search: search.trim(),
      })

      setItems(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Could not load tasks.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [selectedCategory, status, search])

  const handleCreate = async (taskData) => {
    await createTask(taskData)
    setShowForm(false)
    await loadTasks()
  }

  const handleApply = async (task) => {
    await applyToTask(task.id)
    await loadTasks()
  }

  const handleWithdraw = async (task) => {
    await withdrawFromTask(task.id)
    await loadTasks()
  }

  const handleAssign = async (task, applicantId) => {
    await assignTask(task.id, applicantId)
    await loadTasks()
  }

  const handleComplete = async (task) => {
    await completeTask(task.id)
    await loadTasks()
  }

  const handleDelete = async (task) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return
    await deleteTask(task.id)
    await loadTasks()
  }

  if (!selectedCategory) {
    return (
      <section>
        <h1>Kazi Micro-Gigs</h1>
        <p className="tagline">
          Find small jobs and opportunities within your neighbourhood.
        </p>

        <h2>Explore Job Categories</h2>

        <div className="card-grid">
          {categories.map((item) => (
            <article
              className="listing-card"
              key={item.name}
              onClick={() => setSelectedCategory(item.name)}
              style={{ cursor: 'pointer' }}
            >
              <div className="listing-body">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <button
                  className="btn"
                  type="button"
                  onClick={() => setSelectedCategory(item.name)}
                >
                  View Tasks
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section>
      <button
        className="btn btn-secondary"
        onClick={() => {
          setSelectedCategory(null)
          setSearch('')
          setStatus('All')
          setShowForm(false)
        }}
      >
        ← All Categories
      </button>

      <h1>{selectedCategory} Tasks</h1>
      <p className="tagline">
        Browse and find {selectedCategory.toLowerCase()} opportunities near you.
      </p>

      {user && (
        <button className="btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Close Form' : 'Post a Task'}
        </button>
      )}

      {!user && (
        <p>
          <a href="/login">Log in</a> to post a task or apply for an opportunity.
        </p>
      )}

      {showForm && (
        <TaskForm
          category={selectedCategory}
          onAdd={handleCreate}
        />
      )}

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search tasks or locations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="open">Open</option>
          <option value="assigned">Assigned</option>
          <option value="done">Done</option>
        </select>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p>Loading tasks...</p>
      ) : (
        <div className="card-grid">
          {items.length > 0 ? (
            items.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                user={user}
                onApply={handleApply}
                onWithdraw={handleWithdraw}
                onAssign={handleAssign}
                onComplete={handleComplete}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <p className="empty">
              No tasks found in this category. Try another search or check back later.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export default Kazi
