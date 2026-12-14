const express = require('express');
const router = express.Router();
const {
  findOrCreateGuest,
  findGuestByToken,
  updateNickname,
  updateCarPreference
} = require('../models/guestModel');
const { getCarById } = require('../models/carModel');
const { requireGuest } = require('../middleware/authGuest');
const { generateGuestToken, createRecoveryBackup, parseRecoveryBackup } = require('../utils/crypto');
const { validateNickname, validateColor } = require('../utils/validation');

// POST /api/guest/init - Initialize or restore guest session
router.post('/init', async (req, res, next) => {
  try {
    let rawToken = req.headers['x-guest-token'] || req.body?.guestToken;
    if (!rawToken || typeof rawToken !== 'string' || !/^[a-f0-9]{64}$/i.test(rawToken.trim())) {
      rawToken = generateGuestToken();
    } else {
      rawToken = rawToken.trim().toLowerCase();
    }

    const { guest, isNew } = await findOrCreateGuest(rawToken);
    res.json({
      guestToken: rawToken,
      isNew,
      guest
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/guest/nickname - Update guest nickname
router.patch('/nickname', requireGuest, async (req, res, next) => {
  try {
    const check = validateNickname(req.body?.nickname);
    if (!check.valid) {
      return res.status(400).json({ error: check.error });
    }
    const updated = await updateNickname(req.guest.guest_id, check.value);
    res.json({ guest: updated });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/guest/car - Save selected car & paint color
router.patch('/car', requireGuest, async (req, res, next) => {
  try {
    const carId = Number(req.body?.carId);
    if (!Number.isInteger(carId) || carId < 1) {
      return res.status(400).json({ error: 'Invalid car selection' });
    }
    const car = await getCarById(carId);
    if (!car) {
      return res.status(404).json({ error: 'Selected car not found' });
    }
    const color = validateColor(req.body?.color) || car.default_color;
    const updated = await updateCarPreference(req.guest.guest_id, car.car_id, color);
    res.json({ guest: updated });
  } catch (err) {
    next(err);
  }
});

// GET /api/guest/export - Export portable guest recovery code
router.get('/export', requireGuest, (req, res) => {
  const recoveryCode = createRecoveryBackup(req.guestToken, req.guest);
  res.json({ recoveryCode });
});

// POST /api/guest/restore - Restore guest session from recovery backup code
router.post('/restore', async (req, res, next) => {
  try {
    const rawToken = parseRecoveryBackup(req.body?.recoveryCode);
    if (!rawToken) {
      return res.status(400).json({ error: 'Invalid or corrupted recovery backup code' });
    }
    const guest = await findGuestByToken(rawToken);
    if (!guest) {
      return res.status(404).json({ error: 'No guest profile found for this recovery code' });
    }
    res.json({
      guestToken: rawToken,
      guest
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
