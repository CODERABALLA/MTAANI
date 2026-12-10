
import { useState } from 'react'
import { tasks } from '../data/tasks'
import TaskCard from '../components/TaskCard'
import TaskForm from '../components/TaskForm'

function Kazi() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')

  const [items, setItems] = useState(tasks)
  const [showForm, setShowForm] = useState(false)

  // Add a new task
  const addTask = (newTask) => {
    setItems((prevItems) => [...prevItems, newTask])
  }

  // Apply for a task
  const applyForTask = (taskId) => {
    setItems((prevItems) =>
      prevItems.map((task) =>
        task.id === taskId && task.status === 'open'
          ? { ...task, applicants: task.applicants + 1 }
          : task
      )
    )
  }

  // Search query
  const query = search.toLowerCase().trim()

  // Filter tasks
  const visibleTasks = items.filter((task) => {

    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      task.area.toLowerCase().includes(query)

    const matchesCategory =
      category === 'All' || task.category === category

    const matchesStatus =
      status === 'All' || task.status === status

    return matchesSearch && matchesCategory && matchesStatus
  })

  return (
    <section>

      <h1>Kazi Micro-Gigs</h1>

      <p className="tagline">
        Find small jobs and opportunities within your neighbourhood.
      </p>

      <button
        className="btn"
        onClick={() => setShowForm(!showForm)}
      >
        {showForm ? 'Close Form' : 'Post a Task'}
      </button>

      {showForm && (
        <TaskForm onAdd={addTask} />
      )}

      <div className="toolbar">

        <input
          type="text"
          placeholder="Search tasks or locations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Errands">Errands</option>
          <option value="Tutoring">Tutoring</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Delivery">Delivery</option>
          <option value="Repairs">Repairs</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="open">Open</option>
          <option value="assigned">Assigned</option>
          <option value="done">Done</option>
        </select>

      </div>

      <div className="card-grid">

        {visibleTasks.length > 0 ? (

          visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onApply={applyForTask}
            />
          ))

        ) : (

          <p className="empty">
            No tasks match your search.
            Try another search or filter.
          </p>

        )}

      </div>

    </section>
  )
}

export default Kazi
