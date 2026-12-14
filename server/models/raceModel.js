const { query, withTransaction } = require('../config/db');

async function createRace({
  roomId = null,
  typingTextId = null,
  raceText,
  language = 'en',
  difficulty = 'normal',
  raceDistance = 'medium',
  raceMode = 'solo',
  raceStatus = 'RACING'
}) {
  const result = await query(
    `INSERT INTO races (
      room_id, typing_text_id, race_text, language, difficulty,
      race_distance, race_mode, race_status, started_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(3))`,
    [roomId, typingTextId, raceText, language, difficulty, raceDistance, raceMode, raceStatus]
  );
  return result.insertId;
}

async function getRaceById(raceId) {
  const rows = await query(
    `SELECT * FROM races WHERE race_id = ? LIMIT 1`,
    [raceId]
  );
  return rows[0] || null;
}

async function completeRaceWithResults(raceId, participantResults) {
  return withTransaction(async (conn) => {
    const [raceRows] = await conn.execute(
      `SELECT race_id, language, race_mode, race_status FROM races WHERE race_id = ? FOR UPDATE`,
      [raceId]
    );
    const race = raceRows[0];
    if (!race) throw new Error('RACE_NOT_FOUND');
    if (race.race_status === 'FINISHED') {
      return getRaceResultsById(raceId);
    }

    await conn.execute(
      `UPDATE races SET race_status = 'FINISHED', finished_at = NOW(3) WHERE race_id = ?`,
      [raceId]
    );

    for (const r of participantResults) {
      // Check if this beats guest's previous best WPM/CPM in this language
      const [bestRows] = await conn.execute(
        `SELECT MAX(rr.average_wpm) AS best_wpm
         FROM race_results rr
         JOIN races ra ON rr.race_id = ra.race_id
         WHERE rr.guest_id = ? AND ra.language = ?`,
        [r.guestId, race.language]
      );
      const prevBest = Number(bestRows[0]?.best_wpm || 0);
      const isPersonalBest = r.averageWpm > prevBest && r.averageWpm > 0 ? 1 : 0;

      await conn.execute(
        `INSERT INTO race_results (
          race_id, guest_id, car_id, car_color, finish_position,
          average_wpm, max_wpm, cpm, accuracy, correct_chars,
          total_keystrokes, finish_time_ms, is_personal_best
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          finish_position = VALUES(finish_position),
          average_wpm = VALUES(average_wpm),
          max_wpm = VALUES(max_wpm),
          cpm = VALUES(cpm),
          accuracy = VALUES(accuracy),
          correct_chars = VALUES(correct_chars),
          total_keystrokes = VALUES(total_keystrokes),
          finish_time_ms = VALUES(finish_time_ms),
          is_personal_best = VALUES(is_personal_best)`,
        [
          raceId,
          r.guestId,
          r.carId || 1,
          r.carColor || '#5B8CFF',
          r.finishPosition,
          Number(r.averageWpm.toFixed(2)),
          Number(r.maxWpm.toFixed(2)),
          Number(r.cpm.toFixed(2)),
          Number(r.accuracy.toFixed(2)),
          r.correctChars,
          r.totalKeystrokes,
          Math.max(100, Math.round(r.finishTimeMs)),
          isPersonalBest
        ]
      );
    }

    return null;
  }).then(async (existing) => {
    if (existing) return existing;
    return getRaceResultsById(raceId);
  });
}

async function getRaceResultsById(raceId) {
  const race = await getRaceById(raceId);
  if (!race) return null;

  const results = await query(
    `SELECT rr.*, g.nickname, c.car_slug, c.car_name, c.car_name_th, c.sprite_path,
            rm.room_code
     FROM race_results rr
     JOIN guests g ON rr.guest_id = g.guest_id
     JOIN cars c ON rr.car_id = c.car_id
     JOIN races ra ON rr.race_id = ra.race_id
     LEFT JOIN rooms rm ON ra.room_id = rm.room_id
     WHERE rr.race_id = ?
     ORDER BY rr.finish_position ASC, rr.finish_time_ms ASC`,
    [raceId]
  );

  return {
    race,
    results
  };
}

