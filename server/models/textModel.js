const { query } = require('../config/db');

async function getRandomText({ language = 'en', difficulty = 'normal', raceDistance = 'medium' }) {
  // Primary exact match
  let rows = await query(
    `SELECT typing_text_id, content, language, difficulty, distance_category, grapheme_count
     FROM typing_texts
     WHERE is_active = 1 AND language = ? AND difficulty = ? AND distance_category = ?
     ORDER BY RAND()
     LIMIT 1`,
    [language, difficulty, raceDistance]
  );

  // Fallback to matching language + difficulty
  if (rows.length === 0) {
    rows = await query(
      `SELECT typing_text_id, content, language, difficulty, distance_category, grapheme_count
       FROM typing_texts
       WHERE is_active = 1 AND language = ? AND difficulty = ?
       ORDER BY RAND()
       LIMIT 1`,
      [language, difficulty]
    );
  }

  // Fallback to matching language
  if (rows.length === 0) {
    rows = await query(
      `SELECT typing_text_id, content, language, difficulty, distance_category, grapheme_count
       FROM typing_texts
       WHERE is_active = 1 AND language = ?
       ORDER BY RAND()
       LIMIT 1`,
      [language]
    );
  }

  return rows[0] || null;
}

module.exports = {
  getRandomText
};
