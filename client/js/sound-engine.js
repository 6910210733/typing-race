window.SoundEngine = (function () {
  'use strict';

  const STORAGE_KEY = 'tdr_sound_prefs';
  let ctx = null;
  let prefs = { muted: false, volume: 0.45 };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      prefs.muted = Boolean(saved.muted);
      if (typeof saved.volume === 'number') {
        prefs.volume = Math.min(1, Math.max(0, saved.volume));
      }
    }
  } catch {}

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.1, gain = 0.2 }) {
    if (prefs.muted || prefs.volume <= 0) return;
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const vol = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const finalGain = gain * prefs.volume;
    vol.gain.setValueAtTime(0.001, now);
    vol.gain.linearRampToValueAtTime(finalGain, now + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    getPrefs() {
      return { ...prefs };
    },
    setMuted(muted) {
      prefs.muted = Boolean(muted);
      savePrefs();
      return prefs.muted;
    },
    toggleMute() {
      return this.setMuted(!prefs.muted);
    },
    setVolume(val) {
      prefs.volume = Math.min(1, Math.max(0, Number(val)));
      savePrefs();
      return prefs.volume;
    },
    playKeyCorrect() {
      playTone({ freq: 580 + Math.random() * 80, endFreq: 720, type: 'triangle', duration: 0.045, gain: 0.14 });
    },
    playKeyError() {
      playTone({ freq: 155, endFreq: 110, type: 'sawtooth', duration: 0.09, gain: 0.18 });
    },
    playCountdownBeep(isGo = false) {
      if (isGo) {
        playTone({ freq: 880, endFreq: 1175, type: 'square', duration: 0.28, gain: 0.22 });
        playTone({ freq: 440, endFreq: 660, type: 'sawtooth', duration: 0.32, gain: 0.16 });
      } else {
        playTone({ freq: 440, type: 'sine', duration: 0.14, gain: 0.2 });
      }
    },
    playEngineRev(wpm = 60) {
      const base = 75 + Math.min(160, wpm * 1.1);
      playTone({ freq: base, endFreq: base * 1.25, type: 'sawtooth', duration: 0.14, gain: 0.09 });
    },
    playFinish() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => playTone({ freq: f, type: 'triangle', duration: 0.18, gain: 0.2 }), idx * 80);
      });
    }
  };
})();
