const {
  createRoom,
  getRoomWithPlayersByCode,
  addPlayerToRoom,
  removePlayerFromRoom,
  updatePlayerReady,
  updatePlayerConnection,
  updatePlayerCar,
  updateRoomSettings,
  transferHost,
  resetRoomForRematch
} = require('../models/roomModel');
const { getCarById } = require('../models/carModel');
const { validateRoomSettings, validateColor } = require('../utils/validation');
const {
  guestActiveRoom,
  cancelDisconnectTimer,
  getActiveRace,
  clearActiveRace
} = require('./roomManager');

function registerRoomHandlers(io, socket) {
  const guest = socket.guest;

  // Create room via Socket.IO
  socket.on('create_room', async (payload, callback) => {
    try {
      const validation = validateRoomSettings(payload || {});
      if (!validation.valid) {
        const msg = validation.errors[0];
        socket.emit('error_message', { message: msg });
        if (typeof callback === 'function') callback({ ok: false, error: msg });
        return;
      }

      const roomId = await createRoom({
        hostGuest: guest,
        settings: validation.settings
      });

      const { query } = require('../config/db');
      const rows = await query(`SELECT room_code FROM rooms WHERE room_id = ?`, [roomId]);
      const roomCode = rows[0].room_code;
      const room = await getRoomWithPlayersByCode(roomCode);

      socket.join(roomCode);
      guestActiveRoom.set(guest.guest_id, { roomCode, socketId: socket.id });

      socket.emit('room_created', {
        roomCode,
        invitePath: `/join/${roomCode}`,
        room
      });
      if (typeof callback === 'function') callback({ ok: true, roomCode, room });
    } catch (err) {
      console.error('[Socket create_room]', err);
      socket.emit('error_message', { message: 'Failed to create room' });
      if (typeof callback === 'function') callback({ ok: false, error: 'Failed to create room' });
    }
  });

  // Join or reconnect to an existing room
  socket.on('join_room', async (payload, callback) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)) {
        const msg = 'Invalid room code';
        socket.emit('error_message', { message: msg });
        if (typeof callback === 'function') callback({ ok: false, error: msg });
        return;
      }

      const room = await getRoomWithPlayersByCode(code);
      if (!room) {
        const msg = 'Room not found';
        socket.emit('error_message', { message: msg });
        if (typeof callback === 'function') callback({ ok: false, error: msg });
        return;
      }

      const wasDisconnected = cancelDisconnectTimer(code, guest.guest_id);
      const alreadyMember = room.players.some((p) => p.guest_id === guest.guest_id);

      try {
        await addPlayerToRoom(room.room_id, guest);
      } catch (joinErr) {
        const errorMap = {
          ROOM_NOT_FOUND: 'Room not found',
          ROOM_EXPIRED: 'This room has expired or closed',
          RACE_IN_PROGRESS: 'Race is already in progress in this room',
          ROOM_FULL: 'This room is full'
        };
        const msg = errorMap[joinErr.message] || 'Unable to join room';
        socket.emit('error_message', { message: msg });
        if (typeof callback === 'function') callback({ ok: false, error: msg });
        return;
      }

      await updatePlayerConnection(room.room_id, guest.guest_id, true);
      socket.join(code);
      guestActiveRoom.set(guest.guest_id, { roomCode: code, socketId: socket.id });

      const updatedRoom = await getRoomWithPlayersByCode(code);
      const activeRace = getActiveRace(code);

      if (wasDisconnected || alreadyMember) {
        io.to(code).emit('player_reconnected', {
          guestId: guest.guest_id,
          nickname: guest.nickname,
          room: updatedRoom
        });
      } else {
        io.to(code).emit('player_joined', {
          guestId: guest.guest_id,
          nickname: guest.nickname,
          room: updatedRoom
        });
      }

      io.to(code).emit('room_updated', { room: updatedRoom });

      // If race is actively running and player reconnected, send current race snapshot
      let activeRaceSnapshot = null;
      if (activeRace && activeRace.racers.has(guest.guest_id)) {
        const racer = activeRace.racers.get(guest.guest_id);
        racer.disconnected = false;
        activeRaceSnapshot = {
          raceId: activeRace.raceId,
          status: activeRace.status,
          startTime: activeRace.startTime,
          text: activeRace.text,
          graphemes: activeRace.graphemes,
          language: activeRace.language,
          yourIndex: racer.currentIndex,
          racers: Array.from(activeRace.racers.values())
        };
      }

      if (typeof callback === 'function') {
        callback({ ok: true, room: updatedRoom, activeRace: activeRaceSnapshot });
      }
    } catch (err) {
      console.error('[Socket join_room]', err);
      socket.emit('error_message', { message: 'Failed to join room' });
      if (typeof callback === 'function') callback({ ok: false, error: 'Failed to join room' });
    }
  });

  // Explicit Leave Room
  socket.on('leave_room', async (payload, callback) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const room = await getRoomWithPlayersByCode(code);
      if (!room) {
        if (typeof callback === 'function') callback({ ok: true });
        return;
      }

      cancelDisconnectTimer(code, guest.guest_id);
      socket.leave(code);
      guestActiveRoom.delete(guest.guest_id);

      const result = await removePlayerFromRoom(room.room_id, guest.guest_id);
      if (result.closed) {
        clearActiveRace(code);
      } else {
        const updatedRoom = await getRoomWithPlayersByCode(code);
        io.to(code).emit('player_left', {
          guestId: guest.guest_id,
          nickname: guest.nickname,
          reason: 'left',
          newHostGuestId: result.newHostGuestId,
          room: updatedRoom
        });
        io.to(code).emit('room_updated', { room: updatedRoom });
      }

      if (typeof callback === 'function') callback({ ok: true });
    } catch (err) {
      console.error('[Socket leave_room]', err);
      if (typeof callback === 'function') callback({ ok: false, error: 'Failed to leave room' });
    }
  });

  // Toggle Ready State
  socket.on('player_ready', async (payload, callback) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const room = await getRoomWithPlayersByCode(code);
      if (!room || room.room_status !== 'WAITING') return;

      const member = room.players.find((p) => p.guest_id === guest.guest_id);
      if (!member) return;

      const nextReady = typeof payload?.isReady === 'boolean' ? payload.isReady : !member.is_ready;
      await updatePlayerReady(room.room_id, guest.guest_id, nextReady);

      const updatedRoom = await getRoomWithPlayersByCode(code);
      io.to(code).emit('room_updated', { room: updatedRoom });
      if (typeof callback === 'function') callback({ ok: true, room: updatedRoom });
    } catch (err) {
      console.error('[Socket player_ready]', err);
    }
  });

  // Update Player Car or Color in Lobby
  socket.on('update_player_car', async (payload, callback) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const room = await getRoomWithPlayersByCode(code);
      if (!room || room.room_status !== 'WAITING') return;

      const carId = Number(payload?.carId);
      const car = await getCarById(carId);
      if (!car) return;

      const color = validateColor(payload?.carColor) || car.default_color;
      await updatePlayerCar(room.room_id, guest.guest_id, car.car_id, color);

      const updatedRoom = await getRoomWithPlayersByCode(code);
      io.to(code).emit('room_updated', { room: updatedRoom });
      if (typeof callback === 'function') callback({ ok: true, room: updatedRoom });
    } catch (err) {
      console.error('[Socket update_player_car]', err);
    }
  });

  // Host: Update Room Settings
  socket.on('update_room_settings', async (payload, callback) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const room = await getRoomWithPlayersByCode(code);
      if (!room || room.room_status !== 'WAITING') return;

      if (room.host_guest_id !== guest.guest_id) {
        socket.emit('error_message', { message: 'Only the room host can change settings' });
        return;
      }

      const validation = validateRoomSettings(payload?.settings || {});
      if (!validation.valid) {
        socket.emit('error_message', { message: validation.errors[0] });
        return;
      }

      if (validation.settings.maxPlayers < room.players.length) {
        socket.emit('error_message', { message: 'Max players cannot be lower than current player count' });
        return;
      }

      await updateRoomSettings(room.room_id, validation.settings);
      const updatedRoom = await getRoomWithPlayersByCode(code);
      io.to(code).emit('room_updated', { room: updatedRoom });
      if (typeof callback === 'function') callback({ ok: true, room: updatedRoom });
    } catch (err) {
      console.error('[Socket update_room_settings]', err);
    }
  });

  // Host: Kick Player
  socket.on('kick_player', async (payload) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const targetGuestId = Number(payload?.targetGuestId);
      const room = await getRoomWithPlayersByCode(code);
      if (!room || room.room_status !== 'WAITING') return;
      if (room.host_guest_id !== guest.guest_id) return;
      if (targetGuestId === guest.guest_id) return;

      await removePlayerFromRoom(room.room_id, targetGuestId);
      const targetTracked = guestActiveRoom.get(targetGuestId);
      if (targetTracked && targetTracked.roomCode === code) {
        guestActiveRoom.delete(targetGuestId);
        const targetSocket = io.sockets.sockets.get(targetTracked.socketId);
        if (targetSocket) {
          targetSocket.leave(code);
          targetSocket.emit('error_message', { message: 'You were removed from the room by the host' });
          targetSocket.emit('kicked_from_room', { roomCode: code });
        }
      }

      const updatedRoom = await getRoomWithPlayersByCode(code);
      io.to(code).emit('player_left', {
        guestId: targetGuestId,
        reason: 'kicked',
        room: updatedRoom
      });
      io.to(code).emit('room_updated', { room: updatedRoom });
    } catch (err) {
      console.error('[Socket kick_player]', err);
    }
  });

  // Host: Transfer Host Privileges
  socket.on('transfer_host', async (payload) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const targetGuestId = Number(payload?.targetGuestId);
      const room = await getRoomWithPlayersByCode(code);
      if (!room || room.room_status !== 'WAITING') return;
      if (room.host_guest_id !== guest.guest_id) return;
      if (!room.players.some((p) => p.guest_id === targetGuestId)) return;

      await transferHost(room.room_id, targetGuestId);
      const updatedRoom = await getRoomWithPlayersByCode(code);
      io.to(code).emit('room_updated', { room: updatedRoom });
    } catch (err) {
      console.error('[Socket transfer_host]', err);
    }
  });

  // Rematch Request / Return Room to Lobby
  socket.on('request_rematch', async (payload, callback) => {
    try {
      const code = String(payload?.roomCode || '').trim().toUpperCase();
      const room = await getRoomWithPlayersByCode(code);
      if (!room) return;

      // Host can reset immediately; non-host broadcasts rematch interest
      if (room.host_guest_id === guest.guest_id) {
        clearActiveRace(code);
        await resetRoomForRematch(room.room_id);
        const updatedRoom = await getRoomWithPlayersByCode(code);
        io.to(code).emit('room_updated', { room: updatedRoom, rematchReady: true });
        if (typeof callback === 'function') callback({ ok: true, reset: true, room: updatedRoom });
      } else {
        io.to(code).emit('rematch_requested', {
          guestId: guest.guest_id,
          nickname: guest.nickname
        });
        if (typeof callback === 'function') callback({ ok: true, reset: false });
      }
    } catch (err) {
      console.error('[Socket request_rematch]', err);
    }
  });
}

module.exports = {
  registerRoomHandlers
};
