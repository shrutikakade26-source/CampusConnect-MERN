
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'campusconnect_admin_token';

// Admin authentication
export const loginAdmin = (email, password) =>
  request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }).then((data) => {
    sessionStorage.setItem(TOKEN_KEY, data.token);
    return data;
  });

export const logoutAdmin = () => {
  sessionStorage.removeItem(TOKEN_KEY);
};

export const isAdminLoggedIn = () =>
  Boolean(sessionStorage.getItem(TOKEN_KEY));

// Common API request function
async function request(path, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY);

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      logoutAdmin();
    }

    throw new Error(data.message || 'Request failed.');
  }

  return data;
}

// Get events
export const getEvents = (
  search = '',
  category = 'All',
  status = 'All'
) => {
  const params = new URLSearchParams();

  if (search) params.set('search', search);

  if (category !== 'All') {
    params.set('category', category);
  }

  if (status !== 'All') {
    params.set('status', status);
  }

  return request(`/events?${params.toString()}`);
};

// Create event
export const createEvent = (event) =>
  request('/events', {
    method: 'POST',
    body: JSON.stringify(event)
  });

// Update event
export const updateEvent = (id, event) =>
  request(`/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(event)
  });

// Delete event
export const deleteEvent = (id) =>
  request(`/events/${id}`, {
    method: 'DELETE'
  });

// Register student (public)
export const registerStudent = (id, student) =>
  request(`/events/${id}/register`, {
    method: 'POST',
    body: JSON.stringify(student)
  });

// Delete student registration
export const deleteRegistration = (eventId, registrationId) =>
  request(`/events/${eventId}/registrations/${registrationId}`, {
    method: 'DELETE'
  });
