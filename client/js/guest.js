window.GuestManager = (function () {
  'use strict';

  const GUEST_CACHE_KEY = 'tdr_guest_profile';
  let currentGuest = null;

  function generateLocalCryptoToken() {
    if (window.crypto && window.crypto.getRandomValues) {
      const bytes = new Uint8Array(32);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return '';
  }

  async function initGuest() {
    try {
      let token = window.ApiClient.getStoredToken();
      if (!token) {
        token = generateLocalCryptoToken();
      }
      const res = await window.ApiClient.post('/api/guest/init', { guestToken: token });
      if (res.guestToken) {
        window.ApiClient.setStoredToken(res.guestToken);
      }
      if (res.guest) {
        currentGuest = res.guest;
        localStorage.setItem(GUEST_CACHE_KEY, JSON.stringify(res.guest));
      }
      return currentGuest;
    } catch (err) {
      console.warn('[Guest Init Fallback]', err.message);
      try {
        currentGuest = JSON.parse(localStorage.getItem(GUEST_CACHE_KEY));
      } catch {}
      return currentGuest;
    }
  }

  function getGuest() {
    if (currentGuest) return currentGuest;
    try {
      currentGuest = JSON.parse(localStorage.getItem(GUEST_CACHE_KEY));
    } catch {}
    return currentGuest;
  }

  async function updateNickname(nickname) {
    const res = await window.ApiClient.patch('/api/guest/nickname', { nickname });
    currentGuest = res.guest;
    localStorage.setItem(GUEST_CACHE_KEY, JSON.stringify(res.guest));
    return currentGuest;
  }

  async function updateCar(carId, color) {
    const res = await window.ApiClient.patch('/api/guest/car', { carId, color });
    currentGuest = res.guest;
    localStorage.setItem(GUEST_CACHE_KEY, JSON.stringify(res.guest));
    return currentGuest;
  }

  async function exportRecoveryCode() {
    const res = await window.ApiClient.get('/api/guest/export');
    return res.recoveryCode;
  }

  async function restoreRecoveryCode(recoveryCode) {
    const res = await window.ApiClient.post('/api/guest/restore', { recoveryCode });
    window.ApiClient.setStoredToken(res.guestToken);
    currentGuest = res.guest;
    localStorage.setItem(GUEST_CACHE_KEY, JSON.stringify(res.guest));
    return currentGuest;
  }

  return {
    initGuest,
    getGuest,
    updateNickname,
    updateCar,
    exportRecoveryCode,
    restoreRecoveryCode
  };
})();
