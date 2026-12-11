const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export async function getListings() {
  const response = await fetch(`${API_URL}/listings/`)
  if (!response.ok) throw new Error('Failed to load listings')
  return response.json()
}

export async function createListing(listing) {
  const response = await fetch(`${API_URL}/listings/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(listing),
  })
  if (!response.ok) throw new Error('Failed to create listing')
  return response.json()
}