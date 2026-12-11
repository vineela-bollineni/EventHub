const API_BASE = 'http://localhost:5000/api';

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const api = {
  // Public Event Endpoints
  getEvents: () => fetch(`${API_BASE}/events`).then(handleResponse),
  getEvent: (id) => fetch(`${API_BASE}/events/${id}`).then(handleResponse),
  registerForEvent: (id, payload) =>
    fetch(`${API_BASE}/events/${id}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(handleResponse),
  lookupRegistration: (query) =>
    fetch(`${API_BASE}/events/lookup/${encodeURIComponent(query)}`).then(handleResponse),

  // Admin Endpoints
  loginAdmin: (credentials) =>
    fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    }).then(handleResponse),
  createEvent: (payload) =>
    fetch(`${API_BASE}/admin/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(handleResponse),
  updateEvent: (id, payload) =>
    fetch(`${API_BASE}/admin/events/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(handleResponse),
  deleteEvent: (id) =>
    fetch(`${API_BASE}/admin/events/${id}`, { method: 'DELETE' }).then(handleResponse),
  getParticipants: (id) =>
    fetch(`${API_BASE}/admin/events/${id}/participants`).then(handleResponse),
  getExportCsvUrl: (id) => `${API_BASE}/admin/events/${id}/export`,
};