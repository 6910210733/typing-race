const { query, withTransaction } = require('../config/db');
const { generateRoomCode } = require('../utils/crypto');

async function createRoom({ hostGuest, settings }) {
  const expiryMinutes = Number(process.env.ROOM_EXPIRY_MINUTES || 60);

  return withTransaction(async (conn) => {
    let roomCode = '';
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = generateRoomCode(6);
      const [existing] = await conn.execute(
        `SELECT room_id FROM rooms WHERE room_code = ? LIMIT 1`,
        [candidate]
      );
      if (existing.length === 0) {
        roomCode = candidate;
        break;
      }
    }
    if (!roomCode) {
      throw new Error('Failed to generate unique room code');
    }

    const [roomRes] = await conn.execute(
      `INSERT INTO rooms (
        room_code, room_name, host_guest_id, max_players, language,
        difficulty, race_distance, text_source, custom_text, visibility,
        room_status, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'WAITING', DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
      [
        roomCode,
        settings.roomName,
        hostGuest.guest_id,
        settings.maxPlayers,
        settings.language,
        settings.difficulty,
        settings.raceDistance,
        settings.textSource,
        settings.customText,
        settings.visibility,
        expiryMinutes
      ]
    );

    const roomId = roomRes.insertId;

    await conn.execute(
      `INSERT INTO room_players (room_id, guest_id, car_id, car_color, lane_number, is_ready, is_connected)
       VALUES (?, ?, ?, ?, 1, 1, 1)`,
      [roomId, hostGuest.guest_id, hostGuest.selected_car_id || 1, hostGuest.selected_color || '#5B8CFF']
    );

    return roomId;
  });
}

async function getRoomByCode(roomCode) {
  const rows = await query(
    `SELECT r.*, g.nickname AS host_nickname
     FROM rooms r
     JOIN guests g ON r.host_guest_id = g.guest_id
     WHERE r.room_code = ?
     LIMIT 1`,
    [roomCode.toUpperCase()]
  );
  return rows[0] || null;
}

async function getRoomPlayers(roomId) {
  return query(
    `SELECT rp.room_player_id, rp.room_id, rp.guest_id, rp.car_id, rp.car_color,
            rp.lane_number, rp.is_ready, rp.is_connected, rp.joined_at,
            g.nickname,
            c.car_slug, c.car_name, c.car_name_th, c.sprite_path
     FROM room_players rp
     JOIN guests g ON rp.guest_id = g.guest_id
     JOIN cars c ON rp.car_id = c.car_id
     WHERE rp.room_id = ?
     ORDER BY rp.lane_number ASC`,
    [roomId]
  );
}

async function getRoomWithPlayersByCode(roomCode) {
  const room = await getRoomByCode(roomCode);
  if (!room) return null;
  const players = await getRoomPlayers(room.room_id);
  return { ...room, players };
}

async function getPublicRooms() {
  return query(
    `SELECT r.room_id, r.room_code, r.room_name, r.max_players, r.language,
            r.difficulty, r.race_distance, r.room_status, r.created_at,
            g.nickname AS host_nickname,
            COUNT(rp.room_player_id) AS player_count
     FROM rooms r
     JOIN guests g ON r.host_guest_id = g.guest_id
     LEFT JOIN room_players rp ON r.room_id = rp.room_id
     WHERE r.visibility = 'public'
       AND r.room_status = 'WAITING'
       AND r.expires_at > NOW()
     GROUP BY r.room_id
     HAVING player_count < r.max_players
     ORDER BY r.created_at DESC
     LIMIT 20`
  );
}

async function addPlayerToRoom(roomId, guest) {
  return withTransaction(async (conn) => {
    const [rooms] = await conn.execute(
      `SELECT room_id, max_players, room_status, expires_at FROM rooms WHERE room_id = ? FOR UPDATE`,
      [roomId]
    );
    const room = rooms[0];
    if (!room) throw new Error('ROOM_NOT_FOUND');
    if (new Date(room.expires_at) <= new Date() || room.room_status === 'CLOSED') {
      throw new Error('ROOM_EXPIRED');
    }

    const [players] = await conn.execute(
      `SELECT room_player_id, guest_id, lane_number FROM room_players WHERE room_id = ? ORDER BY lane_number ASC`,
      [roomId]
    );

    const existing = players.find((p) => p.guest_id === guest.guest_id);
    if (existing) {
      await conn.execute(
        `UPDATE room_players SET is_connected = 1 WHERE room_player_id = ?`,
        [existing.room_player_id]
      );
      return existing.lane_number;
    }

    if (room.room_status !== 'WAITING') {
      throw new Error('RACE_IN_PROGRESS');
    }
    if (players.length >= room.max_players) {
      throw new Error('ROOM_FULL');
    }

    // Find lowest available lane 1..max_players
    const usedLanes = new Set(players.map((p) => p.lane_number));
    let assignedLane = 1;
    while (usedLanes.has(assignedLane) && assignedLane <= room.max_players) {
      assignedLane++;
    }

    await conn.execute(
      `INSERT INTO room_players (room_id, guest_id, car_id, car_color, lane_number, is_ready, is_connected)
       VALUES (?, ?, ?, ?, ?, 0, 1)`,
      [roomId, guest.guest_id, guest.selected_car_id || 1, guest.selected_color || '#5B8CFF', assignedLane]
    );

    return assignedLane;
  });
}

async function removePlayerFromRoom(roomId, guestId) {
  return withTransaction(async (conn) => {
    await conn.execute(
      `DELETE FROM room_players WHERE room_id = ? AND guest_id = ?`,
      [roomId, guestId]
    );

    const [remaining] = await conn.execute(
      `SELECT guest_id, lane_number FROM room_players WHERE room_id = ? ORDER BY joined_at ASC`,
      [roomId]
    );

    if (remaining.length === 0) {
      await conn.execute(`UPDATE rooms SET room_status = 'CLOSED' WHERE room_id = ?`, [roomId]);
      return { closed: true, newHostGuestId: null };
    }

    const [rooms] = await conn.execute(
      `SELECT host_guest_id FROM rooms WHERE room_id = ?`,
      [roomId]
    );

    let newHostGuestId = rooms[0]?.host_guest_id;
    if (newHostGuestId === guestId) {
      newHostGuestId = remaining[0].guest_id;
      await conn.execute(`UPDATE rooms SET host_guest_id = ? WHERE room_id = ?`, [newHostGuestId, roomId]);
      await conn.execute(`UPDATE room_players SET is_ready = 1 WHERE room_id = ? AND guest_id = ?`, [roomId, newHostGuestId]);
    }

    return { closed: false, newHostGuestId };
  });
}

async function updatePlayerReady(roomId, guestId, isReady) {
  await query(
    `UPDATE room_players SET is_ready = ? WHERE room_id = ? AND guest_id = ?`,
    [isReady ? 1 : 0, roomId, guestId]
  );
}

async function updatePlayerConnection(roomId, guestId, isConnected) {
  await query(
    `UPDATE room_players SET is_connected = ? WHERE room_id = ? AND guest_id = ?`,
    [isConnected ? 1 : 0, roomId, guestId]
  );
}

async function updatePlayerCar(roomId, guestId, carId, carColor) {
  await query(
    `UPDATE room_players SET car_id = ?, car_color = ? WHERE room_id = ? AND guest_id = ?`,
    [carId, carColor, roomId, guestId]
  );
}

async function updateRoomSettings(roomId, settings) {
  await query(
    `UPDATE rooms
     SET room_name = ?, max_players = ?, language = ?, difficulty = ?,
         race_distance = ?, text_source = ?, custom_text = ?, visibility = ?
     WHERE room_id = ?`,
    [
      settings.roomName,
      settings.maxPlayers,
      settings.language,
      settings.difficulty,
      settings.raceDistance,
      settings.textSource,
      settings.customText,
      settings.visibility,
      roomId
    ]
  );
}

async function updateRoomStatus(roomId, status) {
  await query(
    `UPDATE rooms SET room_status = ? WHERE room_id = ?`,
    [status, roomId]
  );
}

async function transferHost(roomId, newHostGuestId) {
  return withTransaction(async (conn) => {
    await conn.execute(`UPDATE rooms SET host_guest_id = ? WHERE room_id = ?`, [newHostGuestId, roomId]);
    await conn.execute(`UPDATE room_players SET is_ready = 1 WHERE room_id = ? AND guest_id = ?`, [roomId, newHostGuestId]);
  });
}

async function resetRoomForRematch(roomId) {
  return withTransaction(async (conn) => {
    const [rooms] = await conn.execute(`SELECT host_guest_id FROM rooms WHERE room_id = ?`, [roomId]);
    const hostId = rooms[0]?.host_guest_id;
    await conn.execute(`UPDATE rooms SET room_status = 'WAITING' WHERE room_id = ?`, [roomId]);
    await conn.execute(`UPDATE room_players SET is_ready = 0 WHERE room_id = ?`, [roomId]);
    if (hostId) {
      await conn.execute(`UPDATE room_players SET is_ready = 1 WHERE room_id = ? AND guest_id = ?`, [roomId, hostId]);
    }
  });
}

async function cleanupExpiredRooms() {
  await query(
    `UPDATE rooms
     SET room_status = 'CLOSED'
     WHERE room_status IN ('WAITING', 'FINISHED')
       AND expires_at <= NOW()`
  );
}

module.exports = {
  createRoom,
  getRoomByCode,
  getRoomPlayers,
  getRoomWithPlayersByCode,
  getPublicRooms,
  addPlayerToRoom,
  removePlayerFromRoom,
  updatePlayerReady,
  updatePlayerConnection,
  updatePlayerCar,
  updateRoomSettings,
  updateRoomStatus,
  transferHost,
  resetRoomForRematch,
  cleanupExpiredRooms
};
