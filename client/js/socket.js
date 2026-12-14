window.SocketClient = (function () {
  'use strict';

  let socket = null;

  function connect() {
    if (socket && socket.connected) return socket;
    const token = window.ApiClient.getStoredToken();
    if (!token) {
      throw new Error('Guest session must be initialized before connecting socket');
    }
    if (typeof io !== 'function') {
      throw new Error('Socket.IO client library not loaded');
    }

    socket = io({
      auth: { guestToken: token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });

    return socket;
  }

  function getSocket() {
    return socket || connect();
  }

  return {
    connect,
    getSocket
  };
})();
