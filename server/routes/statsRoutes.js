const express = require('express');
const router = express.Router();
const { getGuestStatistics, getLeaderboard } = require('../models/raceModel');
const { requireGuest } = require('../middleware/authGuest');

// GET /api/stats/me - Personal guest statistics with filters
router.get('/me', requireGuest, async (req, res, next) => {
  try {
    const timeframe = ['all', '7d', '30d'].includes(req.query.timeframe) ? req.query.timeframe : 'all';
    const mode = ['all', 'solo', 'multiplayer'].includes(req.query.mode) ? req.query.mode : 'all';
    const language = ['all', 'en', 'th'].includes(req.query.language) ? req.query.language : 'all';

    const stats = await getGuestStatistics(req.guest.guest_id, { timeframe, mode, language });
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

// GET /api/leaderboard - Public global leaderboard
router.get('/leaderboard', async (req, res, next) => {
  try {
    const category = ['wpm', 'wins', 'accuracy', 'time'].includes(req.query.category) ? req.query.category : 'wpm';
    const timeframe = ['weekly', 'monthly', 'all'].includes(req.query.timeframe) ? req.query.timeframe : 'all';
    const language = ['en', 'th'].includes(req.query.language) ? req.query.language : 'en';

    const entries = await getLeaderboard({ category, timeframe, language });
    res.json({
      category,
      timeframe,
      language,
      entries
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
