(function () {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode') === 'multiplayer' ? 'multiplayer' : 'solo';
  const roomCode = (params.get('code') || '').toUpperCase();
  const soloLang = params.get('lang') === 'th' ? 'th' : 'en';
  const soloDiff = ['easy', 'normal', 'hard'].includes(params.get('diff')) ? params.get('diff') : 'normal';
  const soloDist = ['short', 'medium', 'long'].includes(params.get('dist')) ? params.get('dist') : 'medium';

  let guest = null;
  let dragEngine = null;
  let typingEngine = null;
  let socket = null;
  let raceId = null;
  let raceLanguage = soloLang;
  let isRacing = false;
  let isComposing = false;
  let telemetryTimer = null;

  const canvas = document.getElementById('raceCanvas');
  const textDisplay = document.getElementById('targetTextDisplay');
  const captureInput = document.getElementById('typingCaptureInput');
  const typingDeck = document.getElementById('typingDeck');
  const countdownOverlay = document.getElementById('countdownOverlay');
  const countdownNum = document.getElementById('countdownNumber');
  const countdownSub = document.getElementById('countdownSub');

  function renderTextDisplay() {
    if (!typingEngine || !textDisplay) return;
    const graphemes = typingEngine.graphemes;
    const idx = typingEngine.currentIndex;
    const hasErr = typingEngine.hasErrorOnCurrent;

    const html = graphemes
      .map((g, i) => {
        const safe = g === ' ' ? '&nbsp;' : window.AppUI.escapeHtml(g);
        if (i < idx) {
          return `<span class="char-span correct">${safe}</span>`;
        }
        if (i === idx) {
          return `<span class="char-span current${hasErr ? ' wrong' : ''}" id="activeCharSpan">${safe}</span>`;
        }
        return `<span class="char-span pending">${safe}</span>`;
      })
      .join('');

    textDisplay.innerHTML = html;
  }

  function updateMetricsHUD() {
    if (!typingEngine) return;
    const m = typingEngine.getMetrics(Date.now());
    const elWpm = document.getElementById('metricWpm');
    const elCpm = document.getElementById('metricCpm');
    const elAcc = document.getElementById('metricAccuracy');
    const elChars = document.getElementById('metricChars');
    const elProg = document.getElementById('metricProgress');

    if (elWpm) elWpm.textContent = Math.round(m.wpm);
    if (elCpm) elCpm.textContent = m.cpm;
    if (elAcc) elAcc.textContent = `${m.accuracy.toFixed(1)}%`;
    if (elChars) elChars.textContent = `${m.correctChars} / ${m.totalGraphemes}`;
    if (elProg) elProg.textContent = `${Math.round(m.progress * 100)}%`;
  }

  function runCountdownSequence(onGo) {
    let step = 3;
    countdownOverlay.classList.add('visible');
    countdownNum.classList.remove('go');
    countdownNum.textContent = '3';
    window.SoundEngine.playCountdownBeep(false);

    const timer = setInterval(() => {
      step -= 1;
      if (step > 0) {
        countdownNum.textContent = String(step);
        window.SoundEngine.playCountdownBeep(false);
      } else if (step === 0) {
        countdownNum.textContent = 'GO!';
        countdownNum.classList.add('go');
        window.SoundEngine.playCountdownBeep(true);
        onGo();
      } else {
        clearInterval(timer);
        countdownOverlay.classList.remove('visible');
      }
    }, 850);
  }

  function beginActiveTyping(serverStartTime = Date.now()) {
    isRacing = true;
    typingEngine.start(serverStartTime);
    dragEngine.setRaceState('RACING');
    captureInput.disabled = false;
    captureInput.value = '';
    captureInput.focus();

    if (telemetryTimer) clearInterval(telemetryTimer);
    telemetryTimer = setInterval(updateMetricsHUD, 150);
  }

  async function handleSoloCompletion() {
    if (!isRacing) return;
    isRacing = false;
    clearInterval(telemetryTimer);
    captureInput.disabled = true;
    dragEngine.setRaceState('FINISHED');
    window.SoundEngine.playFinish();

    const finalMetrics = typingEngine.getMetrics(Date.now());
    updateMetricsHUD();

    try {
      const saved = await window.ApiClient.post('/api/races/solo/finish', {
        raceId,
        elapsedMs: finalMetrics.elapsedMs,
        totalKeystrokes: finalMetrics.totalAttempts,
        maxWpm: finalMetrics.maxWpm
      });

      setTimeout(() => {
        window.location.href = `/results.html?raceId=${saved.race.race_id}&mode=solo`;
      }, 1100);
    } catch (err) {
      window.AppUI.showToast(err.message || 'Failed to save solo race result', 'error');
    }
  }

  function processTypedString(str) {
    if (!isRacing || !typingEngine || !str) return;
    const clusters = window.TypingEngine.segmentGraphemes(str);

    for (const grapheme of clusters) {
      if (typingEngine.isFinished()) break;
      const res = typingEngine.inputGrapheme(grapheme, Date.now());
      const m = res.metrics;

      if (res.accepted) {
        window.SoundEngine.playKeyCorrect();
        dragEngine.updateLocalTelemetry({
          progress: m.progress,
          instantWpm: m.instantWpm,
          averageWpm: m.wpm,
          cpm: m.cpm,
          accuracy: m.accuracy,
          didTypeCorrect: true
        });

        if (mode === 'multiplayer' && socket) {
          socket.emit('typing_input', {
            roomCode,
            action: 'char',
            grapheme
          });
        }

        if (res.finished) {
          renderTextDisplay();
          updateMetricsHUD();
          if (mode === 'solo') {
            handleSoloCompletion();
          } else {
            isRacing = false;
            captureInput.disabled = true;
            window.SoundEngine.playFinish();
          }
          return;
        }
      } else {
        window.SoundEngine.playKeyError();
        typingDeck.classList.remove('error-flash');
        void typingDeck.offsetWidth;
        typingDeck.classList.add('error-flash');

        if (mode === 'multiplayer' && socket) {
          socket.emit('typing_input', {
            roomCode,
            action: 'char',
            grapheme
          });
        }
      }
    }

    renderTextDisplay();
    updateMetricsHUD();
  }

  function bindTypingEvents() {
    typingDeck.addEventListener('click', () => {
      if (!captureInput.disabled) captureInput.focus();
    });

    captureInput.addEventListener('focus', () => typingDeck.classList.add('focused'));
    captureInput.addEventListener('blur', () => typingDeck.classList.remove('focused'));

    captureInput.addEventListener('compositionstart', () => {
      isComposing = true;
    });

    captureInput.addEventListener('compositionend', (e) => {
      isComposing = false;
      const text = e.data || captureInput.value;
      captureInput.value = '';
      processTypedString(text);
    });

    captureInput.addEventListener('input', (e) => {
      if (isComposing || e.isComposing) return;
      const val = captureInput.value;
      if (!val) return;
      captureInput.value = '';
      processTypedString(val);
    });

    captureInput.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        if (!isRacing || !typingEngine) return;
        typingEngine.backspace();
        renderTextDisplay();
        if (mode === 'multiplayer' && socket) {
          socket.emit('typing_input', { roomCode, action: 'backspace' });
        }
      }
    });
  }

  async function initSoloMode() {
    document.getElementById('raceModeBadge').textContent = 'SOLO TIME TRIAL';
    document.getElementById('soloRestartBtn').style.display = 'inline-flex';
    document.getElementById('soloRestartBtn').addEventListener('click', () => {
      window.location.reload();
    });

    const data = await window.ApiClient.post('/api/races/solo/start', {
      language: soloLang,
      difficulty: soloDiff,
      raceDistance: soloDist
    });

    raceId = data.raceId;
    raceLanguage = data.language;
    document.body.classList.toggle('lang-th', raceLanguage === 'th');

    dragEngine = new window.DragRaceEngine(canvas, {
      mode: 'solo',
      localGuestId: guest.guest_id
    });

    // Strictly 1 racer, 1 lane, zero fake opponents in Solo Mode
    dragEngine.setRacers([
      {
        guestId: guest.guest_id,
        nickname: guest.nickname,
        laneNumber: 1,
        carSlug: guest.car_slug || 'apex-gt',
        carColor: guest.selected_color || '#5B8CFF',
        progress: 0
      }
    ]);
    dragEngine.start();

    typingEngine = new window.TypingEngine(data.text, { language: data.language });
    renderTextDisplay();
    updateMetricsHUD();

    countdownSub.textContent = `${data.language.toUpperCase()} · ${data.difficulty.toUpperCase()} · ${data.raceDistance.toUpperCase()}`;
    runCountdownSequence(() => beginActiveTyping(Date.now()));
  }

  async function initMultiplayerMode() {
    if (!roomCode) {
      window.location.href = '/join-room.html';
      return;
    }

    document.getElementById('raceModeBadge').textContent = `ROOM ${roomCode}`;
    socket = window.SocketClient.connect();

    dragEngine = new window.DragRaceEngine(canvas, {
      mode: 'multiplayer',
      localGuestId: guest.guest_id
    });

    // Fetch initial room roster to draw lanes immediately
    try {
      const roomRes = await window.ApiClient.get(`/api/rooms/${roomCode}`);
      if (roomRes.room && roomRes.room.players) {
        dragEngine.setRacers(
          roomRes.room.players.map((p) => ({
            guestId: p.guest_id,
            nickname: p.nickname,
            laneNumber: p.lane_number,
            carSlug: p.car_slug,
            carColor: p.car_color,
            progress: 0
          }))
        );
        dragEngine.start();
      }
    } catch {}

    socket.emit('join_room', { roomCode }, (ack) => {
      if (!ack || !ack.ok) {
        window.AppUI.showToast(ack?.error || 'Unable to connect to race room', 'error');
        setTimeout(() => (window.location.href = '/join-room.html'), 1500);
        return;
      }

      // If reconnecting mid-race, restore active race state immediately
      if (ack.activeRace) {
        const snap = ack.activeRace;
        raceId = snap.raceId;
        raceLanguage = snap.language;
        dragEngine.setRacers(snap.racers);
        dragEngine.start();
        typingEngine = new window.TypingEngine(snap.text, { language: snap.language });
        typingEngine.currentIndex = snap.yourIndex || 0;
        renderTextDisplay();
        if (snap.status === 'RACING') {
          countdownOverlay.classList.remove('visible');
          beginActiveTyping(snap.startTime);
        }
      }
    });

    socket.on('countdown', (data) => {
      if (data.text && !typingEngine) {
        raceId = data.raceId;
        raceLanguage = data.language || 'en';
        document.body.classList.toggle('lang-th', raceLanguage === 'th');
        typingEngine = new window.TypingEngine(data.text, { language: raceLanguage });
        renderTextDisplay();
        updateMetricsHUD();
      }
      if (data.racers) {
        dragEngine.setRacers(data.racers);
        dragEngine.start();
      }
      countdownOverlay.classList.add('visible');
      countdownNum.classList.remove('go');
      countdownNum.textContent = String(data.count);
      window.SoundEngine.playCountdownBeep(false);
    });

    socket.on('race_started', (data) => {
      raceId = data.raceId;
      if (!typingEngine && data.text) {
        typingEngine = new window.TypingEngine(data.text, { language: data.language || 'en' });
        renderTextDisplay();
      }
      if (data.racers) {
        dragEngine.syncRemoteRacers(data.racers);
      }
      countdownOverlay.classList.add('visible');
      countdownNum.textContent = 'GO!';
      countdownNum.classList.add('go');
      window.SoundEngine.playCountdownBeep(true);
      beginActiveTyping(data.startTime || Date.now());
      setTimeout(() => countdownOverlay.classList.remove('visible'), 650);
    });

    socket.on('race_state', (data) => {
      if (data.racers) {
        dragEngine.syncRemoteRacers(data.racers);
      }
    });

    socket.on('player_progress', (data) => {
      if (data.guestId !== guest.guest_id) {
        dragEngine.syncRemoteRacers([data]);
      }
    });

    socket.on('player_finished', (data) => {
      dragEngine.syncRemoteRacers([
        {
          guestId: data.guestId,
          progress: 1,
          wpm: data.wpm,
          cpm: data.cpm,
          accuracy: data.accuracy,
          finished: true,
          finishPosition: data.finishPosition
        }
      ]);
      if (data.guestId !== guest.guest_id) {
        window.AppUI.showToast(`${data.nickname} finished #${data.finishPosition}!`, 'info');
      }
    });

    socket.on('race_finished', (data) => {
      isRacing = false;
      clearInterval(telemetryTimer);
      captureInput.disabled = true;
      dragEngine.setRaceState('FINISHED');
      window.SoundEngine.playFinish();
      setTimeout(() => {
        window.location.href = `/results.html?raceId=${data.raceId}&mode=multiplayer&code=${encodeURIComponent(roomCode)}`;
      }, 1200);
    });

    socket.on('error_message', (err) => {
      window.AppUI.showToast(err.message || 'Race error', 'error');
    });
  }

  function setupSoundControls() {
    const muteBtn = document.getElementById('soundMuteBtn');
    const volSlider = document.getElementById('soundVolSlider');
    if (!muteBtn || !volSlider) return;

    const prefs = window.SoundEngine.getPrefs();
    volSlider.value = prefs.volume;
    muteBtn.textContent = prefs.muted ? '🔇 Muted' : '🔊 Sound';

    muteBtn.addEventListener('click', () => {
      const muted = window.SoundEngine.toggleMute();
      muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    });

    volSlider.addEventListener('input', (e) => {
      window.SoundEngine.setVolume(e.target.value);
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    guest = await window.AppUI.initCommon();
    setupSoundControls();
    bindTypingEvents();

    if (mode === 'multiplayer') {
      await initMultiplayerMode();
    } else {
      await initSoloMode();
    }
  });
})();
