(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TypingEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const hasSegmenter = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function';
  const segmenter = hasSegmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

  function segmentGraphemes(text) {
    if (!text || typeof text !== 'string') return [];
    const normalized = text.normalize('NFC');
    if (segmenter) {
      return Array.from(segmenter.segment(normalized), (s) => s.segment);
    }
    const clusters = [];
    const combiningRegex = /\p{M}/u;
    for (const ch of normalized) {
      if (clusters.length > 0 && combiningRegex.test(ch)) {
        clusters[clusters.length - 1] += ch;
      } else {
        clusters.push(ch);
      }
    }
    return clusters;
  }

  class TypingEngine {
    constructor(targetText, options = {}) {
      this.rawText = String(targetText || '').normalize('NFC');
      this.graphemes = segmentGraphemes(this.rawText);
      this.language = options.language || 'en';
      this.reset();
    }

    reset() {
      this.currentIndex = 0;
      this.correctAttempts = 0;
      this.totalAttempts = 0;
      this.hasErrorOnCurrent = false;
      this.startTime = null;
      this.endTime = null;
      this.maxWpm = 0;
      this.recentHits = []; // timestamps of recent correct graphemes for instant speed
    }

    start(timestamp = Date.now()) {
      if (!this.startTime) {
        this.startTime = timestamp;
      }
    }

    isFinished() {
      return this.graphemes.length > 0 && this.currentIndex >= this.graphemes.length;
    }

    getCurrentExpected() {
      return this.graphemes[this.currentIndex] || null;
    }

    /**
     * Process a single grapheme input attempt.
     * Correct grapheme advances progress; incorrect grapheme marks error without advancing.
     */
    inputGrapheme(rawInput, timestamp = Date.now()) {
      if (this.isFinished()) {
        return { accepted: false, finished: true, metrics: this.getMetrics(timestamp) };
      }
      if (!this.startTime) {
        this.startTime = timestamp;
      }

      const inputClusters = segmentGraphemes(String(rawInput || ''));
      if (inputClusters.length === 0) {
        return { accepted: false, finished: false, metrics: this.getMetrics(timestamp) };
      }

      const typed = inputClusters[0];
      const expected = this.graphemes[this.currentIndex];
      this.totalAttempts += 1;

      if (typed === expected) {
        this.correctAttempts += 1;
        this.currentIndex += 1;
        this.hasErrorOnCurrent = false;
        this.recentHits.push(timestamp);

        const metrics = this.getMetrics(timestamp);
        if (metrics.instantWpm > this.maxWpm && this.currentIndex >= 3) {
          this.maxWpm = metrics.instantWpm;
        }
        if (metrics.wpm > this.maxWpm) {
          this.maxWpm = metrics.wpm;
        }

        if (this.isFinished()) {
          this.endTime = timestamp;
        }

        return {
          accepted: true,
          typed,
          expected,
          finished: this.isFinished(),
          metrics: this.getMetrics(timestamp)
        };
      } else {
        this.hasErrorOnCurrent = true;
        return {
          accepted: false,
          typed,
          expected,
          finished: false,
          metrics: this.getMetrics(timestamp)
        };
      }
    }

    /**
     * Handle Backspace: clears error flag or steps back if allowed without counting as a correct hit.
     */
    backspace() {
      if (this.hasErrorOnCurrent) {
        this.hasErrorOnCurrent = false;
        return { clearedError: true };
      }
      return { clearedError: false };
    }

    getMetrics(now = Date.now()) {
      const effectiveNow = this.endTime || now;
      const elapsedMs = this.startTime ? Math.max(0, effectiveNow - this.startTime) : 0;
      const elapsedMinutes = Math.max(0.01, elapsedMs / 60000);

      const totalGraphemes = this.graphemes.length;
      const correctChars = this.currentIndex;
      const remainingChars = Math.max(0, totalGraphemes - correctChars);
      const progress = totalGraphemes > 0 ? Math.min(1, correctChars / totalGraphemes) : 0;

      // Average session WPM & CPM
      const cpm = elapsedMs > 0 ? correctChars / elapsedMinutes : 0;
      const wpm = elapsedMs > 0 ? (correctChars / 5) / elapsedMinutes : 0;

      // Rolling 4-second burst WPM for responsive car acceleration
      const windowMs = 4000;
      this.recentHits = this.recentHits.filter((t) => effectiveNow - t <= windowMs);
      let instantWpm = 0;
      if (this.recentHits.length > 0 && !this.endTime) {
        const spanMin = Math.max(1200, effectiveNow - this.recentHits[0] + 350) / 60000;
        instantWpm = (this.recentHits.length / 5) / spanMin;
      }

      const accuracy =
        this.totalAttempts > 0
          ? (this.correctAttempts / this.totalAttempts) * 100
          : 100;

      return {
        language: this.language,
        totalGraphemes,
        correctChars,
        remainingChars,
        progress: Number(progress.toFixed(4)),
        elapsedMs,
        wpm: Number(wpm.toFixed(1)),
        instantWpm: Number(Math.min(260, instantWpm).toFixed(1)),
        maxWpm: Number(Math.max(this.maxWpm, wpm).toFixed(1)),
        cpm: Number(cpm.toFixed(0)),
        accuracy: Number(accuracy.toFixed(1)),
        correctAttempts: this.correctAttempts,
        totalAttempts: this.totalAttempts,
        hasErrorOnCurrent: this.hasErrorOnCurrent
      };
    }
  }

  TypingEngine.segmentGraphemes = segmentGraphemes;
  return TypingEngine;
}));
