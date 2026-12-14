
import { useState } from 'react'
import { Link } from 'react-router-dom'

function TaskCard({
  task,
  user,
  onApply,
  onWithdraw,
  onAssign,
  onComplete,
  onDelete,
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const isOwner = user && Number(task.owner) === Number(user.id)
  const applicants = task.applicants || []

  const act = async (action) => {
    setBusy(true)
    setError('')

    try {
      await action()
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="listing-card">
      <div className="listing-body">
        <div className="listing-top">
          <span className="badge">{task.category}</span>
          <span className={`status status-${task.status}`}>
            {task.status}
          </span>
        </div>

        <h3>{task.title}</h3>

        <p className="vendor">
          {task.owner_name || 'Community member'} · {task.area}
        </p>

        <p>{task.description}</p>

        <p className="price">
          <strong>KSh {Number(task.pay).toLocaleString()}</strong>
        </p>

        <p className="meta">
          {task.applicants_count ?? applicants.length} applicant(s)
          {task.assigned_to_name
            ? ` · Assigned to ${task.assigned_to_name}`
            : ''}
        </p>

        {isOwner && task.status === 'open' && applicants.length > 0 && (
          <div className="applicants">
            <h4>Applicants</h4>
            <ul>
              {applicants.map((applicant) => (
                <li key={applicant.id}>
                  <span>{applicant.applicant_name}</span>
                  <button
                    className="btn"
                    disabled={busy}
                    onClick={() =>
                      act(() => onAssign(task, applicant.applicant))
                    }
                  >
                    Assign
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {error && <p className="form-error">{error}</p>}

        <div className="card-actions">
          {!user && task.status === 'open' && (
            <Link to="/login" className="btn">
              Log in to apply
            </Link>
          )}

          {user && !isOwner && task.status === 'open' && (
            <>
              <button
                className="btn"
                disabled={busy || task.i_applied}
                onClick={() => act(() => onApply(task))}
              >
                {task.i_applied ? 'Applied' : 'Apply'}
              </button>

              {task.i_applied && (
                <button
                  className="btn btn-secondary"
                  disabled={busy}
                  onClick={() => act(() => onWithdraw(task))}
                >
                  Withdraw
                </button>
              )}
            </>
          )}

          {isOwner && task.status === 'assigned' && (
            <button
              className="btn"
              disabled={busy}
              onClick={() => act(() => onComplete(task))}
            >
              Mark as done
            </button>
          )}

          {isOwner && (
            <button
              className="btn btn-danger"
              disabled={busy}
              onClick={() => act(() => onDelete(task))}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

export default TaskCard
