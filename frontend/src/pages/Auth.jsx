import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Auth({ mode }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', role: 'customer', phone: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (isRegister) {
        await register(form)
      } else {
        await login({ username: form.username, password: form.password })
      }
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="listing-form auth-card" onSubmit={handleSubmit}>
      <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
      {error && <p className="form-error">{error}</p>}

      <div className="form-stack">
        <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
        <input
          type="password" name="password" placeholder="Password (at least 6 characters)"
          value={form.password} onChange={handleChange} required
        />
        {isRegister && (
          <>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="customer">Customer (buy food, take gigs)</option>
              <option value="vendor">Vendor (sell food)</option>
            </select>
            <input name="phone" placeholder="M-Pesa number, e.g. 0712345678" value={form.phone} onChange={handleChange} />
          </>
        )}
      </div>

      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}
      </button>

      <p className="meta">
        {isRegister ? (
          <>Already registered? <Link to="/login">Log in</Link></>
        ) : (
          <>New here? <Link to="/register">Create an account</Link></>
        )}
      </p>
    </form>
  )
}

export default Auth