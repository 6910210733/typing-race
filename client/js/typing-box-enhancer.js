/* ==========================================================================
   TYPING DRAG RACING — TURBO SFX + NON-REPEATING RESTART & 1:1 TYPO (v15)
   - Preserves V14 Realistic Turbocharger Sound Engine (Spool, Stututu/HKS/TiAL BOV, Anti-Lag)
   - Ensures Restart / "↻" always loads a brand-new shuffled prompt (never repeats!)
   - Preserves 1-to-1 Backspace Typo Count
   ========================================================================== */

(function () {
  let isStagingLocked = false;
  let stagingFallbackTimer = null;
  let hideTrackOverlayTimer = null;

  let correctTextBuffer = '';
  let wrongInputBuffer = '';
  let lastActiveSpan = null;
  let isSyncingNativeInput = false;

  // ========================================================================
  // REALISTIC TURBOCHARGER ACOUSTIC ENGINE (Web Audio API)
  // ========================================================================
  let audioCtx = null;
  let masterCompressor = null;
  let noiseBuffer = null;
  let turboBoost = 0.0;
  let lastKeyTimestamp = 0;
  let turboSoundEnabled = localStorage.getItem('tdr_turbo_sfx') !== '0';

  const BOV_STYLES = ['flutter', 'hks', 'tial'];
  const BOV_LABELS = {
    flutter: '💨 โบออฟ: Stututu',
    hks: '💨 โบออฟ: HKS ชิพ',
    tial: '💨 โบออฟ: TiAL ฟิ้ววว'
  };
  let bovStyle = localStorage.getItem('tdr_bov_style') || 'flutter';
  if (!BOV_STYLES.includes(bovStyle)) bovStyle = 'flutter';

  function ensureAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();

      masterCompressor = audioCtx.createDynamicsCompressor();
      masterCompressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
      masterCompressor.knee.setValueAtTime(14, audioCtx.currentTime);
      masterCompressor.ratio.setValueAtTime(4.5, audioCtx.currentTime);
      masterCompressor.attack.setValueAtTime(0.002, audioCtx.currentTime);
      masterCompressor.release.setValueAtTime(0.12, audioCtx.currentTime);
      masterCompressor.connect(audioCtx.destination);

      const sampleRate = audioCtx.sampleRate;
      const length = Math.floor(sampleRate * 2.0);
      noiseBuffer = audioCtx.createBuffer(1, length, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.0990460;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.28;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getOutputNode() {
    return masterCompressor || (audioCtx && audioCtx.destination);
  }

  function getMasterGainScale() {
    if (!turboSoundEnabled) return 0;
    const slider = document.querySelector('input[type="range"]');
    if (slider) {
      const v = parseFloat(slider.value);
      if (!Number.isNaN(v)) {
        const normalized = slider.max && parseFloat(slider.max) > 1 ? v / parseFloat(slider.max) : v;
        return Math.max(0.15, normalized);
      }
    }
    return 0.85;
  }

  function playTurboKeySpool() {
    const volScale = getMasterGainScale();
    if (volScale <= 0.01) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const out = getOutputNode();

    const now = ctx.currentTime;
    const dt = now - lastKeyTimestamp;
    lastKeyTimestamp = now;

    if (dt < 0.42) {
      const cadenceGain = dt < 0.14 ? 0.11 : 0.075;
      turboBoost = Math.min(1.0, turboBoost + cadenceGain);
    } else {
      turboBoost = Math.max(0.12, turboBoost * 0.48);
    }

    const primaryOsc = ctx.createOscillator();
    const primaryGain = ctx.createGain();
    primaryOsc.type = 'sine';
    const baseWhistle = 2350 + turboBoost * 3650;
    primaryOsc.frequency.setValueAtTime(baseWhistle * 0.94, now);
    primaryOsc.frequency.exponentialRampToValueAtTime(baseWhistle * 1.14, now + 0.075);

    const whistleLevel = (0.065 + turboBoost * 0.085) * volScale;
    primaryGain.gain.setValueAtTime(0.001, now);
    primaryGain.gain.linearRampToValueAtTime(whistleLevel, now + 0.012);
    primaryGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    primaryOsc.connect(primaryGain);
    primaryGain.connect(out);
    primaryOsc.start(now);
    primaryOsc.stop(now + 0.095);

    const harmonicOsc = ctx.createOscillator();
    const harmonicGain = ctx.createGain();
    harmonicOsc.type = 'triangle';
    harmonicOsc.frequency.setValueAtTime(baseWhistle * 1.5, now);
    harmonicOsc.frequency.exponentialRampToValueAtTime(baseWhistle * 1.72, now + 0.065);

    const harmLevel = (0.018 + turboBoost * 0.032) * volScale;
    harmonicGain.gain.setValueAtTime(0.001, now);
    harmonicGain.gain.linearRampToValueAtTime(harmLevel, now + 0.01);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

    harmonicOsc.connect(harmonicGain);
    harmonicGain.connect(out);
    harmonicOsc.start(now);
    harmonicOsc.stop(now + 0.076);

    if (noiseBuffer) {
      const airSrc = ctx.createBufferSource();
      airSrc.buffer = noiseBuffer;

      const intakeFilter = ctx.createBiquadFilter();
      intakeFilter.type = 'bandpass';
      intakeFilter.frequency.setValueAtTime(1750 + turboBoost * 2600, now);
      intakeFilter.frequency.exponentialRampToValueAtTime(2400 + turboBoost * 3100, now + 0.07);
      intakeFilter.Q.value = 3.2;

      const airGain = ctx.createGain();
      const airLevel = (0.09 + turboBoost * 0.14) * volScale;
      airGain.gain.setValueAtTime(0.001, now);
      airGain.gain.linearRampToValueAtTime(airLevel, now + 0.01);
      airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      airSrc.connect(intakeFilter);
      intakeFilter.connect(airGain);
      airGain.connect(out);
      airSrc.start(now, Math.random() * 0.8, 0.08);
    }

    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'sine';
    clickOsc.frequency.setValueAtTime(980, now);
    clickOsc.frequency.exponentialRampToValueAtTime(240, now + 0.012);
    clickGain.gain.setValueAtTime(0.045 * volScale, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
    clickOsc.connect(clickGain);
    clickGain.connect(out);
    clickOsc.start(now);
    clickOsc.stop(now + 0.016);
  }

  function playTurboBlowOffValve(forceBoost) {
    const volScale = getMasterGainScale();
    if (volScale <= 0.01) return;
    const ctx = ensureAudioContext();
    if (!ctx || !noiseBuffer) return;
    const out = getOutputNode();

    const now = ctx.currentTime;
    const intensity = typeof forceBoost === 'number' ? forceBoost : Math.max(0.42, turboBoost);
    turboBoost = Math.max(0.18, turboBoost * 0.52);

    if (bovStyle === 'hks') {
      const chirpOsc = ctx.createOscillator();
      const chirpGain = ctx.createGain();
      chirpOsc.type = 'sine';
      chirpOsc.frequency.setValueAtTime(5600 + intensity * 1200, now);
      chirpOsc.frequency.exponentialRampToValueAtTime(3200, now + 0.055);
      chirpOsc.frequency.exponentialRampToValueAtTime(4600, now + 0.095);
      chirpOsc.frequency.exponentialRampToValueAtTime(2600, now + 0.16);

      const chirpPeak = (0.12 + intensity * 0.09) * volScale;
      chirpGain.gain.setValueAtTime(0.001, now);
      chirpGain.gain.linearRampToValueAtTime(chirpPeak, now + 0.008);
      chirpGain.gain.exponentialRampToValueAtTime(chirpPeak * 0.35, now + 0.06);
      chirpGain.gain.linearRampToValueAtTime(chirpPeak * 0.75, now + 0.085);
      chirpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

      chirpOsc.connect(chirpGain);
      chirpGain.connect(out);
      chirpOsc.start(now);
      chirpOsc.stop(now + 0.18);

      const hissSrc = ctx.createBufferSource();
      hissSrc.buffer = noiseBuffer;
      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = 'highpass';
      hissFilter.frequency.setValueAtTime(3200, now);
      const hissGain = ctx.createGain();
      hissGain.gain.setValueAtTime((0.14 + intensity * 0.11) * volScale, now);
      hissGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

      hissSrc.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(out);
      hissSrc.start(now, 0.2, 0.2);
      return;
    }

    if (bovStyle === 'tial') {
      const dumpSrc = ctx.createBufferSource();
      dumpSrc.buffer = noiseBuffer;

      const dumpFilter = ctx.createBiquadFilter();
      dumpFilter.type = 'bandpass';
      dumpFilter.frequency.setValueAtTime(2900 + intensity * 1100, now);
      dumpFilter.frequency.exponentialRampToValueAtTime(1150, now + 0.22);
      dumpFilter.Q.value = 1.9;

      const dumpGain = ctx.createGain();
      const peak = (0.22 + intensity * 0.14) * volScale;
      dumpGain.gain.setValueAtTime(0.001, now);
      dumpGain.gain.linearRampToValueAtTime(peak, now + 0.015);
      dumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

      dumpSrc.connect(dumpFilter);
      dumpFilter.connect(dumpGain);
      dumpGain.connect(out);
      dumpSrc.start(now, 0.15, 0.25);
      return;
    }

    const pulses = [
      { offset: 0.000, dur: 0.044, amp: 1.00, freq: 3900 + intensity * 900 },
      { offset: 0.046, dur: 0.042, amp: 0.76, freq: 3450 + intensity * 750 },
      { offset: 0.090, dur: 0.040, amp: 0.54, freq: 3000 + intensity * 600 },
      { offset: 0.132, dur: 0.038, amp: 0.34, freq: 2600 + intensity * 450 },
      { offset: 0.172, dur: 0.036, amp: 0.18, freq: 2250 + intensity * 300 }
    ];

    const baseAmp = (0.19 + intensity * 0.13) * volScale;

    pulses.forEach((p, idx) => {
      const t0 = now + p.offset;
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(p.freq, t0);
      bp.frequency.exponentialRampToValueAtTime(p.freq * 0.62, t0 + p.dur);
      bp.Q.value = 4.2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(baseAmp * p.amp, t0 + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + p.dur);

      noiseSrc.connect(bp);
      bp.connect(g);
      g.connect(out);
      noiseSrc.start(t0, idx * 0.18, p.dur + 0.005);

      const chopOsc = ctx.createOscillator();
      const chopGain = ctx.createGain();
      chopOsc.type = 'sine';
      chopOsc.frequency.setValueAtTime(p.freq * 0.85, t0);
      chopOsc.frequency.exponentialRampToValueAtTime(p.freq * 0.55, t0 + p.dur);
      chopGain.gain.setValueAtTime(0.001, t0);
      chopGain.gain.linearRampToValueAtTime(baseAmp * p.amp * 0.25, t0 + 0.006);
      chopGain.gain.exponentialRampToValueAtTime(0.0001, t0 + p.dur);

      chopOsc.connect(chopGain);
      chopGain.connect(out);
      chopOsc.start(t0);
      chopOsc.stop(t0 + p.dur + 0.004);
    });
  }

  function playTurboBackfire() {
    const volScale = getMasterGainScale();
    if (volScale <= 0.01) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const out = getOutputNode();

    turboBoost = 0;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);

    gain.gain.setValueAtTime(0.22 * volScale, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.13);

    if (noiseBuffer) {
      const crackleSrc = ctx.createBufferSource();
      crackleSrc.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.Q.value = 1.6;

      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.18 * volScale, now);
      cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      crackleSrc.connect(filter);
      filter.connect(cGain);
      cGain.connect(out);
      crackleSrc.start(now, 0.4, 0.1);
    }
  }

  function playTurboLaunchGo() {
    const volScale = getMasterGainScale();
    if (volScale <= 0.01) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const out = getOutputNode();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(5400, now + 0.24);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12 * volScale, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.3);

    if (noiseBuffer) {
      const whooshSrc = ctx.createBufferSource();
      whooshSrc.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500, now);
      filter.frequency.exponentialRampToValueAtTime(4200, now + 0.25);
      filter.Q.value = 2.4;

      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.16 * volScale, now);
      wGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      whooshSrc.connect(filter);
      filter.connect(wGain);
      wGain.connect(out);
      whooshSrc.start(now, 0.05, 0.3);
    }
  }

  function normChar(ch) {
    if (!ch) return '';
    if (ch === '\u00A0' || ch === ' ' || ch === '\t' || ch === '\n') return ' ';
    return ch;
  }

  // ========================================================================
  // 1. CLEAN TELEMETRY HUD SIMPLIFIER
  // ========================================================================
  function simplifyTelemetryHUD() {
    if (!window.location.pathname.includes('race')) return;
    const allEls = Array.from(document.querySelectorAll('div, section'));
    const wpmLabel = allEls.find(
      (el) => el.children.length === 0 && (el.textContent || '').trim().toUpperCase() === 'SPEED (WPM)'
    );
    if (!wpmLabel) return;

    let tile = wpmLabel.parentElement;
    while (tile && tile.parentElement && tile.parentElement.children.length < 4) {
      tile = tile.parentElement;
    }
    const row = tile ? tile.parentElement : null;
    if (!row || row.children.length < 4) return;

    row.classList.add('tdr-clean-telemetry-row');
    Array.from(row.children).forEach((child) => {
      child.classList.add('tdr-clean-stat-tile');
    });
  }

  // ========================================================================
  // 2. RED LIGHT -> GREEN LIGHT STARTING SIGNAL
  // ========================================================================
  function setStartingLightState(state) {
    const gantry = document.querySelector('.tdr-tree-gantry');
    const redTop = document.getElementById('tdr-red-only');
    const greenTop = document.getElementById('tdr-green-only');
    const badge = document.getElementById('tdr-tree-badge');

    const trackOverlay = document.getElementById('tdr-track-signal-overlay');
    const redTrack = document.getElementById('tdr-track-red');
    const greenTrack = document.getElementById('tdr-track-green');
    const trackLabel = document.getElementById('tdr-track-signal-label');

    const inputEl = document.querySelector('input[type="text"], textarea');

    if (state === 'RED') {
      isStagingLocked = true;
      turboBoost = 0;
      if (hideTrackOverlayTimer) clearTimeout(hideTrackOverlayTimer);

      if (gantry) gantry.classList.remove('is-go');
      if (redTop) redTop.classList.add('active');
      if (greenTop) greenTop.classList.remove('active');
      if (badge) {
        badge.classList.remove('go');
        badge.textContent = '🔴 ไฟแดง — เตรียมออกตัว';
      }

      if (trackOverlay) {
        trackOverlay.classList.remove('is-go', 'is-hidden');
      }
      if (redTrack) redTrack.classList.add('active');
      if (greenTrack) greenTrack.classList.remove('active');
      if (trackLabel) trackLabel.textContent = '🔴 รอสัญญาณไฟเขียว...';

      if (inputEl) {
        inputEl.readOnly = true;
      }
      updateDirectTypingUI();
    } else if (state === 'GO') {
      if (!isStagingLocked && greenTop && greenTop.classList.contains('active')) return;
      isStagingLocked = false;

      if (gantry) gantry.classList.add('is-go');
      if (redTop) redTop.classList.remove('active');
      if (greenTop) greenTop.classList.add('active');
      if (badge) {
        badge.classList.add('go');
        badge.textContent = '🟢 ออกตัว! GO!';
      }

      if (trackOverlay) {
        trackOverlay.classList.add('is-go');
        trackOverlay.classList.remove('is-hidden');
      }
      if (redTrack) redTrack.classList.remove('active');
      if (greenTrack) greenTrack.classList.add('active');
      if (trackLabel) trackLabel.textContent = '🟢 ออกตัว! GO!';

      playTurboLaunchGo();

      if (inputEl) {
        inputEl.readOnly = false;
        inputEl.focus({ preventScroll: true });
      }
      updateDirectTypingUI();

      if (hideTrackOverlayTimer) clearTimeout(hideTrackOverlayTimer);
      hideTrackOverlayTimer = setTimeout(() => {
        if (trackOverlay) trackOverlay.classList.add('is-hidden');
      }, 1100);
    }
  }

  window.tdrOnNativeCountdown = function (token) {
    if (stagingFallbackTimer) {
      clearTimeout(stagingFallbackTimer);
      stagingFallbackTimer = null;
    }
    if (token === '3' || token === '2' || token === '1') {
      setStartingLightState('RED');
    } else if (token === 'GO!' || token === 'GO') {
      setStartingLightState('GO');
    }
  };

  function injectStartingLightsUI() {
    if (!window.location.pathname.includes('race')) return;
    const canvas = document.querySelector('canvas');
    if (!canvas || !canvas.parentElement) return;

    if (!document.querySelector('.tdr-tree-gantry')) {
      const gantry = document.createElement('div');
      gantry.className = 'tdr-tree-gantry';
      gantry.innerHTML = `
        <div class="tdr-tree-title">
          <span>🏁 สัญญาณไฟปล่อยตัว</span>
        </div>
        <div class="tdr-lights-bank">
          <div class="tdr-bulb red active" id="tdr-red-only">STOP</div>
          <div class="tdr-bulb green" id="tdr-green-only">GO</div>
        </div>
        <div class="tdr-tree-status">
          <span class="tdr-tree-badge" id="tdr-tree-badge">🔴 ไฟแดง — เตรียมออกตัว</span>
        </div>
      `;
      canvas.parentElement.insertBefore(gantry, canvas);
    }

    if (!document.getElementById('tdr-track-signal-overlay')) {
      const wrap = document.createElement('div');
      wrap.className = 'tdr-canvas-wrap';
      canvas.parentNode.insertBefore(wrap, canvas);
      wrap.appendChild(canvas);

      const overlay = document.createElement('div');
      overlay.className = 'tdr-track-signal-overlay';
      overlay.id = 'tdr-track-signal-overlay';
      overlay.innerHTML = `
        <div class="tdr-track-signal-lights">
          <div class="tdr-bulb red active" id="tdr-track-red" style="width:36px; height:36px;">STOP</div>
          <div class="tdr-bulb green" id="tdr-track-green" style="width:36px; height:36px;">GO</div>
        </div>
        <div class="tdr-track-signal-label" id="tdr-track-signal-label">🔴 รอสัญญาณไฟเขียว...</div>
      `;
      wrap.appendChild(overlay);
    }

    setStartingLightState('RED');

    if (stagingFallbackTimer) clearTimeout(stagingFallbackTimer);
    stagingFallbackTimer = setTimeout(() => {
      if (isStagingLocked) setStartingLightState('GO');
    }, 3200);
  }

  // ========================================================================
  // 3. SAFE INPUT REMOVAL & 1-TO-1 BACKSPACE TYPO SYNCHRONIZATION
  // ========================================================================
  function hideOnlyInputBoxSafely(inputEl) {
    if (!inputEl || inputEl.dataset.tdrInputSafelyHidden === '1') return;
    inputEl.dataset.tdrInputSafelyHidden = '1';

    inputEl.classList.add('tdr-hidden-race-input');

    const p = inputEl.parentElement;
    if (
      p &&
      p !== document.body &&
      p.querySelectorAll('span, button, select, canvas').length === 0 &&
      (p.textContent || '').trim().length < 45
    ) {
      p.classList.add('tdr-collapsed-input-only-box');
    }
  }

  function isGreenColor(rgbStr) {
    const m = String(rgbStr || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!m) return false;
    const r = Number(m[1]);
    const g = Number(m[2]);
    return g > r + 25 && g > 110;
  }

  function isRedColor(rgbStr) {
    const m = String(rgbStr || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!m) return false;
    const r = Number(m[1]);
    const g = Number(m[2]);
    return r > g + 35 && r > 130;
  }

  function findPromptTextElement() {
    const direct = document.querySelector('#prompt-text, .prompt-text, .typing-text');
    if (direct && direct.querySelectorAll('span').length > 0) return direct;

    const candidates = Array.from(document.querySelectorAll('div, p, pre')).filter((el) => {
      if (el.closest('.tdr-mt-toolbar') || el.closest('.tdr-mt-footer')) return false;
      const leafSpans = Array.from(el.querySelectorAll('span')).filter(
        (s) => s.children.length === 0 && Array.from(s.textContent || '').length === 1
      );
      return leafSpans.length >= 10;
    });

    candidates.sort((a, b) => a.innerHTML.length - b.innerHTML.length);
    return candidates[0] || null;
  }

  function getPromptLeafSpans() {
    const promptEl = findPromptTextElement();
    if (!promptEl) return [];
    return Array.from(promptEl.querySelectorAll('span')).filter(
      (s) => s.children.length === 0 && Array.from(s.textContent || '').length === 1
    );
  }

  function normalizePromptSpacesForWrapping(promptEl) {
    if (!promptEl) return;
    const spans = promptEl.querySelectorAll('span');
    for (let i = 0; i < spans.length; i++) {
      const sp = spans[i];
      if (sp.children.length === 0 && sp.textContent === '\u00A0') {
        sp.textContent = ' ';
      }
    }
  }

  // Force-replace displayed prompt with a fresh unseen text if native Restart cached the same one!
  function replaceDisplayedPromptWithFresh() {
    const promptEl = findPromptTextElement();
    if (!promptEl) return;
    const currentText = (promptEl.textContent || '').replace(/\u00A0/g, ' ').trim();
    const prefs = window.tdrGetActivePrefs
      ? window.tdrGetActivePrefs()
      : { lang: 'en', diff: 'normal', dist: 'medium' };
    const freshText = window.tdrPickPrompt
      ? window.tdrPickPrompt(prefs.lang, prefs.diff, prefs.dist, currentText)
      : '';
    if (!freshText || freshText === currentText) return;

    const chars = Array.from(freshText);
    promptEl.innerHTML = chars
      .map((ch, idx) => `<span class="${idx === 0 ? 'current' : ''}">${ch}</span>`)
      .join('');
    window.__tdrCurrentPromptText = freshText;
  }

  function getCompletedSpanCount(leafSpans) {
    let count = 0;
    for (let i = 0; i < leafSpans.length; i++) {
      const sp = leafSpans[i];
      const cls = (sp.className || '').toLowerCase();
      const style = window.getComputedStyle(sp);
      const completed =
        cls.includes('correct') ||
        cls.includes('done') ||
        cls.includes('typed') ||
        cls.includes('passed') ||
        isGreenColor(style.color);

      if (completed) {
        count++;
      } else {
        break;
      }
    }
    return count;
  }

  function getCurrentTargetSpan() {
    const leafSpans = getPromptLeafSpans();
    if (leafSpans.length === 0) return null;

    for (let i = 0; i < leafSpans.length; i++) {
      const cls = (leafSpans[i].className || '').toLowerCase();
      if (cls.includes('current') || cls.includes('active') || cls.includes('cursor')) {
        return leafSpans[i];
      }
    }

    const doneCount = getCompletedSpanCount(leafSpans);
    return doneCount < leafSpans.length ? leafSpans[doneCount] : null;
  }

  function getExpectedNextChar() {
    const targetSpan = getCurrentTargetSpan();
    if (targetSpan) {
      return normChar(targetSpan.textContent);
    }

    const promptEl = findPromptTextElement();
    const rawPrompt = (promptEl && promptEl.textContent) || window.__tdrCurrentPromptText || '';
    if (rawPrompt) {
      const chars = Array.from(rawPrompt);
      const idx = Array.from(correctTextBuffer).length;
      return idx < chars.length ? normChar(chars[idx]) : '';
    }

    return null;
  }

  function hasNativeErrorInPrompt() {
    const leafSpans = getPromptLeafSpans();
    for (let i = 0; i < leafSpans.length; i++) {
      const sp = leafSpans[i];
      const cls = (sp.className || '').toLowerCase();
      if (cls.includes('incorrect') || cls.includes('wrong') || cls.includes('error')) {
        return true;
      }
      const style = window.getComputedStyle(sp);
      if (isRedColor(style.color)) return true;
    }
    return false;
  }

  function syncBufferFromGreenSpans() {
    const leafSpans = getPromptLeafSpans();
    if (leafSpans.length === 0) return;
    const doneCount = getCompletedSpanCount(leafSpans);
    let greenChars = '';
    for (let i = 0; i < doneCount; i++) {
      greenChars += normChar(leafSpans[i].textContent);
    }
    correctTextBuffer = greenChars;
  }

  function trimNativeInputToValidOnly() {
    if (isSyncingNativeInput) return;
    const inputEl = document.querySelector('input[type="text"], textarea');
    if (!inputEl) return;

    const leafSpans = getPromptLeafSpans();
    const doneCount = getCompletedSpanCount(leafSpans);
    const valChars = Array.from(inputEl.value || '');

    if (valChars.length > doneCount) {
      if (wrongInputBuffer.length === 0) {
        const extra = valChars.slice(doneCount).join('');
        if (extra) wrongInputBuffer = extra;
      }
      isSyncingNativeInput = true;
      inputEl.value = valChars.slice(0, doneCount).join('');
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      isSyncingNativeInput = false;
    }
  }

  function triggerTypoShake() {
    const promptEl = findPromptTextElement();
    if (promptEl) {
      promptEl.classList.remove('tdr-shake');
      void promptEl.offsetWidth;
      promptEl.classList.add('tdr-shake');
    }
    playTurboBackfire();
  }

  function updateDirectTypingUI() {
    const statusPill = document.getElementById('tdr-direct-status-pill');

    if (lastActiveSpan) {
      lastActiveSpan.classList.remove('tdr-active-char', 'tdr-active-char-error');
      lastActiveSpan.removeAttribute('data-wrong');
      lastActiveSpan = null;
    }

    const wrongCount = Array.from(wrongInputBuffer).length;
    const targetSpan = getCurrentTargetSpan();

    if (targetSpan) {
      lastActiveSpan = targetSpan;
      if (wrongCount > 0 && !isStagingLocked) {
        const wrongDisplay = wrongInputBuffer.replace(/ /g, '␣');
        targetSpan.setAttribute('data-wrong', wrongDisplay);
        targetSpan.classList.add('tdr-active-char-error');
      } else {
        targetSpan.classList.add('tdr-active-char');
      }
    }

    if (isStagingLocked) {
      if (statusPill) {
        statusPill.className = 'tdr-direct-status-pill is-staging';
        statusPill.textContent = '🔴 รอสัญญาณไฟเขียว...';
      }
      return;
    }

    if (wrongCount > 0) {
      const wrongDisplay = wrongInputBuffer.replace(/ /g, '␣');
      if (statusPill) {
        statusPill.className = 'tdr-direct-status-pill is-error';
        statusPill.textContent = `❌ พิมพ์ผิด (${wrongDisplay}) — กด Backspace ${wrongCount} ครั้งเพื่อลบ`;
      }
      return;
    }

    if (statusPill) {
      statusPill.className = 'tdr-direct-status-pill';
      statusPill.textContent = '';
    }
  }

  function processCharacterAttempt(rawTypedChar, eventObj) {
    if (isStagingLocked) {
      if (eventObj) {
        eventObj.preventDefault();
        eventObj.stopImmediatePropagation();
      }
      return false;
    }

    const typedChar = normChar(rawTypedChar);

    if (Array.from(wrongInputBuffer).length > 0) {
      if (Array.from(wrongInputBuffer).length < 15) {
        wrongInputBuffer += typedChar;
      }
      if (eventObj) {
        eventObj.preventDefault();
        eventObj.stopImmediatePropagation();
      }
      setTimeout(trimNativeInputToValidOnly, 0);
      triggerTypoShake();
      updateDirectTypingUI();
      return false;
    }

    const expectedChar = getExpectedNextChar();
    if (expectedChar !== null && expectedChar !== '' && typedChar !== expectedChar) {
      wrongInputBuffer = typedChar;
      if (eventObj) {
        eventObj.preventDefault();
        eventObj.stopImmediatePropagation();
      }
      setTimeout(trimNativeInputToValidOnly, 0);
      triggerTypoShake();
      updateDirectTypingUI();
      return false;
    }

    if (typedChar === ' ') {
      playTurboBlowOffValve();
    } else {
      playTurboKeySpool();
    }

    correctTextBuffer += typedChar;
    updateDirectTypingUI();
    setTimeout(() => {
      syncBufferFromGreenSpans();
      updateDirectTypingUI();
    }, 15);
    return true;
  }

  window.addEventListener(
    'beforeinput',
    (e) => {
      if (!window.location.pathname.includes('race')) return;
      if (isSyncingNativeInput) return;
      if (isStagingLocked || Array.from(wrongInputBuffer).length > 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );

  window.addEventListener(
    'input',
    () => {
      if (!window.location.pathname.includes('race')) return;
      if (isSyncingNativeInput) return;
      if (Array.from(wrongInputBuffer).length > 0 || hasNativeErrorInPrompt()) {
        trimNativeInputToValidOnly();
        updateDirectTypingUI();
      }
    },
    true
  );

  window.addEventListener(
    'keydown',
    (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      if (window.location.pathname.includes('race') && !isStagingLocked) {
        const inputEl = document.querySelector('input[type="text"], textarea');
        if (inputEl && document.activeElement !== inputEl && !e.target.closest('.tdr-dropdown')) {
          inputEl.focus({ preventScroll: true });
        }
      }

      if (isStagingLocked) {
        if (e.key.length === 1 || e.key === 'Backspace' || e.code === 'Space') {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
        return;
      }

      if (e.key === 'Backspace') {
        const wrongChars = Array.from(wrongInputBuffer);
        if (wrongChars.length > 0) {
          wrongChars.pop();
          wrongInputBuffer = wrongChars.join('');
          e.preventDefault();
          e.stopImmediatePropagation();
          trimNativeInputToValidOnly();
          updateDirectTypingUI();
          return;
        }
        if (correctTextBuffer.length > 0) {
          const chars = Array.from(correctTextBuffer);
          chars.pop();
          correctTextBuffer = chars.join('');
          setTimeout(() => {
            syncBufferFromGreenSpans();
            updateDirectTypingUI();
          }, 20);
        }
        return;
      }

      if (Array.from(wrongInputBuffer).length > 0) {
        if (e.key.length === 1 || e.code === 'Space' || e.key === 'Enter' || e.key === 'Tab') {
          const ch = e.code === 'Space' ? ' ' : e.key.length === 1 ? e.key : '';
          if (ch && Array.from(wrongInputBuffer).length < 15) {
            wrongInputBuffer += ch;
          }
          e.preventDefault();
          e.stopImmediatePropagation();
          setTimeout(trimNativeInputToValidOnly, 0);
          triggerTypoShake();
          updateDirectTypingUI();
        }
        return;
      }

      if (e.code === 'Space' || e.key === ' ') {
        processCharacterAttempt(' ', e);
        return;
      }

      if (e.key.length === 1 && e.key !== 'Process') {
        processCharacterAttempt(e.key, e);
      }
    },
    true
  );

  window.addEventListener(
    'compositionend',
    (e) => {
      if (isStagingLocked) return;
      const data = e.data || '';
      if (!data) return;
      for (const ch of Array.from(data)) {
        const ok = processCharacterAttempt(ch, null);
        if (!ok) break;
      }
      setTimeout(trimNativeInputToValidOnly, 0);
    },
    true
  );

  // ========================================================================
  // 4. CO-OP LOBBY LANGUAGE SELECTOR
  // ========================================================================
  window.tdrSyncLobbyLangUI = function (lang) {
    document.querySelectorAll('[data-coop-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.coopLang === lang);
    });
  };

  function injectCoopLobbyLanguageSelector() {
    const pathLower = window.location.pathname.toLowerCase();
    const searchLower = window.location.search.toLowerCase();

    const isLobbyContext =
      pathLower.includes('create') ||
      pathLower.includes('lobby') ||
      pathLower.includes('room') ||
      pathLower.includes('join') ||
      searchLower.includes('mode=coop') ||
      searchLower.includes('mode=multi') ||
      searchLower.includes('room=');

    if (!isLobbyContext) return;
    if (document.querySelector('.tdr-coop-lang-card')) return;

    const actionBtn = Array.from(document.querySelectorAll('button, a')).find((el) => {
      const txt = (el.textContent || '').trim().toLowerCase();
      return (
        txt.includes('create room') ||
        txt.includes('start race') ||
        txt.includes('start match') ||
        txt.includes('ready') ||
        txt.includes('สร้างห้อง') ||
        txt.includes('เริ่มแข่ง')
      );
    });

    const hostContainer = actionBtn
      ? actionBtn.closest('form, .card, .panel, section, div[class]') || actionBtn.parentElement
      : document.querySelector('main, .container, form');

    if (!hostContainer) return;

    const currentCoopLang =
      new URLSearchParams(window.location.search).get('lang') ||
      localStorage.getItem('tdr_coop_lang') ||
      'en';

    localStorage.setItem('tdr_coop_lang', currentCoopLang);
    sessionStorage.setItem('tdr_pref_lang', currentCoopLang);

    const card = document.createElement('div');
    card.className = 'tdr-coop-lang-card';
    card.innerHTML = `
      <div class="tdr-coop-lang-title">
        <strong>🌐 ภาษาที่ใช้แข่งในห้อง Co-op (Lobby Language)</strong>
        <span>เลือกภาษาของโจทย์พิมพ์สำหรับผู้เล่นทุกคนในห้องนี้</span>
      </div>
      <div class="tdr-quick-group">
        <button type="button" class="tdr-pill-btn ${currentCoopLang === 'en' ? 'active' : ''}" data-coop-lang="en">
          🇬🇧 English
        </button>
        <button type="button" class="tdr-pill-btn ${currentCoopLang === 'th' ? 'active' : ''}" data-coop-lang="th">
          🇹🇭 ภาษาไทย
        </button>
      </div>
    `;

    if (actionBtn && actionBtn.parentElement) {
      actionBtn.parentElement.insertBefore(card, actionBtn);
    } else {
      hostContainer.prepend(card);
    }

    card.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target.closest('[data-coop-lang]');
      if (!btn) return;
      const chosen = btn.dataset.coopLang;

      localStorage.setItem('tdr_coop_lang', chosen);
      sessionStorage.setItem('tdr_pref_lang', chosen);
      window.tdrSyncLobbyLangUI(chosen);

      document.querySelectorAll('select[name*="lang"], input[name*="lang"]').forEach((field) => {
        field.value = chosen;
        field.dispatchEvent(new Event('change', { bubbles: true }));
      });

      const sock = window.__tdrActiveSocket;
      if (sock && typeof sock.emit === 'function') {
        const roomCode = new URLSearchParams(window.location.search).get('room') || '';
        sock.emit('tdr:set_room_lang', { room: roomCode, lang: chosen, language: chosen });
        sock.emit('update_room_settings', { room: roomCode, lang: chosen, language: chosen });
      }

      if (window.location.pathname.includes('race')) {
        const params = new URLSearchParams(window.location.search);
        params.set('lang', chosen);
        params.set('language', chosen);
        window.location.search = params.toString();
      }
    });
  }

  // ========================================================================
  // 5. MONKEYTYPE-STYLE BORDERLESS PROMPT STAGE & CONTROLS
  // ========================================================================
  function setupMonkeytypeStage() {
    if (!window.location.pathname.includes('race')) return;
    simplifyTelemetryHUD();

    const inputEl = document.querySelector('input[type="text"], textarea');
    if (inputEl) {
      hideOnlyInputBoxSafely(inputEl);
    }

    const promptEl = findPromptTextElement();
    if (!promptEl) return;

    normalizePromptSpacesForWrapping(promptEl);

    if (!promptEl.classList.contains('tdr-prompt-surface')) {
      promptEl.classList.add('tdr-prompt-surface');
    }

    let stage = promptEl.parentElement;
    while (stage && stage.parentElement && stage.parentElement !== document.body) {
      if (stage.parentElement.querySelector('canvas, .tdr-clean-telemetry-row')) {
        break;
      }
      stage = stage.parentElement;
    }

    if (stage && !stage.classList.contains('tdr-monkeytype-stage')) {
      stage.classList.add('tdr-monkeytype-stage');
    }

    if (stage && !stage.dataset.tdrStageClickable) {
      stage.dataset.tdrStageClickable = '1';
      stage.addEventListener('click', (e) => {
        if (e.target.closest('.tdr-mt-toolbar') || e.target.closest('.tdr-dropdown') || e.target.closest('button')) return;
        const hiddenInput = document.querySelector('input[type="text"], textarea');
        if (hiddenInput && !isStagingLocked) {
          hiddenInput.focus({ preventScroll: true });
        }
      });
    }

    updateDirectTypingUI();

    if (document.querySelector('.tdr-mt-toolbar')) {
      return;
    }

    const prefs = window.tdrGetActivePrefs
      ? window.tdrGetActivePrefs()
      : { lang: 'en', diff: 'normal', dist: 'medium' };

    const DIFF_LABELS = {
      easy: 'ระดับ: ง่าย',
      normal: 'ระดับ: ปานกลาง',
      hard: 'ระดับ: ยาก'
    };

    const DIST_LABELS = {
      short: 'ระยะ: สั้น',
      medium: 'ระยะ: กลาง',
      long: 'ระยะ: ยาว'
    };

    const toolbar = document.createElement('div');
    toolbar.className = 'tdr-mt-toolbar';
    toolbar.innerHTML = `
      <button type="button" class="tdr-pill-btn ${prefs.lang === 'en' ? 'active' : ''}" data-action="lang-en">
        🌐 english
      </button>
      <button type="button" class="tdr-pill-btn ${prefs.lang === 'th' ? 'active' : ''}" data-action="lang-th">
        🇹🇭 ภาษาไทย
      </button>
      <span class="tdr-mt-sep"></span>
      <div class="tdr-dropdown" id="tdr-diff-dropdown">
        <button type="button" class="tdr-dropdown-trigger" data-dropdown-toggle="tdr-diff-dropdown">
          <span id="tdr-diff-label">${DIFF_LABELS[prefs.diff] || DIFF_LABELS.normal}</span>
          <span>▾</span>
        </button>
        <div class="tdr-dropdown-menu">
          <button type="button" class="tdr-dropdown-item ${prefs.diff === 'easy' ? 'selected' : ''}" data-set-diff="easy">
            <span>ระดับ: ง่าย (Easy)</span>${prefs.diff === 'easy' ? '<span>✓</span>' : ''}
          </button>
          <button type="button" class="tdr-dropdown-item ${prefs.diff === 'normal' ? 'selected' : ''}" data-set-diff="normal">
            <span>ระดับ: ปานกลาง (Normal)</span>${prefs.diff === 'normal' ? '<span>✓</span>' : ''}
          </button>
          <button type="button" class="tdr-dropdown-item ${prefs.diff === 'hard' ? 'selected' : ''}" data-set-diff="hard">
            <span>ระดับ: ยาก (Hard)</span>${prefs.diff === 'hard' ? '<span>✓</span>' : ''}
          </button>
        </div>
      </div>

      <div class="tdr-dropdown" id="tdr-dist-dropdown">
        <button type="button" class="tdr-dropdown-trigger" data-dropdown-toggle="tdr-dist-dropdown">
          <span id="tdr-dist-label">${DIST_LABELS[prefs.dist] || DIST_LABELS.medium}</span>
          <span>▾</span>
        </button>
        <div class="tdr-dropdown-menu">
          <button type="button" class="tdr-dropdown-item ${prefs.dist === 'short' ? 'selected' : ''}" data-set-dist="short">
            <span>ระยะ: สั้น (Short)</span>${prefs.dist === 'short' ? '<span>✓</span>' : ''}
          </button>
          <button type="button" class="tdr-dropdown-item ${prefs.dist === 'medium' ? 'selected' : ''}" data-set-dist="medium">
            <span>ระยะ: กลาง (Medium)</span>${prefs.dist === 'medium' ? '<span>✓</span>' : ''}
          </button>
          <button type="button" class="tdr-dropdown-item ${prefs.dist === 'long' ? 'selected' : ''}" data-set-dist="long">
            <span>ระยะ: ยาว (Long)</span>${prefs.dist === 'long' ? '<span>✓</span>' : ''}
          </button>
        </div>
      </div>

      <span class="tdr-mt-sep"></span>
      <button type="button" class="tdr-pill-btn ${turboSoundEnabled ? 'turbo-on' : ''}" id="tdr-turbo-sfx-btn" data-action="toggle-turbo-sfx">
        ${turboSoundEnabled ? '🏎️ เสียงเทอร์โบ: เปิด' : '🔇 เสียงเทอร์โบ: ปิด'}
      </button>
      <button type="button" class="tdr-pill-btn bov-mode" id="tdr-bov-style-btn" data-action="cycle-bov-style" title="คลิกเพื่อเปลี่ยนเสียงโบออฟวาล์ว">
        ${BOV_LABELS[bovStyle]}
      </button>
    `;

    const footer = document.createElement('div');
    footer.className = 'tdr-mt-footer';
    footer.innerHTML = `
      <button type="button" class="tdr-mt-restart-icon" data-action="new-word" title="สุ่มคำใหม่ (Restart)">
        ↻
      </button>
      <span class="tdr-direct-status-pill is-staging" id="tdr-direct-status-pill">🔴 รอสัญญาณไฟเขียว...</span>
    `;

    promptEl.parentNode.insertBefore(toolbar, promptEl);
    promptEl.parentNode.appendChild(footer);

    function navigateWithParams(updates) {
      const nextParams = new URLSearchParams(window.location.search);
      if (!nextParams.has('mode')) nextParams.set('mode', 'solo');

      const nextLang = updates.lang || prefs.lang;
      const nextDiff = updates.diff || prefs.diff;
      const nextDist = updates.dist || prefs.dist;

      sessionStorage.setItem('tdr_pref_lang', nextLang);
      sessionStorage.setItem('tdr_pref_diff', nextDiff);
      sessionStorage.setItem('tdr_pref_dist', nextDist);
      if (prefs.isCoop) localStorage.setItem('tdr_coop_lang', nextLang);

      nextParams.set('lang', nextLang);
      nextParams.set('language', nextLang);
      nextParams.set('diff', nextDiff);
      nextParams.set('difficulty', nextDiff);
      nextParams.set('dist', nextDist);
      nextParams.set('distance', nextDist);

      window.location.search = nextParams.toString();
    }

    function closeAllDropdowns() {
      toolbar.querySelectorAll('.tdr-dropdown.open').forEach((d) => d.classList.remove('open'));
    }

    function triggerFreshRestart() {
      const prevPromptEl = findPromptTextElement();
      const prevText = prevPromptEl ? (prevPromptEl.textContent || '').replace(/\u00A0/g, ' ').trim() : '';

      correctTextBuffer = '';
      wrongInputBuffer = '';
      turboBoost = 0;
      updateDirectTypingUI();

      const restartBtn = Array.from(document.querySelectorAll('button')).find(
        (b) => b.textContent && b.textContent.trim().toLowerCase() === 'restart'
      );
      if (restartBtn) {
        restartBtn.click();
        setStartingLightState('RED');

        // Verify after native click whether the prompt actually changed; if native kept the same prompt, swap in a brand-new shuffled one!
        setTimeout(() => {
          const afterPromptEl = findPromptTextElement();
          const afterText = afterPromptEl ? (afterPromptEl.textContent || '').replace(/\u00A0/g, ' ').trim() : '';
          if (afterText && afterText === prevText) {
            replaceDisplayedPromptWithFresh();
            updateDirectTypingUI();
          }
        }, 120);
      } else {
        window.location.reload();
      }
    }

    function handleControlClick(e) {
      e.stopPropagation();

      const toggleBtn = e.target.closest('[data-dropdown-toggle]');
      if (toggleBtn) {
        const targetId = toggleBtn.dataset.dropdownToggle;
        const targetEl = document.getElementById(targetId);
        const wasOpen = targetEl && targetEl.classList.contains('open');
        closeAllDropdowns();
        if (targetEl && !wasOpen) {
          targetEl.classList.add('open');
        }
        return;
      }

      const diffItem = e.target.closest('[data-set-diff]');
      if (diffItem) {
        const val = diffItem.dataset.setDiff;
        const lbl = document.getElementById('tdr-diff-label');
        if (lbl) lbl.textContent = DIFF_LABELS[val];
        closeAllDropdowns();
        navigateWithParams({ diff: val });
        return;
      }

      const distItem = e.target.closest('[data-set-dist]');
      if (distItem) {
        const val = distItem.dataset.setDist;
        const lbl = document.getElementById('tdr-dist-label');
        if (lbl) lbl.textContent = DIST_LABELS[val];
        closeAllDropdowns();
        navigateWithParams({ dist: val });
        return;
      }

      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      closeAllDropdowns();

      if (action === 'toggle-turbo-sfx') {
        turboSoundEnabled = !turboSoundEnabled;
        localStorage.setItem('tdr_turbo_sfx', turboSoundEnabled ? '1' : '0');
        btn.classList.toggle('turbo-on', turboSoundEnabled);
        btn.textContent = turboSoundEnabled ? '🏎️ เสียงเทอร์โบ: เปิด' : '🔇 เสียงเทอร์โบ: ปิด';
        if (turboSoundEnabled) {
          playTurboBlowOffValve(0.95);
        }
        return;
      }

      if (action === 'cycle-bov-style') {
        const nextIdx = (BOV_STYLES.indexOf(bovStyle) + 1) % BOV_STYLES.length;
        bovStyle = BOV_STYLES[nextIdx];
        localStorage.setItem('tdr_bov_style', bovStyle);
        btn.textContent = BOV_LABELS[bovStyle];
        if (!turboSoundEnabled) {
          turboSoundEnabled = true;
          localStorage.setItem('tdr_turbo_sfx', '1');
          const turboBtn = document.getElementById('tdr-turbo-sfx-btn');
          if (turboBtn) {
            turboBtn.classList.add('turbo-on');
            turboBtn.textContent = '🏎️ เสียงเทอร์โบ: เปิด';
          }
        }
        playTurboBlowOffValve(0.95);
        return;
      }

      if (action === 'lang-en') {
        navigateWithParams({ lang: 'en' });
      } else if (action === 'lang-th') {
        navigateWithParams({ lang: 'th' });
      } else if (action === 'new-word') {
        triggerFreshRestart();
      }
    }

    toolbar.addEventListener('click', handleControlClick);
    footer.addEventListener('click', handleControlClick);

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.tdr-dropdown')) {
        closeAllDropdowns();
      }
    });

    const nativeRestart = Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent && b.textContent.trim().toLowerCase() === 'restart'
    );
    if (nativeRestart && !nativeRestart.dataset.tdrHooked) {
      nativeRestart.dataset.tdrHooked = '1';
      nativeRestart.addEventListener('click', () => {
        const prevPromptEl = findPromptTextElement();
        const prevText = prevPromptEl ? (prevPromptEl.textContent || '').replace(/\u00A0/g, ' ').trim() : '';

        correctTextBuffer = '';
        wrongInputBuffer = '';
        turboBoost = 0;
        setStartingLightState('RED');

        setTimeout(() => {
          const afterPromptEl = findPromptTextElement();
          const afterText = afterPromptEl ? (afterPromptEl.textContent || '').replace(/\u00A0/g, ' ').trim() : '';
          if (afterText && afterText === prevText) {
            replaceDisplayedPromptWithFresh();
            updateDirectTypingUI();
          }
        }, 120);
      });
    }

    document.querySelectorAll('button, a').forEach((el) => {
      const txt = (el.textContent || '').trim();
      if ((txt === 'ไทย' || txt === 'TH') && !el.dataset.tdrLangHooked && !el.closest('.tdr-mt-toolbar')) {
        el.dataset.tdrLangHooked = '1';
        el.addEventListener('click', (ev) => {
          ev.preventDefault();
          navigateWithParams({ lang: 'th' });
        });
      } else if ((txt === 'EN' || txt === 'English') && !el.dataset.tdrLangHooked && !el.closest('.tdr-mt-toolbar')) {
        el.dataset.tdrLangHooked = '1';
        el.addEventListener('click', (ev) => {
          ev.preventDefault();
          navigateWithParams({ lang: 'en' });
        });
      }
    });

    updateDirectTypingUI();
  }

  let scheduledFrame = false;
  const observer = new MutationObserver(() => {
    if (scheduledFrame) return;
    scheduledFrame = true;
    requestAnimationFrame(() => {
      scheduledFrame = false;
      setupMonkeytypeStage();
      injectCoopLobbyLanguageSelector();
    });
  });

  window.addEventListener('DOMContentLoaded', () => {
    simplifyTelemetryHUD();
    setupMonkeytypeStage();
    injectStartingLightsUI();
    injectCoopLobbyLanguageSelector();
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
