const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  try {
    const raw = localStorage.getItem('eventhub_admin');
    return raw ? JSON.parse(raw).token : null;
  } catch {
    return null;
  }
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

function authHeaders() {
  const token = getToken();
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

export const api = {
  // ── Public ───────────────────────────────────────────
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

  // ── Admin (authenticated) ─────────────────────────────
  loginAdmin: (credentials) =>
    fetch(`${API_BASE}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    }).then(handleResponse),

  createEvent: (payload) =>
    fetch(`${API_BASE}/admin/events`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    }).then(handleResponse),

  updateEvent: (id, payload) =>
    fetch(`${API_BASE}/admin/events/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    }).then(handleResponse),

  deleteEvent: (id) =>
    fetch(`${API_BASE}/admin/events/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }).then(handleResponse),

  getParticipants: (id) =>
    fetch(`${API_BASE}/admin/events/${id}/participants`, {
      headers: authHeaders(),
    }).then(handleResponse),

  getExportCsvUrl: (id) => {
    const token = getToken();
    // Token passed as query param for anchor/download links where headers can't be set
    return `${API_BASE}/admin/events/${id}/export?token=${token}`;
  },
};
