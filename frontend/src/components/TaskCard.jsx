
function TaskCard({ task, onApply }) {
  return (
    <div className="listing-card task-card">

      <div className="task-card-header">
        <span className="task-category">
          {task.category}
        </span>

        <span className={`status-badge status-${task.status}`}>
          {task.status}
        </span>
      </div>

      <h3>{task.title}</h3>

      <p>{task.description}</p>

      <p>
        <strong>Posted by:</strong> {task.poster}
      </p>

      <p>
        <strong>Location:</strong> {task.area}
      </p>

      <div className="task-details">
        <h3>KSh {task.pay.toLocaleString()}</h3>

        <span>
          {task.applicants} applicant(s)
        </span>
      </div>

      <button
        className="btn"
        disabled={task.status !== 'open'}
        onClick={() => onApply(task.id)}
      >
        {task.status === 'open' ? 'Apply' : 'Unavailable'}
      </button>

    </div>
  )
}

export default TaskCard
