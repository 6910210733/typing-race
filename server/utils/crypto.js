const crypto = require('crypto');

const PEPPER = process.env.GUEST_TOKEN_PEPPER || 'default-dev-pepper-change-in-production';
// Unambiguous uppercase alphanumeric characters (excludes 0, O, 1, I, L)
const ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function generateGuestToken() {
  return crypto.randomBytes(32).toString('hex');
}

function hashGuestToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') {
    throw new Error('Invalid guest token');
  }
  return crypto
    .createHmac('sha256', PEPPER)
    .update(rawToken.trim())
    .digest('hex');
}

function generateRoomCode(length = 6) {
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
  }
  return code;
}

function createRecoveryBackup(rawToken, guest) {
  const payload = JSON.stringify({
    v: 1,
    app: 'TYPING_DRAG_RACING',
    token: rawToken,
    nickname: guest.nickname,
    exportedAt: new Date().toISOString()
  });
  return 'TDR-' + Buffer.from(payload, 'utf8').toString('base64url');
}

function parseRecoveryBackup(backupCode) {
  if (!backupCode || typeof backupCode !== 'string') {
    return null;
  }
  const trimmed = backupCode.trim();
  if (!trimmed.startsWith('TDR-')) {
    return null;
  }
  try {
    const jsonStr = Buffer.from(trimmed.slice(4), 'base64url').toString('utf8');
    const data = JSON.parse(jsonStr);
    if (
      data &&
      data.app === 'TYPING_DRAG_RACING' &&
      typeof data.token === 'string' &&
      /^[a-f0-9]{64}$/i.test(data.token)
    ) {
      return data.token.toLowerCase();
    }
    return null;
  } catch {
    return null;
  }
}

module.exports = {
  generateGuestToken,
  hashGuestToken,
  generateRoomCode,
  createRecoveryBackup,
  parseRecoveryBackup
};
