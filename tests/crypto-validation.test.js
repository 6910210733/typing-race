const test = require('node:test');
const assert = require('node:assert/strict');
const {
  generateGuestToken,
  hashGuestToken,
  generateRoomCode,
  createRecoveryBackup,
  parseRecoveryBackup
} = require('../server/utils/crypto');
const {
  validateNickname,
  validateRoomSettings
} = require('../server/utils/validation');

test('Guest token generation, hashing, and recovery backup round-trip', () => {
  const token = generateGuestToken();
  assert.match(token, /^[a-f0-9]{64}$/);

  const hash1 = hashGuestToken(token);
  const hash2 = hashGuestToken(token);
  assert.equal(hash1, hash2);
  assert.equal(hash1.length, 64);

  const backup = createRecoveryBackup(token, { nickname: 'TurboRacer' });
  assert.ok(backup.startsWith('TDR-'));
  const restoredToken = parseRecoveryBackup(backup);
  assert.equal(restoredToken, token);
});

test('Room code generation produces unambiguous uppercase codes', () => {
  for (let i = 0; i < 20; i++) {
    const code = generateRoomCode(6);
    assert.match(code, /^[A-Z2-9]{6}$/);
  }
});

test('Nickname validation sanitizes XSS and enforces 20-char limit', () => {
  const empty = validateNickname('   ');
  assert.equal(empty.valid, false);

  const tooLong = validateNickname('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  assert.equal(tooLong.valid, false);

  const xss = validateNickname('  <Racer01>  ');
  assert.equal(xss.valid, true);
  assert.equal(xss.value, 'Racer01');
});

test('Room settings validation rejects invalid player count and accepts valid config', () => {
  const invalid = validateRoomSettings({
    roomName: 'Test',
    maxPlayers: 12,
    language: 'en',
    difficulty: 'normal',
    raceDistance: 'medium'
  });
  assert.equal(invalid.valid, false);

  const valid = validateRoomSettings({
    roomName: 'Bangkok Drag Night',
    maxPlayers: 6,
    language: 'th',
    difficulty: 'hard',
    raceDistance: 'long',
    textSource: 'random',
    visibility: 'public'
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.settings.maxPlayers, 6);
  assert.equal(valid.settings.language, 'th');
});
