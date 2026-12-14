const { countGraphemes } = require('./grapheme');

const ALLOWED_LANGUAGES = ['en', 'th'];
const ALLOWED_DIFFICULTIES = ['easy', 'normal', 'hard'];
const ALLOWED_DISTANCES = ['short', 'medium', 'long'];
const ALLOWED_TEXT_SOURCES = ['random', 'custom'];
const ALLOWED_VISIBILITIES = ['public', 'private'];
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

function sanitizeText(input, maxLen = 100) {
  if (typeof input !== 'string') return '';
  // Strip ASCII & Unicode control characters except standard space
  const cleaned = input
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
  return cleaned.slice(0, maxLen);
}

function validateNickname(rawNickname) {
  if (typeof rawNickname !== 'string') {
    return { valid: false, error: 'Nickname must be a string' };
  }
  const cleaned = rawNickname
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .replace(/[<>]/g, '')
    .trim();

  if (!cleaned) {
    return { valid: false, error: 'Nickname cannot be empty' };
  }
  if (countGraphemes(cleaned) > 20 || cleaned.length > 32) {
    return { valid: false, error: 'Nickname must be 20 characters or fewer' };
  }
  return { valid: true, value: cleaned };
}

function validateColor(color) {
  if (typeof color === 'string' && HEX_COLOR_REGEX.test(color.trim())) {
    return color.trim().toUpperCase();
  }
  return null;
}

function validateRoomSettings(payload = {}) {
  const errors = [];

  const roomName = sanitizeText(payload.roomName || 'Drag Strip Arena', 40) || 'Drag Strip Arena';
  const maxPlayers = Number(payload.maxPlayers ?? 4);
  if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 8) {
    errors.push('Maximum players must be between 2 and 8');
  }

  const language = ALLOWED_LANGUAGES.includes(payload.language) ? payload.language : null;
  if (!language) errors.push('Language must be "en" or "th"');

  const difficulty = ALLOWED_DIFFICULTIES.includes(payload.difficulty) ? payload.difficulty : null;
  if (!difficulty) errors.push('Difficulty must be "easy", "normal", or "hard"');

  const raceDistance = ALLOWED_DISTANCES.includes(payload.raceDistance) ? payload.raceDistance : null;
  if (!raceDistance) errors.push('Race distance must be "short", "medium", or "long"');

  const textSource = ALLOWED_TEXT_SOURCES.includes(payload.textSource) ? payload.textSource : 'random';
  const visibility = ALLOWED_VISIBILITIES.includes(payload.visibility) ? payload.visibility : 'public';

  let customText = null;
  if (textSource === 'custom') {
    const rawCustom = typeof payload.customText === 'string'
      ? payload.customText.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim()
      : '';
    const gLen = countGraphemes(rawCustom);
    if (gLen < 20 || gLen > 500) {
      errors.push('Custom text must be between 20 and 500 visible characters');
    } else {
      customText = rawCustom;
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    settings: {
      roomName,
      maxPlayers,
      language,
      difficulty,
      raceDistance,
      textSource,
      customText,
      visibility
    }
  };
}

module.exports = {
  ALLOWED_LANGUAGES,
  ALLOWED_DIFFICULTIES,
  ALLOWED_DISTANCES,
  sanitizeText,
  validateNickname,
  validateColor,
  validateRoomSettings
};
