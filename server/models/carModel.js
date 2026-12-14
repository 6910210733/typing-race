const { query } = require('../config/db');

async function getAllActiveCars() {
  return query(
    `SELECT car_id, car_slug, car_name, car_name_th, category, sprite_path,
            default_color, top_speed_stat, accel_stat
     FROM cars
     WHERE is_active = 1
     ORDER BY car_id ASC`
  );
}

async function getCarById(carId) {
  const rows = await query(
    `SELECT car_id, car_slug, car_name, car_name_th, category, sprite_path,
            default_color, top_speed_stat, accel_stat
     FROM cars
     WHERE car_id = ? AND is_active = 1
     LIMIT 1`,
    [carId]
  );
  return rows[0] || null;
}

module.exports = {
  getAllActiveCars,
  getCarById
};
