(function () {
  function getBase() {
    const path = window.location.pathname.toLowerCase();
    return path.includes('/pages/') ? '../' : '';
  }

  function isActive(file) {
    return window.location.pathname.toLowerCase().includes(file)
      ? 'active'
      : '';
  }

  function applySavedTheme() {
    const saved = localStorage.getItem('slbus_theme');

    if (saved === 'dark') {
      document.body.classList.add('dark-mode');
    }
  }

  function buildNavbar() {
    const existing = document.querySelector('.navbar');
    if (existing) existing.remove();

    const isLoggedIn =
      typeof Auth !== 'undefined' &&
      Auth.isLoggedIn();

    const user = isLoggedIn ? Auth.getUser() : null;
    const isAdmin = user?.role === 'admin';

    const nav = document.createElement('header');
    nav.className = 'navbar';

    nav.innerHTML = `
      <div class="nav-shell">

        <a href="${getBase()}index.html" class="nav-brand">
          <div class="brand-icon">🚌</div>

          <div class="brand-text">
            <div class="brand-main">SLBus</div>
            <div class="brand-sub">Smart Sri Lanka Travel</div>
          </div>
        </a>

        <nav id="mainNav">
          <ul class="nav-links">

            <li>
              <a href="${getBase()}index.html"
                 class="${isActive('index.html')}">
                Home
              </a>
            </li>

            <li>
              <a href="${getBase()}pages/timetable.html"
                 class="${isActive('timetable.html')}">
                Timetable
              </a>
            </li>

            <li>
              <a href="${getBase()}pages/routes.html"
                 class="${isActive('routes.html')}">
                Routes
              </a>
            </li>

            ${
              isLoggedIn && !isAdmin
                ? `
                <li>
                  <a href="${getBase()}pages/favorites.html"
                    class="${isActive('favorites.html')}">
                    Favorites
                  </a>
                </li>

                <li>
                  <a href="${getBase()}pages/my-bookings.html"
                    class="${isActive('my-bookings.html')}">
                    My Bookings
                  </a>
                </li>
              `
                : ''
            }

            ${
              isAdmin
                ? `
                <li>
                  <a href="${getBase()}pages/admin.html"
                     class="${isActive('admin.html')}">
                    Admin
                  </a>
                </li>
              `
                : ''
            }

          </ul>
        </nav>

        <div class="nav-actions">
          <button class="btn btn-outline" onclick="toggleTheme()">
            Theme
          </button>

          ${
            isLoggedIn
              ? `
              <button class="btn btn-primary" onclick="logoutUser()">
                Logout
              </button>
            `
              : `
                <button class="btn btn-primary" onclick="showAuthModal()">
                  Login
                </button>
              `
          }
        </div>

        <button class="mobile-nav-toggle" onclick="toggleMobileNav()">
          ☰
        </button>

      </div>
    `;

    document.body.prepend(nav);
  }

  window.toggleTheme = function () {
    document.body.classList.toggle('dark-mode');

    if (document.body.classList.contains('dark-mode')) {
      localStorage.setItem('slbus_theme', 'dark');
    } else {
      localStorage.setItem('slbus_theme', 'light');
    }
  };

  window.logoutUser = function () {
    if (typeof Auth !== 'undefined') {
      Auth.logout();
    }
  };

  window.showAuthModal = function () {
    if (
      typeof Modal !== 'undefined' &&
      document.getElementById('authModal')
    ) {
      Modal.open('authModal');
    } else {
      window.location.href = `${getBase()}register.html`;
    }
  };

  window.toggleMobileNav = function () {
    const nav = document.getElementById('mainNav');
    if (nav) {
      nav.classList.toggle('mobile-open');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    applySavedTheme();

    const path = window.location.pathname.toLowerCase();

    // no public navbar on admin dashboard
    if (path.includes('admin.html')) {
      return;
    }

    buildNavbar();
  });
})();