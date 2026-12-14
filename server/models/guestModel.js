const { query } = require('../config/db');
const { hashGuestToken } = require('../utils/crypto');

async function findGuestByToken(rawToken) {
  const tokenHash = hashGuestToken(rawToken);
  const rows = await query(
    `SELECT g.guest_id, g.nickname, g.selected_car_id, g.selected_color, g.created_at,
            c.car_slug, c.car_name, c.car_name_th, c.sprite_path
     FROM guests g
     LEFT JOIN cars c ON g.selected_car_id = c.car_id
     WHERE g.guest_token_hash = ?
     LIMIT 1`,
    [tokenHash]
  );
  return rows[0] || null;
}

async function findOrCreateGuest(rawToken, defaultNickname = null) {
  const existing = await findGuestByToken(rawToken);
  if (existing) {
    return { guest: existing, isNew: false };
  }

  const tokenHash = hashGuestToken(rawToken);
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const nickname = defaultNickname || `Racer_${randomSuffix}`;

  const result = await query(
    `INSERT INTO guests (guest_token_hash, nickname, selected_car_id, selected_color)
     VALUES (?, ?, 1, '#5B8CFF')`,
    [tokenHash, nickname]
  );

  const created = await findGuestById(result.insertId);
  return { guest: created, isNew: true };
}

async function findGuestById(guestId) {
  const rows = await query(
    `SELECT g.guest_id, g.nickname, g.selected_car_id, g.selected_color, g.created_at,
            c.car_slug, c.car_name, c.car_name_th, c.sprite_path
     FROM guests g
     LEFT JOIN cars c ON g.selected_car_id = c.car_id
     WHERE g.guest_id = ?
     LIMIT 1`,
    [guestId]
  );
  return rows[0] || null;
}

async function updateNickname(guestId, nickname) {
  await query(
    `UPDATE guests SET nickname = ? WHERE guest_id = ?`,
    [nickname, guestId]
  );
  return findGuestById(guestId);
}

async function updateCarPreference(guestId, carId, color) {
  await query(
    `UPDATE guests SET selected_car_id = ?, selected_color = ? WHERE guest_id = ?`,
    [carId, color, guestId]
  );
  return findGuestById(guestId);
}

module.exports = {
  findGuestByToken,
  findOrCreateGuest,
  findGuestById,
  updateNickname,
  updateCarPreference
};
