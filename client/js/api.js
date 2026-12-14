window.ApiClient = (function () {
  'use strict';

  const TOKEN_KEY = 'tdr_guest_token';

  function getStoredToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function setStoredToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
  }

  async function request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    const token = getStoredToken();
    if (token) {
      headers['x-guest-token'] = token;
    }

    const res = await fetch(path, {
      ...options,
      headers
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  return {
    getStoredToken,
    setStoredToken,
    get: (path) => request(path, { method: 'GET' }),
    post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body || {}) }),
    patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body || {}) })
  };
})();
