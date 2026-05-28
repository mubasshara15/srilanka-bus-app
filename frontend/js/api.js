const API_BASE = 'http://localhost:5000/api';

/* ---------------- REQUEST HELPER ---------------- */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('slbus_token');

  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const config = {
    method: options.method || 'GET',
    headers
  };

  // IMPORTANT FIX
  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }

    return data;

  } catch (err) {
    throw new Error(err.message || 'Network error');
  }
}

/* ---------------- AUTH API ---------------- */
const AuthAPI = {
  login(credentials) {
    return request('/auth/login', {
      method: 'POST',
      body: credentials
    });
  },

  register(userData) {
    return request('/auth/register', {
      method: 'POST',
      body: userData
    });
  }
};

/* ---------------- AUTH ---------------- */
const Auth = {
  setToken(token) {
    localStorage.setItem('slbus_token', token);
  },

  getToken() {
    return localStorage.getItem('slbus_token');
  },

  setUser(user) {
    localStorage.setItem('slbus_user', JSON.stringify(user));
  },

  getUser() {
    try {
      return JSON.parse(localStorage.getItem('slbus_user'));
    } catch {
      return null;
    }
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  isAdmin() {
    const user = this.getUser();
    return user?.role === 'admin';
  },

  async login(credentials) {
    const res = await AuthAPI.login(credentials);

    this.setToken(res.token);
    this.setUser(res.user);

    return res;
  },

  async register(data) {
    const res = await AuthAPI.register(data);

    this.setToken(res.token);
    this.setUser(res.user);

    return res;
  },

  logout() {
    localStorage.removeItem('slbus_token');
    localStorage.removeItem('slbus_user');
    window.location.href = '../index.html';
  }
};

/* ---------------- USERS ---------------- */
const UserAPI = {
  getAll() {
    return request('/users');
  }
};

/* ---------------- BUSES ---------------- */
const BusAPI = {
  getAll() {
    return request('/buses');
  },

  create(data) {
    return request('/buses', {
      method: 'POST',
      body: data
    });
  }
};

/* ---------------- ROUTES ---------------- */
const RouteAPI = {
  getAll() {
    return request('/routes');
  },

  getById(id) {
    return request(`/routes/${id}`);
  },

  create(data) {
    return request('/routes', {
      method: 'POST',
      body: data
    });
  }
};

/* ---------------- TIMETABLES ---------------- */
const TimetableAPI = {
  getAll() {
    return request('/timetables');
  },

  create(data) {
    return request('/timetables', {
      method: 'POST',
      body: data
    });
  }
};

/* ---------------- FAVORITES ---------------- */
const FavoriteAPI = {
  getAll() {
    return request('/favorites');
  },

  add(routeId) {
    return request('/favorites', {
      method: 'POST',
      body: { route_id: routeId }
    });
  },

  remove(routeId) {
    return request(`/favorites/${routeId}`, {
      method: 'DELETE'
    });
  }
};