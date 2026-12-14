const { Server } = require('socket.io');
const { findGuestByToken } = require('../models/guestModel');
const { registerRoomHandlers } = require('./room-handler');
const { registerRaceHandlers } = require('./race-handler');
const { handleSocketDisconnect } = require('./roomManager');

function initSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || '*',
      methods: ['GET', 'POST']
    },
    pingInterval: 10000,
    pingTimeout: 15000
  });

  // Authenticate every Socket.IO connection via guest token
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.guestToken || socket.handshake.headers['x-guest-token'];
      if (!token || typeof token !== 'string' || !/^[a-f0-9]{64}$/i.test(token.trim())) {
        return next(new Error('Unauthorized: Valid guestToken required'));
      }
      const guest = await findGuestByToken(token.trim());
      if (!guest) {
        return next(new Error('Unauthorized: Guest profile not found'));
      }
      socket.guest = guest;
      return next();
    } catch (err) {
      return next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    registerRoomHandlers(io, socket);
    registerRaceHandlers(io, socket);

    socket.on('disconnect', () => {
      handleSocketDisconnect(io, socket).catch((err) => {
        console.error('[Socket Disconnect Handler Error]', err);
      });
    });
  });

  return io;
}

module.exports = {
  initSocketServer
};
