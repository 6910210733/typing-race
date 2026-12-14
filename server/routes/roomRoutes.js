const express = require('express');
const router = express.Router();
const {
  createRoom,
  getRoomWithPlayersByCode,
  getPublicRooms
} = require('../models/roomModel');
const { requireGuest } = require('../middleware/authGuest');
const { roomCreateLimiter } = require('../middleware/rateLimiter');
const { validateRoomSettings } = require('../utils/validation');

// GET /api/rooms/public - List active public waiting rooms
router.get('/public', async (_req, res, next) => {
  try {
    const rooms = await getPublicRooms();
    res.json({ rooms });
  } catch (err) {
    next(err);
  }
});

// GET /api/rooms/:roomCode - Inspect room status & players before joining
router.get('/:roomCode', async (req, res, next) => {
  try {
    const code = String(req.params.roomCode || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4,8}$/.test(code)) {
      return res.status(400).json({ error: 'Invalid room code format' });
    }
    const room = await getRoomWithPlayersByCode(code);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }
    if (room.room_status === 'CLOSED' || new Date(room.expires_at) <= new Date()) {
      return res.status(410).json({ error: 'This room has closed or expired' });
    }
    res.json({ room });
  } catch (err) {
    next(err);
  }
});

// POST /api/rooms - Create a new multiplayer room
router.post('/', requireGuest, roomCreateLimiter, async (req, res, next) => {
  try {
    const validation = validateRoomSettings(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.errors[0], errors: validation.errors });
    }

    const roomId = await createRoom({
      hostGuest: req.guest,
      settings: validation.settings
    });

    const { query } = require('../config/db');
    const rows = await query(`SELECT room_code FROM rooms WHERE room_id = ?`, [roomId]);
    const roomCode = rows[0].room_code;
    const room = await getRoomWithPlayersByCode(roomCode);

    res.status(201).json({
      roomCode,
      invitePath: `/join/${roomCode}`,
      room
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
