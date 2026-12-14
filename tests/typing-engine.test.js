const test = require('node:test');
const assert = require('node:assert/strict');
const TypingEngine = require('../client/js/typing-engine');

test('English WPM, CPM, and Accuracy calculations', () => {
  const engine = new TypingEngine('hello world', { language: 'en' });
  const t0 = 1000000;
  engine.start(t0);

  const chars = 'hello world'.split('');
  chars.forEach((ch, idx) => {
    const res = engine.inputGrapheme(ch, t0 + (idx + 1) * 500);
    assert.equal(res.accepted, true);
  });

  assert.equal(engine.isFinished(), true);
  // 11 chars typed in 5.5 seconds -> CPM = 120, WPM = 24
  const m = engine.getMetrics(t0 + 5500);
  assert.equal(m.correctChars, 11);
  assert.equal(m.accuracy, 100);
  assert.equal(m.cpm, 120);
  assert.equal(m.wpm, 24);
});

test('Incorrect keystroke does not advance progress and Backspace does not add credit', () => {
  const engine = new TypingEngine('fast', { language: 'en' });
  const t0 = 2000000;
  engine.start(t0);

  // Wrong character 'x'
  const bad = engine.inputGrapheme('x', t0 + 200);
  assert.equal(bad.accepted, false);
  assert.equal(engine.currentIndex, 0);
  assert.equal(engine.hasErrorOnCurrent, true);

  // Backspace clears error without advancing
  const bs = engine.backspace();
  assert.equal(bs.clearedError, true);
  assert.equal(engine.currentIndex, 0);
  assert.equal(engine.hasErrorOnCurrent, false);

  // Correct character 'f'
  const good = engine.inputGrapheme('f', t0 + 400);
  assert.equal(good.accepted, true);
  assert.equal(engine.currentIndex, 1);

  // 1 correct out of 2 attempts = 50% accuracy
  const m = engine.getMetrics(t0 + 400);
  assert.equal(m.accuracy, 50);
});

test('Thai Unicode grapheme segmentation keeps tone marks and vowels attached', () => {
  const thaiWord = 'พิมพ์'; // พ + ิ + ม + พ + ์ -> 4 visible graphemes
  const clusters = TypingEngine.segmentGraphemes(thaiWord);
  assert.equal(clusters.length, 4);
  assert.deepEqual(clusters, ['พิ', 'ม', 'พ์']);

  const engine = new TypingEngine('พิมพ์', { language: 'th' });
  const t0 = 3000000;
  engine.start(t0);

  engine.inputGrapheme('พิ', t0 + 500);
  assert.equal(engine.currentIndex, 1);
  engine.inputGrapheme('ม', t0 + 1000);
  assert.equal(engine.currentIndex, 2);
  engine.inputGrapheme('พ์', t0 + 1500);
  assert.equal(engine.isFinished(), true);

  // 3 graphemes in 1.5 seconds = 120 CPM
  const m = engine.getMetrics(t0 + 1500);
  assert.equal(m.cpm, 120);
});
