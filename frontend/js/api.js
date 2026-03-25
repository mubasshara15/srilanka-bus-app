// js/api.js - API client for all backend requests
const API_BASE = (() => {
  if (window.location.protocol.startsWith('http')) {
    const host = window.location.hostname;
    const backendHost = host === '127.0.0.1' || host === 'localhost' ? 'localhost' : host;
    return `${window.location.protocol}//${backendHost}:5000/api`;
  }
  return 'http://localhost:5000/api';
})();

// ─── Token Management ─────────────────────────────────────────
const Auth = {
  getToken: () => localStorage.getItem('sl_bus_token'),
  setToken: (t) => localStorage.setItem('sl_bus_token', t),
  removeToken: () => localStorage.removeItem('sl_bus_token'),
  getUser: () => JSON.parse(localStorage.getItem('sl_bus_user') || 'null'),
  setUser: (u) => localStorage.setItem('sl_bus_user', JSON.stringify(u)),
  removeUser: () => localStorage.removeItem('sl_bus_user'),
  isLoggedIn: () => !!localStorage.getItem('sl_bus_token'),
  isAdmin: () => {
    const u = Auth.getUser();
    return u && u.role === 'admin';
  },
  logout: () => {
    Auth.removeToken();
    Auth.removeUser();
    window.location.href = '/';
  }
};

// ─── HTTP helper ──────────────────────────────────────────────
const api = async (endpoint, options = {}) => {
  const token = Auth.getToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  };
  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
  }
  const res = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// ─── API Methods ──────────────────────────────────────────────
const BusAPI = {
  getAll: (params = {}) => api('/buses?' + new URLSearchParams(params)),
  getById: (id) => api(`/buses/${id}`),
  create: (data) => api('/buses', { method: 'POST', body: data }),
  update: (id, data) => api(`/buses/${id}`, { method: 'PUT', body: data }),
  delete: (id) => api(`/buses/${id}`, { method: 'DELETE' }),
};

const RouteAPI = {
  getAll: (params = {}) => api('/routes?' + new URLSearchParams(params)),
  getById: (id) => api(`/routes/${id}`),
  getLocations: (q = '') => api(`/routes/locations?q=${encodeURIComponent(q)}`),
  create: (data) => api('/routes', { method: 'POST', body: data }),
  update: (id, data) => api(`/routes/${id}`, { method: 'PUT', body: data }),
  delete: (id) => api(`/routes/${id}`, { method: 'DELETE' }),
};

const TimetableAPI = {
  getAll: (params = {}) => api('/timetables?' + new URLSearchParams(params)),
  search: (params = {}) => api('/timetables/search?' + new URLSearchParams(params)),
  getById: (id) => api(`/timetables/${id}`),
  getAnalytics: () => api('/timetables/analytics/summary'),
  create: (data) => api('/timetables', { method: 'POST', body: data }),
  update: (id, data) => api(`/timetables/${id}`, { method: 'PUT', body: data }),
  delete: (id) => api(`/timetables/${id}`, { method: 'DELETE' }),
};

const UserAPI = {
  getAll: (params = {}) => api('/users?' + new URLSearchParams(params)),
};

const FavoriteAPI = {
  getAll: () => api('/favorites'),
  add: (route_id) => api('/favorites', { method: 'POST', body: { route_id } }),
  remove: (route_id) => api(`/favorites/${route_id}`, { method: 'DELETE' }),
  check: (route_id) => api(`/favorites/check/${route_id}`),
};

const AuthAPI = {
  register: (data) => api('/auth/register', { method: 'POST', body: data }),
  login: (data) => api('/auth/login', { method: 'POST', body: data }),
  profile: () => api('/auth/profile'),
};
