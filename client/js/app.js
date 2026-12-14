window.AppUI = (function () {
  'use strict';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDurationMs(ms) {
    const val = Number(ms || 0);
    if (val <= 0) return '—';
    const totalSec = val / 1000;
    if (totalSec < 60) {
      return `${totalSec.toFixed(2)}s`;
    }
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(1).padStart(4, '0');
    return `${mins}:${secs}`;
  }

  function showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = '180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3400);
  }

  function ensureNicknameModal() {
    if (document.getElementById('nicknameModal')) return;
    const modal = document.createElement('div');
    modal.id = 'nicknameModal';
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">Racer Profile</h3>
          <button type="button" class="modal-close" id="closeNicknameModal">&times;</button>
        </div>
        <form id="nicknameForm">
          <div class="form-group">
            <label class="form-label" for="nicknameInput">Nickname (max 20 characters)</label>
            <input type="text" id="nicknameInput" class="form-input" maxlength="20" required />
          </div>
          <p class="text-muted" style="font-size:0.82rem;margin-bottom:16px;">
            Guest ID is stored locally on this device. No registration required.
          </p>
          <div style="display:flex;gap:10px;justify-content:flex-end;">
            <button type="button" class="btn btn-secondary" id="cancelNicknameBtn">Cancel</button>
            <button type="submit" class="btn btn-primary">Save Nickname</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    const close = () => modal.classList.remove('open');
    document.getElementById('closeNicknameModal').addEventListener('click', close);
    document.getElementById('cancelNicknameBtn').addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    document.getElementById('nicknameForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('nicknameInput');
      try {
        const updated = await window.GuestManager.updateNickname(input.value);
        updateNavbarGuest(updated);
        showToast('Nickname updated!', 'success');
        close();
        window.dispatchEvent(new CustomEvent('tdr:guestupdated', { detail: { guest: updated } }));
      } catch (err) {
        showToast(err.message || 'Failed to update nickname', 'error');
      }
    });
  }

  function openNicknameModal() {
    ensureNicknameModal();
    const guest = window.GuestManager.getGuest();
    const input = document.getElementById('nicknameInput');
    if (input && guest) input.value = guest.nickname;
    document.getElementById('nicknameModal').classList.add('open');
    if (input) input.focus();
  }

  function updateNavbarGuest(guest) {
    const label = document.getElementById('navGuestName');
    if (label && guest) {
      label.textContent = guest.nickname;
    }
  }

  async function initCommon() {
    if (window.I18N) {
      window.I18N.apply();
      document.querySelectorAll('.lang-btn').forEach((btn) => {
        btn.addEventListener('click', () => window.I18N.setLang(btn.dataset.lang));
      });
    }

    const guest = await window.GuestManager.initGuest();
    updateNavbarGuest(guest);

    const guestPill = document.getElementById('navGuestPill');
    if (guestPill) {
      guestPill.addEventListener('click', openNicknameModal);
    }

    return guest;
  }

  return {
    escapeHtml,
    formatDurationMs,
    showToast,
    openNicknameModal,
    updateNavbarGuest,
    initCommon
  };
})();
