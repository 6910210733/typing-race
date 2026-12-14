const express = require('express');
const router = express.Router();
const { getRandomText } = require('../models/textModel');
const {
  createRace,
  getRaceById,
  completeRaceWithResults,
  getRaceResultsById
} = require('../models/raceModel');
const { requireGuest } = require('../middleware/authGuest');
const { raceSubmitLimiter } = require('../middleware/rateLimiter');
const { segmentGraphemes } = require('../utils/grapheme');
const { ALLOWED_LANGUAGES, ALLOWED_DIFFICULTIES, ALLOWED_DISTANCES } = require('../utils/validation');

// POST /api/races/solo/start - Start a Solo Drag Race immediately
router.post('/solo/start', requireGuest, async (req, res, next) => {
  try {
    const language = ALLOWED_LANGUAGES.includes(req.body?.language) ? req.body.language : 'en';
    const difficulty = ALLOWED_DIFFICULTIES.includes(req.body?.difficulty) ? req.body.difficulty : 'normal';
    const raceDistance = ALLOWED_DISTANCES.includes(req.body?.raceDistance) ? req.body.raceDistance : 'medium';

    const textRecord = await getRandomText({ language, difficulty, raceDistance });
    if (!textRecord) {
      return res.status(404).json({ error: 'No typing texts available for the selected options' });
    }

    const raceId = await createRace({
      roomId: null,
      typingTextId: textRecord.typing_text_id,
      raceText: textRecord.content,
      language: textRecord.language,
      difficulty: textRecord.difficulty,
      raceDistance: textRecord.distance_category,
      raceMode: 'solo',
      raceStatus: 'RACING'
    });

    res.status(201).json({
      raceId,
      raceMode: 'solo',
      language: textRecord.language,
      difficulty: textRecord.difficulty,
      raceDistance: textRecord.distance_category,
      text: textRecord.content,
      graphemes: segmentGraphemes(textRecord.content)
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/races/solo/finish - Authoritatively verify and persist Solo Race result
router.post('/solo/finish', requireGuest, raceSubmitLimiter, async (req, res, next) => {
  try {
    const raceId = Number(req.body?.raceId);
    if (!Number.isInteger(raceId) || raceId < 1) {
      return res.status(400).json({ error: 'Invalid race ID' });
    }

    const race = await getRaceById(raceId);
    if (!race || race.race_mode !== 'solo') {
      return res.status(404).json({ error: 'Solo race session not found' });
    }

    const targetGraphemes = segmentGraphemes(race.race_text);
    const totalGraphemes = targetGraphemes.length;

    const elapsedMs = Math.max(500, Math.min(3600000, Number(req.body?.elapsedMs || 0)));
    const totalKeystrokes = Math.max(totalGraphemes, Number(req.body?.totalKeystrokes || totalGraphemes));
    const maxWpmClient = Number(req.body?.maxWpm || 0);

    // Server recalculates WPM, CPM, and Accuracy from actual grapheme count & elapsed time
    const elapsedMinutes = elapsedMs / 60000;
    const computedCpm = totalGraphemes / elapsedMinutes;
    const computedWpm = (totalGraphemes / 5) / elapsedMinutes;

    // Anti-cheat sanity bounds (human world record burst is ~250 WPM)
    if (computedWpm > 320) {
      return res.status(400).json({ error: 'Unrealistic typing speed rejected by server validation' });
    }

    const computedAccuracy = Math.min(100, Math.max(1, (totalGraphemes / totalKeystrokes) * 100));
    const safeMaxWpm = Math.min(350, Math.max(computedWpm, maxWpmClient));

    const saved = await completeRaceWithResults(raceId, [
      {
        guestId: req.guest.guest_id,
        carId: req.guest.selected_car_id || 1,
        carColor: req.guest.selected_color || '#5B8CFF',
        finishPosition: 1,
        averageWpm: computedWpm,
        maxWpm: safeMaxWpm,
        cpm: computedCpm,
        accuracy: computedAccuracy,
        correctChars: totalGraphemes,
        totalKeystrokes,
        finishTimeMs: elapsedMs
      }
    ]);

    res.json(saved);
  } catch (err) {
    next(err);
  }
});

// GET /api/races/:raceId/results - Fetch race results for Results Page
router.get('/:raceId/results', async (req, res, next) => {
  try {
    const raceId = Number(req.params.raceId);
    if (!Number.isInteger(raceId) || raceId < 1) {
      return res.status(400).json({ error: 'Invalid race ID' });
    }
    const data = await getRaceResultsById(raceId);
    if (!data) {
      return res.status(404).json({ error: 'Race results not found' });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
