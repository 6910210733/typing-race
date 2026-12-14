const { findGuestByToken } = require('../models/guestModel');

async function requireGuest(req, res, next) {
  try {
    const token = req.headers['x-guest-token'];
    if (!token || typeof token !== 'string' || !/^[a-f0-9]{64}$/i.test(token.trim())) {
      return res.status(401).json({ error: 'Valid guest token required' });
    }
    const guest = await findGuestByToken(token.trim());
    if (!guest) {
      return res.status(401).json({ error: 'Guest identity not found. Please re-initialize session.' });
    }
    req.guest = guest;
    req.guestToken = token.trim().toLowerCase();
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  requireGuest
};
