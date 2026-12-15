
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

function getToken() {
  try {
    return JSON.parse(localStorage.getItem('auth'))?.token
  } catch {
    return null
  }
}

function extractError(data) {
  if (!data) return ''
  if (data.detail) return data.detail

  if (typeof data === 'object') {
    return Object.entries(data)
      .map(([field, messages]) => `${field}: ${[].concat(messages).join(' ')}`)
      .join(' | ')
  }

  return String(data)
}

async function request(path, { method = 'GET', body } = {}) {
  const isFormData = body instanceof FormData

  const headers = {}

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Token ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body
      ? isFormData
        ? body
        : JSON.stringify(body)
      : undefined,
  })

  if (response.status === 204) return null

  let data = null

  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (response.status === 401) {
    localStorage.removeItem('auth')
    throw new Error('Your session expired. Please log in again.')
  }

  if (!response.ok) {
    throw new Error(
      extractError(data) || `Request failed (${response.status})`
    )
  }

  return data
}

// Authentication
export const registerUser = (details) =>
  request('/auth/register/', { method: 'POST', body: details })

export const loginUser = (credentials) =>
  request('/auth/login/', { method: 'POST', body: credentials })

// Chakula Rescue
export const getListings = () => request('/listings/')

export const createListing = (listing) =>
  request('/listings/', { method: 'POST', body: listing })

export const updateListing = (id, listing) =>
  request(`/listings/${id}/`, { method: 'PUT', body: listing })

export const deleteListing = (id) =>
  request(`/listings/${id}/`, { method: 'DELETE' })

export const reserveListing = (id, details) =>
  request(`/listings/${id}/reserve/`, { method: 'POST', body: details })
export const payReservation = (id) =>
  request(`/reservations/${id}/pay/`, { method: 'POST' })
export const getReservations = () => request('/reservations/')

export const getReservation = (id) =>
  request(`/reservations/${id}/`)

export const simulatePayment = (id) =>
  request(`/mpesa/simulate/${id}/`, { method: 'POST' })

// Kazi Micro-Gigs
export const getTasks = (params = {}) => {
  const query = new URLSearchParams()

  if (params.category) query.set('category', params.category)
  if (params.status) query.set('status', params.status)
  if (params.search) query.set('search', params.search)

  const suffix = query.toString() ? `?${query.toString()}` : ''

  return request(`/tasks/${suffix}`)
}

export const createTask = (task) =>
  request('/tasks/', { method: 'POST', body: task })

export const deleteTask = (id) =>
  request(`/tasks/${id}/`, { method: 'DELETE' })

export const applyToTask = (id) =>
  request(`/tasks/${id}/apply/`, { method: 'POST' })

export const withdrawFromTask = (id) =>
  request(`/tasks/${id}/withdraw/`, { method: 'POST' })

export const getTaskApplicants = (id) =>
  request(`/tasks/${id}/applicants/`)

export const assignTask = (id, applicantId) =>
  request(`/tasks/${id}/assign/`, {
    method: 'POST',
    body: { applicant_id: applicantId },
  })

export const completeTask = (id) =>
  request(`/tasks/${id}/complete/`, { method: 'POST' })
