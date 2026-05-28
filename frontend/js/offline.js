(function () {
  let banner = null;

  function createBanner() {
    if (banner) return banner;

    banner = document.createElement('div');
    banner.id = 'offlineBanner';

    banner.style.position = 'fixed';
    banner.style.left = '50%';
    banner.style.top = '20px';
    banner.style.transform = 'translate(-50%, -120%)';
    banner.style.zIndex = '999999';
    banner.style.width = 'min(92%, 520px)';
    banner.style.borderRadius = '20px';
    banner.style.padding = '16px 20px';
    banner.style.display = 'flex';
    banner.style.alignItems = 'center';
    banner.style.justifyContent = 'space-between';
    banner.style.gap = '14px';
    banner.style.boxShadow = '0 20px 50px rgba(0,0,0,0.18)';
    banner.style.transition = 'all 0.35s ease';
    banner.style.backdropFilter = 'blur(14px)';

    document.body.appendChild(banner);

    return banner;
  }

  function showBanner(type, title, message) {
    const el = createBanner();

    const config = {
      offline: {
        icon: '📡',
        gradient: 'linear-gradient(135deg,#dc2626,#ef4444)'
      },
      online: {
        icon: '✅',
        gradient: 'linear-gradient(135deg,#16a34a,#22c55e)'
      }
    };

    const selected = config[type];

    el.style.background = 'rgba(255,255,255,0.96)';
    el.style.border = '1px solid rgba(255,255,255,0.18)';

    if (document.body.classList.contains('dark-mode')) {
      el.style.background = 'rgba(17,24,39,0.96)';
      el.style.border = '1px solid rgba(255,255,255,0.08)';
    }

    el.innerHTML = `
      <div style="
        display:flex;
        align-items:center;
        gap:14px;
        flex:1;
      ">
        <div style="
          width:52px;
          height:52px;
          border-radius:16px;
          background:${selected.gradient};
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:1.2rem;
          color:white;
          flex-shrink:0;
        ">
          ${selected.icon}
        </div>

        <div>
          <div style="
            font-weight:800;
            font-size:0.96rem;
            color:var(--text,#0f172a);
          ">
            ${title}
          </div>

          <div style="
            margin-top:4px;
            color:var(--text-muted,#64748b);
            font-size:0.88rem;
            line-height:1.45;
          ">
            ${message}
          </div>
        </div>
      </div>

      <button id="offlineCloseBtn" style="
        border:none;
        background:transparent;
        cursor:pointer;
        font-size:1.2rem;
        color:var(--text-muted,#64748b);
      ">
        ×
      </button>
    `;

    requestAnimationFrame(() => {
      el.style.transform = 'translate(-50%, 0)';
    });

    document
      .getElementById('offlineCloseBtn')
      ?.addEventListener('click', hideBanner);
  }

  function hideBanner() {
    if (!banner) return;

    banner.style.transform = 'translate(-50%, -120%)';
  }

  function handleOffline() {
    showBanner(
      'offline',
      'No Internet Connection',
      'You are currently offline. Some features may not work properly.'
    );
  }

  function handleOnline() {
    showBanner(
      'online',
      'Connection Restored',
      'Internet connection is back. Everything should work normally.'
    );

    setTimeout(hideBanner, 3000);
  }

  window.addEventListener('offline', handleOffline);
  window.addEventListener('online', handleOnline);

  document.addEventListener('DOMContentLoaded', () => {
    if (!navigator.onLine) {
      handleOffline();
    }
  });
})();