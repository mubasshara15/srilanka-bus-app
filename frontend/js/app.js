// js/app.js - Shared utilities, UI helpers, theme toggle

// ─── Toast Notifications ──────────────────────────────────────
const Toast = {
  container: null,
  init() {
    this.container = document.querySelector('.toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show(message, type = 'info', duration = 3500) {
    if (!this.container) this.init();
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    this.container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = '0.3s';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
  success: (msg) => Toast.show(msg, 'success'),
  error: (msg) => Toast.show(msg, 'error'),
  info: (msg) => Toast.show(msg, 'info'),
};

// ─── Base path helper for mixed server roots ───────────────────
const Root = {
  basePath: (() => {
    const p = window.location.pathname || '';
    if (p.startsWith('/frontend')) return '/frontend';
    if (p.startsWith('/pages') || p.startsWith('/index.html') || p === '/') return '';
    return '';
  })(),
  resolve(relativePath) {
    return `${this.basePath}/${relativePath}`.replace(/\/+/g, '/');
  }
};

// ─── Theme Toggle ─────────────────────────────────────────────
const Theme = {
  init() {
    const saved = localStorage.getItem('sl_bus_theme') || 'light';
    this.apply(saved);
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => this.toggle());
    });
  },
  apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    });
    localStorage.setItem('sl_bus_theme', theme);
  },
  toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    this.apply(current === 'dark' ? 'light' : 'dark');
  }
};

// ─── Navigation State ─────────────────────────────────────────
const Nav = {
  init() {
    // Hamburger menu
    const hamburger = document.querySelector('.nav-hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('open');
        hamburger.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
      });
    }

    // Active link
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
      const href = link.getAttribute('href')?.split('/').pop();
      if (href === path) link.classList.add('active');
    });

    // Auth-based UI
    this.updateAuthUI();
  },
  updateAuthUI() {
    const isLoggedIn = Auth.isLoggedIn();
    const user = Auth.getUser();

    document.querySelectorAll('[data-auth="guest"]').forEach(el => {
      el.style.display = isLoggedIn ? 'none' : '';
    });
    document.querySelectorAll('[data-auth="user"]').forEach(el => {
      el.style.display = isLoggedIn ? '' : 'none';
    });
    document.querySelectorAll('[data-auth="admin"]').forEach(el => {
      el.style.display = (isLoggedIn && user?.role === 'admin') ? '' : 'none';
    });
    document.querySelectorAll('.user-name').forEach(el => {
      if (user) el.textContent = user.name;
    });
  }
};

// ─── Autocomplete ─────────────────────────────────────────────
const Autocomplete = {
  attach(input, fetchFn, onSelect) {
    let list = null;
    let debounceTimer;

    const createList = () => {
      list = document.createElement('div');
      list.className = 'autocomplete-list';
      input.parentElement.style.position = 'relative';
      input.parentElement.appendChild(list);
    };

    const destroyList = () => {
      if (list) { list.remove(); list = null; }
    };

    input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        const q = input.value.trim();
        if (q.length < 1) { destroyList(); return; }
        try {
          const results = await fetchFn(q);
          destroyList();
          if (!results.length) return;
          createList();
          results.forEach(item => {
            const div = document.createElement('div');
            div.className = 'autocomplete-item';
            div.textContent = item;
            div.addEventListener('mousedown', (e) => {
              e.preventDefault();
              input.value = item;
              destroyList();
              if (onSelect) onSelect(item);
            });
            list.appendChild(div);
          });
        } catch (e) { destroyList(); }
      }, 250);
    });

    input.addEventListener('blur', () => setTimeout(destroyList, 150));
  }
};

// ─── Format Helpers ───────────────────────────────────────────
const Format = {
  time(t) {
    if (!t) return '—';
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  },
  duration(mins) {
    if (!mins) return '—';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  },
  busType(type) {
    const labels = {
      'normal': '🚌 Normal',
      'semi-luxury': '🚍 Semi-Luxury',
      'luxury': '🚎 Luxury',
      'expressway': '🚀 Expressway',
    };
    return labels[type] || type;
  },
  busTypeBadgeClass(type) {
    const classes = {
      'normal': 'badge-teal',
      'semi-luxury': 'badge-saffron',
      'luxury': 'badge-warning',
      'expressway': 'badge-danger',
    };
    return classes[type] || 'badge-teal';
  },
  peakBadge(peak) {
    if (!peak) return '';
    return peak.isPeak
      ? `<span class="badge badge-peak">🔥 ${peak.label}</span>`
      : `<span class="badge badge-offpeak">✅ Off-Peak</span>`;
  },
  acBadge: (ac) => ac ? '<span class="badge badge-success">❄️ AC</span>' : '',
  daysShort(days) {
    if (!days) return 'Daily';
    const allDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const d = days.split(',');
    if (d.length === 7) return 'Daily';
    if (d.length === 5 && !d.includes('Sat') && !d.includes('Sun')) return 'Weekdays';
    return d.join(', ');
  },
};

// ─── Loading State ────────────────────────────────────────────
const Loading = {
  show(container, message = 'Loading...') {
    if (typeof container === 'string') container = document.querySelector(container);
    if (!container) return;
    container.innerHTML = `
      <div class="loading-overlay">
        <div class="spinner"></div>
        <span>${message}</span>
      </div>`;
  },
  hide(container) {
    if (typeof container === 'string') container = document.querySelector(container);
    if (!container) return;
    const overlay = container.querySelector('.loading-overlay');
    if (overlay) overlay.remove();
  }
};

// ─── Modal Helper ─────────────────────────────────────────────
const Modal = {
  open(id) {
    document.getElementById(id)?.classList.add('open');
    document.body.style.overflow = 'hidden';
  },
  close(id) {
    document.getElementById(id)?.classList.remove('open');
    document.body.style.overflow = '';
  },
  closeAll() {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    document.body.style.overflow = '';
  }
};

// ─── Init on DOM ready ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
  Nav.init();
  Toast.init();

  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) Modal.closeAll();
    });
  });

  // Close modal buttons
  document.querySelectorAll('.modal-close, [data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => Modal.closeAll());
  });

  // Logout buttons
  document.querySelectorAll('[data-action="logout"]').forEach(btn => {
    btn.addEventListener('click', () => Auth.logout());
  });
});
