// js/navbar.js - Injects shared navbar into every page
(function injectNavbar() {
  const basePath = window.location.pathname.includes('/pages/') ? '..' : '.';
  const resolved = (p) => `${basePath}/${p}`.replace(/\/+/g, '/');

  const navbar = `
  <nav class="navbar">
    <a href="${resolved('index.html')}" class="nav-brand">
      <div class="brand-icon">🚌</div>
      <span>SL<span>Bus</span></span>
    </a>
    <ul class="nav-links" id="navLinks">
      <li><a href="${resolved('index.html')}">🏠 Home</a></li>
      <li><a href="${resolved('pages/timetable.html')}">📅 Timetable</a></li>
      <li><a href="${resolved('pages/routes.html')}">🗺️ Routes</a></li>
      <li><a href="${resolved('pages/favorites.html')}" data-auth="user">❤️ Favorites</a></li>
      <li><a href="${resolved('pages/admin.html')}" data-auth="admin">⚙️ Admin</a></li>
      <li data-auth="guest"><a href="#" onclick="Modal.open('authModal'); return false;">🔑 Login</a></li>
      <li data-auth="user">
        <a href="#" onclick="Auth.logout(); return false;" data-action="logout">
          👋 Logout (<span class="user-name"></span>)
        </a>
      </li>
    </ul>
    <div class="nav-actions">
      <button class="theme-toggle" title="Toggle theme">🌙</button>
      <button class="nav-hamburger" id="navHamburger" aria-label="Menu">☰</button>
    </div>
  </nav>`;

  // Auth Modal
  const authModal = `
  <div class="modal-overlay" id="authModal">
    <div class="modal">
      <div class="modal-header">
        <h3 id="authModalTitle">Login to SLBus</h3>
        <button class="modal-close">✕</button>
      </div>
      <div class="modal-body">
        <div id="loginForm">
          <div class="form-group" style="margin-bottom:1rem">
            <label>Email Address</label>
            <input type="email" id="loginEmail" placeholder="you@example.com" autocomplete="email">
          </div>
          <div class="form-group" style="margin-bottom:1.5rem">
            <label>Password</label>
            <input type="password" id="loginPassword" placeholder="••••••••" autocomplete="current-password">
          </div>
          <button class="btn btn-primary btn-full btn-lg" id="loginBtn" onclick="handleLogin()">
            Login
          </button>
          <p style="text-align:center; margin-top:1rem; font-size:0.88rem; color:var(--text-muted)">
            Don't have an account? 
            <a href="#" onclick="switchToRegister(); return false;" style="color:var(--teal)">Register</a>
          </p>
          <p style="text-align:center; margin-top:0.5rem; font-size:0.82rem; color:var(--text-muted)">
            Admin: admin@slbus.lk / Admin@123
          </p>
        </div>
        <div id="registerForm" style="display:none">
          <div class="form-group" style="margin-bottom:1rem">
            <label>Full Name</label>
            <input type="text" id="regName" placeholder="Your name">
          </div>
          <div class="form-group" style="margin-bottom:1rem">
            <label>Email Address</label>
            <input type="email" id="regEmail" placeholder="you@example.com">
          </div>
          <div class="form-group" style="margin-bottom:1.5rem">
            <label>Password (min 6 chars)</label>
            <input type="password" id="regPassword" placeholder="••••••••">
          </div>
          <button class="btn btn-primary btn-full btn-lg" onclick="handleRegister()">
            Create Account
          </button>
          <p style="text-align:center; margin-top:1rem; font-size:0.88rem; color:var(--text-muted)">
            Already have an account? 
            <a href="#" onclick="switchToLogin(); return false;" style="color:var(--teal)">Login</a>
          </p>
        </div>
      </div>
    </div>
  </div>`;

  // Toast container
  const toastContainer = `<div class="toast-container"></div>`;

  document.body.insertAdjacentHTML('afterbegin', navbar);
  document.body.insertAdjacentHTML('beforeend', authModal);
  document.body.insertAdjacentHTML('beforeend', toastContainer);
})();

// ─── Auth Modal Functions ──────────────────────────────────────
function switchToRegister() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'block';
  document.getElementById('authModalTitle').textContent = 'Create Account';
}

function switchToLogin() {
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('loginForm').style.display = 'block';
  document.getElementById('authModalTitle').textContent = 'Login to SLBus';
}

async function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) { Toast.error('Please fill all fields.'); return; }
  const btn = document.getElementById('loginBtn');
  btn.textContent = 'Logging in...';
  btn.disabled = true;
  try {
    const res = await AuthAPI.login({ email, password });
    Auth.setToken(res.token);
    Auth.setUser(res.user);
    Toast.success(`Welcome back, ${res.user.name}! 🎉`);
    Modal.closeAll();
    Nav.updateAuthUI();
    // Refresh page content if needed
    if (typeof onAuthChange === 'function') onAuthChange();
  } catch (err) {
    Toast.error(err.message || 'Login failed.');
  } finally {
    btn.textContent = 'Login';
    btn.disabled = false;
  }
}

async function handleRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  if (!name || !email || !password) { Toast.error('Please fill all fields.'); return; }
  try {
    const res = await AuthAPI.register({ name, email, password });
    Auth.setToken(res.token);
    Auth.setUser(res.user);
    Toast.success('Account created! Welcome 🎉');
    Modal.closeAll();
    Nav.updateAuthUI();
  } catch (err) {
    Toast.error(err.message || 'Registration failed.');
  }
}
