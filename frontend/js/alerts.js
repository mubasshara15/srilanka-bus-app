(function () {
  function ensureToastContainer() {
    let container = document.getElementById('toastContainer');

    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';

      container.style.position = 'fixed';
      container.style.top = '24px';
      container.style.right = '24px';
      container.style.zIndex = '99999';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '14px';
      container.style.maxWidth = '420px';
      container.style.width = 'calc(100% - 32px)';

      document.body.appendChild(container);
    }

    return container;
  }

  function createToast(message, type = 'info', duration = 3500) {
    const container = ensureToastContainer();

    const toast = document.createElement('div');

    const config = {
      success: {
        icon: '✅',
        gradient: 'linear-gradient(135deg,#16a34a,#22c55e)'
      },
      error: {
        icon: '❌',
        gradient: 'linear-gradient(135deg,#dc2626,#ef4444)'
      },
      warning: {
        icon: '⚠️',
        gradient: 'linear-gradient(135deg,#d97706,#f59e0b)'
      },
      info: {
        icon: 'ℹ️',
        gradient: 'linear-gradient(135deg,#2563eb,#06b6d4)'
      }
    };

    const selected = config[type] || config.info;

    toast.style.background = 'var(--surface, #ffffff)';
    toast.style.border = '1px solid rgba(255,255,255,0.08)';
    toast.style.borderRadius = '18px';
    toast.style.boxShadow = '0 20px 50px rgba(0,0,0,0.15)';
    toast.style.padding = '16px';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '14px';
    toast.style.transform = 'translateX(120%)';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.35s ease';

    toast.innerHTML = `
      <div style="
        width:48px;
        height:48px;
        border-radius:14px;
        background:${selected.gradient};
        display:flex;
        align-items:center;
        justify-content:center;
        color:white;
        font-size:1.15rem;
        flex-shrink:0;
      ">
        ${selected.icon}
      </div>

      <div style="flex:1;">
        <div style="
          font-weight:700;
          font-size:0.96rem;
          color:var(--text, #0f172a);
        ">
          ${type.charAt(0).toUpperCase() + type.slice(1)}
        </div>

        <div style="
          margin-top:4px;
          font-size:0.9rem;
          color:var(--text-muted, #64748b);
          line-height:1.45;
        ">
          ${message}
        </div>
      </div>

      <button style="
        border:none;
        background:transparent;
        cursor:pointer;
        font-size:1.2rem;
        color:var(--text-muted,#64748b);
      ">
        ×
      </button>
    `;

    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(0)';
      toast.style.opacity = '1';
    });

    const closeBtn = toast.querySelector('button');

    const removeToast = () => {
      toast.style.transform = 'translateX(120%)';
      toast.style.opacity = '0';

      setTimeout(() => {
        toast.remove();
      }, 300);
    };

    closeBtn.addEventListener('click', removeToast);

    if (duration > 0) {
      setTimeout(removeToast, duration);
    }
  }

  window.Toast = {
    success(message, duration) {
      createToast(message, 'success', duration);
    },

    error(message, duration) {
      createToast(message, 'error', duration);
    },

    warning(message, duration) {
      createToast(message, 'warning', duration);
    },

    info(message, duration) {
      createToast(message, 'info', duration);
    }
  };

  window.Modal = {
    open(id) {
      const modal = document.getElementById(id);
      if (!modal) return;

      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    },

    close(id) {
      const modal = document.getElementById(id);
      if (!modal) return;

      modal.style.display = 'none';
      document.body.style.overflow = '';
    }
  };

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      e.target.style.display = 'none';
      document.body.style.overflow = '';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.style.display = 'none';
      });

      document.body.style.overflow = '';
    }
  });
})();