async function getGuestStatistics(guestId, { timeframe = 'all', mode = 'all', language = 'all' } = {}) {
  const conditions = ['rr.guest_id = ?', "ra.race_status = 'FINISHED'"];
  const params = [guestId];

  if (timeframe === '7d') {
    conditions.push('rr.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
  } else if (timeframe === '30d') {
    conditions.push('rr.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
  }

  if (mode === 'solo' || mode === 'multiplayer') {
    conditions.push('ra.race_mode = ?');
    params.push(mode);
  }

  if (language === 'en' || language === 'th') {
    conditions.push('ra.language = ?');
    params.push(language);
  }

  const whereClause = conditions.join(' AND ');

  const summaryRows = await query(
    `SELECT
       COUNT(*) AS total_races,
       SUM(CASE WHEN rr.finish_position = 1 THEN 1 ELSE 0 END) AS total_wins,
       COALESCE(MAX(rr.average_wpm), 0) AS best_wpm,
       COALESCE(AVG(rr.average_wpm), 0) AS avg_wpm,
       COALESCE(MAX(rr.cpm), 0) AS best_cpm,
       COALESCE(AVG(rr.accuracy), 0) AS avg_accuracy,
       COALESCE(MIN(NULLIF(rr.finish_time_ms, 0)), 0) AS fastest_time_ms,
       COALESCE(SUM(rr.correct_chars), 0) AS total_correct_chars
     FROM race_results rr
     JOIN races ra ON rr.race_id = ra.race_id
     WHERE ${whereClause}`,
    params
  );

  const summary = summaryRows[0] || {};
  const totalRaces = Number(summary.total_races || 0);
  const totalWins = Number(summary.total_wins || 0);
  const winRate = totalRaces > 0 ? Number(((totalWins / totalRaces) * 100).toFixed(1)) : 0;

  const history = await query(
    `SELECT rr.result_id, rr.race_id, rr.finish_position, rr.average_wpm, rr.max_wpm,
            rr.cpm, rr.accuracy, rr.correct_chars, rr.finish_time_ms, rr.is_personal_best,
            rr.created_at, ra.race_mode, ra.language, ra.difficulty, ra.race_distance,
            c.car_name, c.car_name_th, rr.car_color
     FROM race_results rr
     JOIN races ra ON rr.race_id = ra.race_id
     JOIN cars c ON rr.car_id = c.car_id
     WHERE ${whereClause}
     ORDER BY rr.created_at DESC
     LIMIT 50`,
    params
  );

  return {
    summary: {
      totalRaces,
      totalWins,
      winRate,
      bestWpm: Number(Number(summary.best_wpm || 0).toFixed(1)),
      avgWpm: Number(Number(summary.avg_wpm || 0).toFixed(1)),
      bestCpm: Number(Number(summary.best_cpm || 0).toFixed(0)),
      avgAccuracy: Number(Number(summary.avg_accuracy || 0).toFixed(1)),
      fastestTimeMs: Number(summary.fastest_time_ms || 0),
      totalCorrectChars: Number(summary.total_correct_chars || 0)
    },
    history
  };
}

async function getLeaderboard({ category = 'wpm', timeframe = 'all', language = 'en' } = {}) {
  const conditions = ["ra.race_status = 'FINISHED'", 'rr.accuracy >= 70'];
  const params = [];

  if (language === 'en' || language === 'th') {
    conditions.push('ra.language = ?');
    params.push(language);
  }

  if (timeframe === 'weekly') {
    conditions.push('rr.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
  } else if (timeframe === 'monthly') {
    conditions.push('rr.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
  }

  const whereClause = conditions.join(' AND ');

  if (category === 'wins') {
    return query(
      `SELECT g.guest_id, g.nickname,
              COUNT(rr.result_id) AS total_races,
              SUM(CASE WHEN rr.finish_position = 1 THEN 1 ELSE 0 END) AS total_wins,
              ROUND(MAX(rr.average_wpm), 1) AS best_wpm,
              ROUND(MAX(rr.cpm), 0) AS best_cpm,
              ROUND(AVG(rr.accuracy), 1) AS avg_accuracy,
              MIN(NULLIF(rr.finish_time_ms, 0)) AS best_time_ms
       FROM race_results rr
       JOIN races ra ON rr.race_id = ra.race_id
       JOIN guests g ON rr.guest_id = g.guest_id
       WHERE ${whereClause}
       GROUP BY g.guest_id, g.nickname
       HAVING total_wins > 0
       ORDER BY total_wins DESC, best_wpm DESC
       LIMIT 25`,
      params
    );
  }

  if (category === 'accuracy') {
    return query(
      `SELECT g.guest_id, g.nickname,
              COUNT(rr.result_id) AS total_races,
              SUM(CASE WHEN rr.finish_position = 1 THEN 1 ELSE 0 END) AS total_wins,
              ROUND(MAX(rr.average_wpm), 1) AS best_wpm,
              ROUND(MAX(rr.cpm), 0) AS best_cpm,
              ROUND(AVG(rr.accuracy), 2) AS avg_accuracy,
              MIN(NULLIF(rr.finish_time_ms, 0)) AS best_time_ms
       FROM race_results rr
       JOIN races ra ON rr.race_id = ra.race_id
       JOIN guests g ON rr.guest_id = g.guest_id
       WHERE ${whereClause}
       GROUP BY g.guest_id, g.nickname
       ORDER BY avg_accuracy DESC, best_wpm DESC
       LIMIT 25`,
      params
    );
  }

  if (category === 'time') {
    return query(
      `SELECT g.guest_id, g.nickname,
              COUNT(rr.result_id) AS total_races,
              SUM(CASE WHEN rr.finish_position = 1 THEN 1 ELSE 0 END) AS total_wins,
              ROUND(MAX(rr.average_wpm), 1) AS best_wpm,
              ROUND(MAX(rr.cpm), 0) AS best_cpm,
              ROUND(AVG(rr.accuracy), 1) AS avg_accuracy,
              MIN(NULLIF(rr.finish_time_ms, 0)) AS best_time_ms
       FROM race_results rr
       JOIN races ra ON rr.race_id = ra.race_id
       JOIN guests g ON rr.guest_id = g.guest_id
       WHERE ${whereClause} AND rr.finish_time_ms > 500
       GROUP BY g.guest_id, g.nickname
       ORDER BY best_time_ms ASC, best_wpm DESC
       LIMIT 25`,
      params
    );
  }

  // Default: Highest WPM (and CPM for Thai)
  const orderMetric = language === 'th' ? 'best_cpm DESC, best_wpm DESC' : 'best_wpm DESC, avg_accuracy DESC';
  return query(
    `SELECT g.guest_id, g.nickname,
            COUNT(rr.result_id) AS total_races,
            SUM(CASE WHEN rr.finish_position = 1 THEN 1 ELSE 0 END) AS total_wins,
            ROUND(MAX(rr.average_wpm), 1) AS best_wpm,
            ROUND(MAX(rr.cpm), 0) AS best_cpm,
            ROUND(AVG(rr.accuracy), 1) AS avg_accuracy,
            MIN(NULLIF(rr.finish_time_ms, 0)) AS best_time_ms
     FROM race_results rr
     JOIN races ra ON rr.race_id = ra.race_id
     JOIN guests g ON rr.guest_id = g.guest_id
     WHERE ${whereClause}
     GROUP BY g.guest_id, g.nickname
     ORDER BY ${orderMetric}
     LIMIT 25`,
    params
  );
}

module.exports = {
  createRace,
  getRaceById,
  completeRaceWithResults,
  getRaceResultsById,
  getGuestStatistics,
  getLeaderboard
};
