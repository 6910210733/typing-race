/* ==========================================================================
   TYPING DRAG RACING — RED-TO-GREEN LIGHT, LIVE INPUT MIRROR & CONTROLS (v4)
   ========================================================================== */

(function () {
  let isStagingLocked = false;
  let stagingTimers = [];
  let audioCtx = null;
  let liveTypedBuffer = '';

  function playRaceTone(freq, durationSec, type = 'sine', gainVal = 0.08) {
    try {
      const muteBtn = Array.from(document.querySelectorAll('button')).find(
        (b) => b.textContent && b.textContent.toLowerCase().includes('muted')
      );
      if (muteBtn) return;

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + durationSec);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + durationSec);
    } catch {}
  }

  function clearStagingTimers() {
    for (const id of stagingTimers) clearTimeout(id);
    stagingTimers = [];
  }

  // 1. Clean Red Light -> Green Light Starting Signal (No 1 2 3!)
  function injectAndStartRaceLight() {
    if (!window.location.pathname.includes('race')) return;
    const canvas = document.querySelector('canvas');
    if (!canvas || !canvas.parentElement) return;

    let gantry = document.querySelector('.tdr-tree-gantry');
    if (!gantry) {
      gantry = document.createElement('div');
      gantry.className = 'tdr-tree-gantry';
      gantry.innerHTML = `
        <div class="tdr-tree-title">
          <span>🏁 สัญญาณไฟปล่อยตัว</span>
        </div>
        <div class="tdr-lights-bank">
          <div class="tdr-bulb red" id="tdr-red-only" title="ไฟแดง — เตรียมออกตัว">STOP</div>
          <div class="tdr-bulb green" id="tdr-green-only" title="ไฟเขียว — ออกตัว">GO</div>
        </div>
        <div class="tdr-tree-status">
          <span class="tdr-tree-badge" id="tdr-tree-badge">🔴 รอสัญญาณไฟแดง...</span>
          <button type="button" class="tdr-pill-btn" id="tdr-replay-lights" style="padding:4px 12px !important; font-size:0.78rem !important;">
            🚦 รีเซ็ตไฟ
          </button>
        </div>
      `;
      canvas.parentElement.insertBefore(gantry, canvas);

      const replayBtn = gantry.querySelector('#tdr-replay-lights');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => runRedToGreenSequence());
      }
    }

    runRedToGreenSequence();
  }

  function runRedToGreenSequence() {
    clearStagingTimers();
    liveTypedBuffer = '';
    updateLiveMirrorUI();

    const gantry = document.querySelector('.tdr-tree-gantry');
    const redBulb = document.getElementById('tdr-red-only');
    const greenBulb = document.getElementById('tdr-green-only');
    const badge = document.getElementById('tdr-tree-badge');
    const inputEl = document.querySelector('input[type="text"], textarea');

    if (!gantry || !redBulb || !greenBulb || !badge) return;

    // Red Light ON
    isStagingLocked = true;
    gantry.classList.remove('is-go');
    redBulb.classList.add('active');
    greenBulb.classList.remove('active');
    badge.classList.remove('go');
    badge.textContent = '🔴 รอสัญญาณไฟแดง...';

    if (inputEl) {
      inputEl.readOnly = true;
      inputEl.classList.add('tdr-staging-locked');
    }

    playRaceTone(440, 0.22, 'triangle', 0.08);

    // Switch to Green Light GO after 1.5 seconds
    stagingTimers.push(
      setTimeout(() => {
        isStagingLocked = false;
        redBulb.classList.remove('active');
        greenBulb.classList.add('active');
        gantry.classList.add('is-go');
        badge.classList.add('go');
        badge.textContent = '🟢 ออกตัว! GO!';
        playRaceTone(880, 0.34, 'sawtooth', 0.09);

        if (inputEl) {
          inputEl.readOnly = false;
          inputEl.classList.remove('tdr-staging-locked');
          inputEl.focus();
        }
        updateLiveMirrorUI();
      }, 1500)
    );
  }

  // 2. Live Typed Text Mirror inside the bottom box (fixes invisible typing when race.js clears input.value)
  function setupLiveInputMirror(inputEl) {
    if (!inputEl || inputEl.dataset.tdrMirrorReady === '1') return;
    inputEl.dataset.tdrMirrorReady = '1';
    inputEl.classList.add('tdr-has-mirror');

    const wrap = document.createElement('div');
    wrap.className = 'tdr-live-input-wrap';
    inputEl.parentNode.insertBefore(wrap, inputEl);
    wrap.appendChild(inputEl);

    const mirror = document.createElement('div');
    mirror.className = 'tdr-live-mirror';
    mirror.id = 'tdr-live-mirror';
    wrap.appendChild(mirror);

    updateLiveMirrorUI();
  }

  function updateLiveMirrorUI() {
    const mirror = document.getElementById('tdr-live-mirror');
    if (!mirror) return;

    const prefs = window.tdrGetActivePrefs ? window.tdrGetActivePrefs() : { lang: 'en' };

    if (isStagingLocked) {
      mirror.innerHTML = `<span style="color:#ff6b81;">🔴 รอสัญญาณไฟเขียวก่อนออกตัว...</span>`;
      return;
    }

    if (liveTypedBuffer.length > 0) {
      const safeText = liveTypedBuffer
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      mirror.innerHTML = `
        <span><span class="tdr-mirror-typed">${safeText}</span><span class="tdr-mirror-caret"></span></span>
        <span class="tdr-mirror-target-badge">กำลังพิมพ์ (${Array.from(liveTypedBuffer).length} ตัว)</span>
      `;
    } else {
      const promptMsg =
        prefs.lang === 'th'
          ? '🟢 ไฟเขียวแล้ว! คลิกที่นี่หรือเริ่มพิมพ์ภาษาไทยได้เลย...'
          : '🟢 GREEN LIGHT! Start typing here...';
      mirror.innerHTML = `<span style="color:#64748b; font-weight:400;">${promptMsg}</span>`;
    }
  }

  // Capture keystrokes & IME composition so typed text always renders inside the bottom box
  window.addEventListener(
    'keydown',
    (e) => {
      if (isStagingLocked) {
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
          if (e.key.length === 1 || e.key === 'Backspace') {
            e.preventDefault();
            e.stopPropagation();
          }
        }
        return;
      }

      // Ignore shortcut combinations
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      // Ignore if typing inside a select or non-race input
      const tag = e.target && e.target.tagName;
      if (tag === 'SELECT') return;

      if (e.key === 'Backspace') {
        const chars = Array.from(liveTypedBuffer);
        chars.pop();
        liveTypedBuffer = chars.join('');
        updateLiveMirrorUI();
      } else if (e.key === ' ') {
        // Clear current word buffer on spacebar just like TypeRacer / NitroType
        liveTypedBuffer = '';
        updateLiveMirrorUI();
      } else if (e.key.length === 1 && e.key !== 'Process') {
        liveTypedBuffer += e.key;
        if (liveTypedBuffer.length > 42) {
          liveTypedBuffer = liveTypedBuffer.slice(-42);
        }
        updateLiveMirrorUI();
      }
    },
    true
  );

  // Also support Thai IME compositionend if browser buffers Thai characters
  window.addEventListener(
    'compositionend',
    (e) => {
      if (!isStagingLocked && e.data) {
        liveTypedBuffer += e.data;
        if (liveTypedBuffer.length > 42) {
          liveTypedBuffer = liveTypedBuffer.slice(-42);
        }
        updateLiveMirrorUI();
      }
    },
    true
  );

  // 3. Wrap English words cleanly without breaking Thai diacritics
  function fixWordWrapping(container) {
    if (!container || container.dataset.tdrWrapped === '1') return;
    const children = Array.from(container.childNodes);
    const spanChildren = children.filter((n) => n.nodeType === 1 && n.tagName === 'SPAN');
    if (spanChildren.length < 8) return;

    const fullText = container.textContent || '';
    const hasThai = /[\u0E00-\u0E7F]/.test(fullText);

    if (hasThai || !fullText.includes(' ')) {
      container.dataset.tdrWrapped = '1';
      container.style.letterSpacing = 'normal';
      return;
    }

    const frag = document.createDocumentFragment();
    let currentWord = document.createElement('span');
    currentWord.className = 'tdr-word-group';

    for (const node of children) {
      if (node.nodeType === 1 && node.tagName === 'SPAN') {
        const ch = node.textContent;
        if (ch === ' ' || ch === '\u00A0') {
          if (currentWord.childNodes.length > 0) {
            frag.appendChild(currentWord);
            currentWord = document.createElement('span');
            currentWord.className = 'tdr-word-group';
          }
          frag.appendChild(node);
        } else {
          currentWord.appendChild(node);
        }
      } else {
        if (currentWord.childNodes.length > 0) {
          frag.appendChild(currentWord);
          currentWord = document.createElement('span');
          currentWord.className = 'tdr-word-group';
        }
        frag.appendChild(node);
      }
    }
    if (currentWord.childNodes.length > 0) frag.appendChild(currentWord);

    container.dataset.tdrWrapped = '1';
    container.innerHTML = '';
    container.appendChild(frag);
  }

  // 4. Quick Control Bar (Language, Difficulty, Distance, Random Word)
  function injectRaceQuickBar() {
    if (!window.location.pathname.includes('race')) return;
    const inputEl = document.querySelector('input[type="text"], textarea');
    if (!inputEl) return;

    setupLiveInputMirror(inputEl);

    if (document.querySelector('.tdr-quick-bar')) return;

    const boxContainer = inputEl.closest('div[class], section, form') || inputEl.parentElement;
    if (!boxContainer || !boxContainer.parentElement) return;

    const prefs = window.tdrGetActivePrefs
      ? window.tdrGetActivePrefs()
      : { lang: 'en', diff: 'normal', dist: 'medium' };

    const bar = document.createElement('div');
    bar.className = 'tdr-quick-bar';
    bar.innerHTML = `
      <div class="tdr-quick-group">
        <button type="button" class="tdr-pill-btn ${prefs.lang === 'en' ? 'active' : ''}" data-action="lang-en">
          🇬🇧 English
        </button>
        <button type="button" class="tdr-pill-btn ${prefs.lang === 'th' ? 'active' : ''}" data-action="lang-th">
          🇹🇭 ภาษาไทย
        </button>
        <button type="button" class="tdr-pill-btn" data-action="new-word">
          🎲 สุ่มคำใหม่
        </button>
      </div>
      <div class="tdr-quick-group">
        <select class="tdr-pill-btn" data-action="diff-select" style="min-height:36px !important; padding:4px 12px !important;">
          <option value="easy" ${prefs.diff === 'easy' ? 'selected' : ''}>ระดับ: ง่าย (Easy)</option>
          <option value="normal" ${prefs.diff === 'normal' ? 'selected' : ''}>ระดับ: ปานกลาง (Normal)</option>
          <option value="hard" ${prefs.diff === 'hard' ? 'selected' : ''}>ระดับ: ยาก (Hard)</option>
        </select>
        <select class="tdr-pill-btn" data-action="dist-select" style="min-height:36px !important; padding:4px 12px !important;">
          <option value="short" ${prefs.dist === 'short' ? 'selected' : ''}>ระยะ: สั้น (Short)</option>
          <option value="medium" ${prefs.dist === 'medium' ? 'selected' : ''}>ระยะ: กลาง (Medium)</option>
          <option value="long" ${prefs.dist === 'long' ? 'selected' : ''}>ระยะ: ยาว (Long)</option>
        </select>
      </div>
    `;

    boxContainer.parentElement.insertBefore(bar, boxContainer);

    function navigateWithParams(updates) {
      const nextParams = new URLSearchParams(window.location.search);
      if (!nextParams.has('mode')) nextParams.set('mode', 'solo');

      const nextLang = updates.lang || prefs.lang;
      const nextDiff = updates.diff || prefs.diff;
      const nextDist = updates.dist || prefs.dist;

      sessionStorage.setItem('tdr_pref_lang', nextLang);
      sessionStorage.setItem('tdr_pref_diff', nextDiff);
      sessionStorage.setItem('tdr_pref_dist', nextDist);

      nextParams.set('lang', nextLang);
      nextParams.set('language', nextLang);
      nextParams.set('diff', nextDiff);
      nextParams.set('difficulty', nextDiff);
      nextParams.set('dist', nextDist);
      nextParams.set('distance', nextDist);

      window.location.search = nextParams.toString();
    }

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === 'lang-en') {
        navigateWithParams({ lang: 'en' });
      } else if (action === 'lang-th') {
        navigateWithParams({ lang: 'th' });
      } else if (action === 'new-word') {
        liveTypedBuffer = '';
        updateLiveMirrorUI();
        const restartBtn = Array.from(document.querySelectorAll('button')).find(
          (b) => b.textContent && b.textContent.trim().toLowerCase() === 'restart'
        );
        if (restartBtn) {
          restartBtn.click();
          runRedToGreenSequence();
        } else {
          window.location.reload();
        }
      }
    });

    const diffSelect = bar.querySelector('[data-action="diff-select"]');
    if (diffSelect) {
      diffSelect.addEventListener('change', () => {
        navigateWithParams({ diff: diffSelect.value });
      });
    }

    const distSelect = bar.querySelector('[data-action="dist-select"]');
    if (distSelect) {
      distSelect.addEventListener('change', () => {
        navigateWithParams({ dist: distSelect.value });
      });
    }

    // Sync top-right EN / ไทย toggle if present
    document.querySelectorAll('button, a').forEach((el) => {
      const txt = (el.textContent || '').trim();
      if ((txt === 'ไทย' || txt === 'TH') && !el.dataset.tdrLangHooked) {
        el.dataset.tdrLangHooked = '1';
        el.addEventListener('click', (ev) => {
          ev.preventDefault();
          navigateWithParams({ lang: 'th' });
        });
      } else if ((txt === 'EN' || txt === 'English') && !el.dataset.tdrLangHooked && !el.closest('.tdr-quick-bar')) {
        el.dataset.tdrLangHooked = '1';
        el.addEventListener('click', (ev) => {
          ev.preventDefault();
          navigateWithParams({ lang: 'en' });
        });
      }
    });

    // Hook native Restart button
    const nativeRestart = Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent && b.textContent.trim().toLowerCase() === 'restart'
    );
    if (nativeRestart && !nativeRestart.dataset.tdrHooked) {
      nativeRestart.dataset.tdrHooked = '1';
      nativeRestart.addEventListener('click', () => {
        liveTypedBuffer = '';
        setTimeout(() => runRedToGreenSequence(), 40);
      });
    }

    boxContainer.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'SELECT' && !isStagingLocked) {
        inputEl.focus();
      }
    });
  }

  const observer = new MutationObserver(() => {
    injectRaceQuickBar();
    const promptCandidates = document.querySelectorAll('#prompt-text, .prompt-text, .typing-text, [id*="prompt"]');
    promptCandidates.forEach((el) => {
      if (el.querySelectorAll('span').length >= 8 && !el.dataset.tdrWrapped) {
        fixWordWrapping(el);
      }
    });
  });

  window.addEventListener('DOMContentLoaded', () => {
    injectRaceQuickBar();
    injectAndStartRaceLight();
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
