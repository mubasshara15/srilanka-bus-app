document.addEventListener('DOMContentLoaded', () => {
  initCounters();
  initLeafletMap();
});

/* ===============================
   SEARCH
================================= */
window.searchByRoute = function () {
  const from = document.getElementById('fromInput')?.value.trim();
  const to = document.getElementById('toInput')?.value.trim();

  if (!from || !to) {
    if (typeof Toast !== 'undefined') {
      Toast.warning('Enter both locations');
    } else {
      alert('Enter both locations');
    }
    return;
  }

  window.location.href =
    `pages/timetable.html?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
};

window.searchByBus = function () {
  const bus = document.getElementById('busNumInput')?.value.trim();

  if (!bus) {
    if (typeof Toast !== 'undefined') {
      Toast.warning('Enter bus number');
    } else {
      alert('Enter bus number');
    }
    return;
  }

  window.location.href =
    `pages/timetable.html?bus=${encodeURIComponent(bus)}`;
};

window.switchSearchTab = function (tab, btn) {
  document.querySelectorAll('.search-tab').forEach(el => {
    el.classList.remove('active');
  });

  btn.classList.add('active');

  const routeSearch = document.getElementById('routeSearch');
  const busSearch = document.getElementById('busSearch');

  if (routeSearch && busSearch) {
    routeSearch.style.display = tab === 'route' ? 'block' : 'none';
    busSearch.style.display = tab === 'bus' ? 'block' : 'none';
  }
};

/* ===============================
   COUNTERS
================================= */
function initCounters() {
  const counters = document.querySelectorAll('.stat-value');

  counters.forEach(counter => {
    const target = parseInt(counter.dataset.count || 0, 10);
    let current = 0;

    const increment = Math.max(1, Math.ceil(target / 80));

    const timer = setInterval(() => {
      current += increment;

      if (current >= target) {
        current = target;
        clearInterval(timer);
      }

      if (target >= 1000) {
        counter.textContent = `${Math.floor(current / 1000)}K+`;
      } else if (target === 99) {
        counter.textContent = `${current}%`;
      } else {
        counter.textContent = `${current}+`;
      }
    }, 20);
  });
}

/* ===============================
   LEAFLET MAP
================================= */
let slbusMap = null;
let routeLine = null;

const cityCoords = {
  colombo: [6.9271, 79.8612],
  kandy: [7.2906, 80.6337],
  galle: [6.0535, 80.2210],
  jaffna: [9.6615, 80.0255],
  negombo: [7.2084, 79.8358],
  matara: [5.9549, 80.5550],
  hambantota: [6.1241, 81.1185],
  nuwaraeliya: [6.9497, 80.7891]
};

function initLeafletMap() {
  const mapEl = document.getElementById('slbusMap');

  if (!mapEl || typeof L === 'undefined') return;

  slbusMap = L.map('slbusMap').setView([7.8731, 80.7718], 8);

  L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      attribution: '&copy; OpenStreetMap contributors'
    }
  ).addTo(slbusMap);

  Object.entries(cityCoords).forEach(([city, coords]) => {
    L.marker(coords)
      .addTo(slbusMap)
      .bindPopup(city.toUpperCase());
  });
}

/* ===============================
   ROUTE MAP DISPLAY
================================= */
window.showRouteMap = function (from, to) {
  if (!slbusMap) return;

  const start = cityCoords[from];
  const end = cityCoords[to];

  if (!start || !end) return;

  if (routeLine) {
    slbusMap.removeLayer(routeLine);
  }

  routeLine = L.polyline(
    [start, end],
    {
      weight: 6,
      opacity: 0.8
    }
  ).addTo(slbusMap);

  slbusMap.fitBounds(routeLine.getBounds(), {
    padding: [50, 50]
  });

  L.popup()
    .setLatLng(end)
    .setContent(`${from.toUpperCase()} → ${to.toUpperCase()}`)
    .openOn(slbusMap);
};

/* ===============================
   PASSWORD TOGGLE
================================= */
window.togglePassword = function (inputId, btn) {
  const input = document.getElementById(inputId);

  if (!input) return;

  if (input.type === 'password') {
    input.type = 'text';
    btn.innerHTML = '🙈';
  } else {
    input.type = 'password';
    btn.innerHTML = '👁️';
  }
};

window.switchAuthTab = function (tab) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginTab = document.getElementById('loginTab');
  const registerTab = document.getElementById('registerTab');

  if (!loginForm || !registerForm) return;

  if (tab === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';

    loginTab.classList.add('active');
    registerTab.classList.remove('active');
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';

    registerTab.classList.add('active');
    loginTab.classList.remove('active');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;

      try {
        const res = await Auth.login({
          email,
          password
        });

        if (res.user?.role === 'admin') {
          window.location.href = '/pages/admin.html';
        } else {
          window.location.reload();
        }

      } catch (err) {
        alert(err.message || 'Login failed');
      }
    });
  }

  setTimeout(() => {
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');

    if (loginEmail) loginEmail.value = '';
    if (loginPassword) loginPassword.value = '';
  }, 100);
});

const registerForm = document.getElementById('registerForm');

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    try {
      await Auth.register({
        name,
        email,
        password
      });

      window.location.reload();

    } catch (err) {
      alert(err.message || 'Registration failed');
    }

    setTimeout(() => {
      const loginEmail = document.getElementById('loginEmail');
      const loginPassword = document.getElementById('loginPassword');
      const registerName = document.getElementById('registerName');
      const registerEmail = document.getElementById('registerEmail');
      const registerPassword = document.getElementById('registerPassword');

      if (loginEmail) loginEmail.value = '';
      if (loginPassword) loginPassword.value = '';

      if (registerName) registerName.value = '';
      if (registerEmail) registerEmail.value = '';
      if (registerPassword) registerPassword.value = '';
    }, 100);
  });
}

window.showForgotPassword = function () {
  Modal.open('forgotPasswordModal');
};

document.addEventListener('DOMContentLoaded', () => {
  const forgotForm = document.getElementById('forgotPasswordForm');

  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('forgotEmail').value;

      try {
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email })
        });

        const result = await response.json();

        if (result.success) {
          //alert('Reset link generated. Opening reset page...');

          Modal.close('forgotPasswordModal');

          window.location.href = result.resetLink;
        } else {
          alert(result.message);
        }

      } catch (err) {
        alert('Failed to send reset link');
      }
    });
  }
});