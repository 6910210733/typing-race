const {
  getRoomWithPlayersByCode,
  updatePlayerConnection,
  removePlayerFromRoom
} = require('../models/roomModel');

// In-memory runtime state for active multiplayer races & disconnect grace timers
// Map<roomCode, ActiveRaceState>
const activeRaces = new Map();

// Map<`${roomCode}:${guestId}`, Timeout>
const disconnectTimers = new Map();

// Map<guestId, { roomCode, socketId }>
const guestActiveRoom = new Map();

const DISCONNECT_GRACE_MS = 30000; // 30 seconds to reconnect

function getActiveRace(roomCode) {
  return activeRaces.get(roomCode.toUpperCase()) || null;
}

function setActiveRace(roomCode, raceState) {
  activeRaces.set(roomCode.toUpperCase(), raceState);
}

function clearActiveRace(roomCode) {
  const code = roomCode.toUpperCase();
  const race = activeRaces.get(code);
  if (race) {
    if (race.tickInterval) clearInterval(race.tickInterval);
    if (race.timeoutTimer) clearTimeout(race.timeoutTimer);
    activeRaces.delete(code);
  }
}

function cancelDisconnectTimer(roomCode, guestId) {
  const key = `${roomCode.toUpperCase()}:${guestId}`;
  const existing = disconnectTimers.get(key);
  if (existing) {
    clearTimeout(existing);
    disconnectTimers.delete(key);
    return true;
  }
  return false;
}

function scheduleDisconnectCleanup(io, roomCode, guestId) {
  const code = roomCode.toUpperCase();
  const key = `${code}:${guestId}`;
  cancelDisconnectTimer(code, guestId);

  const timer = setTimeout(async () => {
    disconnectTimers.delete(key);
    try {
      const room = await getRoomWithPlayersByCode(code);
      if (!room) return;

      const player = room.players.find((p) => p.guest_id === guestId);
      if (!player || player.is_connected) return;

      const result = await removePlayerFromRoom(room.room_id, guestId);
      guestActiveRoom.delete(guestId);

      // If an active race is running, mark disconnected player as DNF if not finished
      const race = getActiveRace(code);
      if (race && race.racers.has(guestId)) {
        const racer = race.racers.get(guestId);
        racer.disconnected = true;
      }

      if (result.closed) {
        clearActiveRace(code);
        return;
      }

      const updatedRoom = await getRoomWithPlayersByCode(code);
      if (updatedRoom) {
        io.to(code).emit('player_left', {
          guestId,
          reason: 'disconnect_timeout',
          newHostGuestId: result.newHostGuestId,
          room: updatedRoom
        });
        io.to(code).emit('room_updated', { room: updatedRoom });
      }
    } catch (err) {
      console.error('[Disconnect Cleanup Error]', err);
    }
  }, DISCONNECT_GRACE_MS);

  disconnectTimers.set(key, timer);
}

async function handleSocketDisconnect(io, socket) {
  const guest = socket.guest;
  if (!guest) return;

  const tracked = guestActiveRoom.get(guest.guest_id);
  if (!tracked || tracked.socketId !== socket.id) return;

  const code = tracked.roomCode;
  const room = await getRoomWithPlayersByCode(code);
  if (!room) {
    guestActiveRoom.delete(guest.guest_id);
    return;
  }

  await updatePlayerConnection(room.room_id, guest.guest_id, false);
  const updatedRoom = await getRoomWithPlayersByCode(code);

  io.to(code).emit('player_disconnected', {
    guestId: guest.guest_id,
    nickname: guest.nickname,
    graceSeconds: DISCONNECT_GRACE_MS / 1000,
    room: updatedRoom
  });

  scheduleDisconnectCleanup(io, code, guest.guest_id);
}

module.exports = {
  activeRaces,
  guestActiveRoom,
  getActiveRace,
  setActiveRace,
  clearActiveRace,
  cancelDisconnectTimer,
  handleSocketDisconnect
};
