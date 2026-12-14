/* ==========================================================================
   TYPING DRAG RACING — CORE THAI KEYSTROKE, DIFFICULTY & DISTANCE ENGINE (v4)
   Must load in <head> BEFORE race.js and socket.io!
   Fixes:
   1. Thai grapheme-cluster lock bug (e.g., "รู้" types key-by-key: ร -> ู -> ้)
   2. Difficulty (easy/normal/hard), Distance (short/medium/long) & Language (en/th)
      across BOTH HTTP fetch (GET/POST) and Socket.IO events!
   ========================================================================== */

(function () {
  const SEEN_KEY = 'tdr_seen_prompts_v4';

  // 1. Patch Intl.Segmenter so Thai words split into individual keystrokes
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const NativeSegmenter = Intl.Segmenter;
    Intl.Segmenter = function (locales, options) {
      if (options && options.granularity === 'grapheme') {
        return {
          segment(input) {
            const str = String(input || '');
            const chars = Array.from(str);
            let idx = 0;
            return chars.map((ch) => {
              const item = {
                segment: ch,
                index: idx,
                input: str,
                isWordLike: /\S/.test(ch)
              };
              idx += ch.length;
              return item;
            });
          },
          resolvedOptions() {
            return { locale: locales || 'th', granularity: 'grapheme' };
          }
        };
      }
      return new NativeSegmenter(locales, options);
    };
    Intl.Segmenter.prototype = NativeSegmenter.prototype;
  }

  // 2. Read & store active preferences consistently
  function getActivePrefs() {
    const params = new URLSearchParams(window.location.search);
    const lang = params.get('lang') || params.get('language') || sessionStorage.getItem('tdr_pref_lang') || 'en';
    const diff = params.get('diff') || params.get('difficulty') || sessionStorage.getItem('tdr_pref_diff') || 'normal';
    const dist = params.get('dist') || params.get('distance') || sessionStorage.getItem('tdr_pref_dist') || 'medium';
    return { lang, diff, dist };
  }

  window.tdrGetActivePrefs = getActivePrefs;

  // 3. Complete Prompt Pools organized by [lang][diff][dist]
  // Short (~75-95 chars), Medium (~145-170 chars), Long (~220-260 chars)
  const PROMPT_POOLS = {
    th: {
      easy: {
        short: [
          'เสียงเครื่องยนต์คำรามก้องสนามแข่งทางตรง เมื่อไฟเขียวสว่างขึ้นรถทุกคันก็พุ่งไปข้างหน้า',
          'รู้จังหวะการกดแป้นพิมพ์ที่แม่นยำและสม่ำเสมอคือกุญแจสำคัญในการทำความเร็วสูงสุด',
          'วางนิ้วบนแป้นพิมพ์ให้ถูกตำแหน่ง ตั้งสมาธิให้มั่นคง แล้วเร่งความเร็วแซงคู่แข่งเข้าเส้นชัย'
        ],
        medium: [
          'เสียงเครื่องยนต์คำรามก้องสนามแข่งทางตรง เมื่อไฟเขียวสว่างขึ้นรถทุกคันก็พุ่งทะยานไปข้างหน้าอย่างเต็มกำลัง แสงไฟนีออนสะท้อนบนพื้นถนนยางมะตอยตลอดระยะทางแข่งขัน',
          'รู้จังหวะการกดแป้นพิมพ์ที่แม่นยำและสม่ำเสมอคือกุญแจสำคัญในการทำความเร็วสูงสุดบนสนามแข่ง ทุกตัวอักษรที่พิมพ์ถูกต้องจะเปลี่ยนเป็นแรงม้าส่งตรงลงสู่ล้อหลังทันที'
        ],
        long: [
          'เสียงเครื่องยนต์คำรามก้องสนามแข่งทางตรง เมื่อไฟเขียวสว่างขึ้นรถทุกคันก็พุ่งทะยานไปข้างหน้าอย่างเต็มกำลัง แสงไฟนีออนสะท้อนบนพื้นถนนยางมะตอยขณะที่รถแข่งเร่งเครื่องผ่านระยะควอเตอร์ไมล์ วางนิ้วบนแป้นพิมพ์ให้ถูกตำแหน่งแล้วแซงคู่แข่งเข้าสู่เส้นชัย'
        ]
      },
      normal: {
        short: [
          'เทอร์โบคู่เริ่มทำงานเต็มประสิทธิภาพพร้อมแรงบิดมหาศาลที่ส่งตรงลงสู่ล้อหลังเพื่อพุ่งเข้าเส้นชัย',
          'ไฟสัญญาณสีแดงดับลงและเปลี่ยนเป็นสีเขียวสว่างจ้า ทันทีที่ล้อหลังบดลงบนพื้นแทร็กที่อุ่นกำลังดี'
        ],
        medium: [
          'เทอร์โบคู่เริ่มทำงานเต็มประสิทธิภาพพร้อมแรงบิดมหาศาลที่ส่งตรงลงสู่ล้อหลัง เมื่อจังหวะการพิมพ์ของคุณต่อเนื่องไม่มีสะดุด รถแข่งจะปลดล็อกความเร็วสูงสุดทันที',
          'การแข่งขันแดร็กเรซซิ่งวัดกันที่จังหวะออกตัวและอัตราเร่งทางตรง ไม่มีทางโค้งให้ผ่อนคันเร่ง มีเพียงความเร็วและความแม่นยำของปลายนิ้วที่จะพาคุณคว้าชัยชนะ'
        ],
        long: [
          'เทอร์โบคู่เริ่มทำงานเต็มประสิทธิภาพพร้อมแรงบิดมหาศาลที่ส่งตรงลงสู่ล้อหลัง เมื่อจังหวะการพิมพ์ของคุณต่อเนื่องไม่มีสะดุด รถแข่งจะปลดล็อกความเร็วสูงสุดทันที รู้ทันจังหวะการเปลี่ยนเกียร์และรักษาความแม่นยำให้สูงกว่าเก้าสิบห้าเปอร์เซ็นต์ตลอดช่วงกลางสนามจนถึงเส้นชัย'
        ]
      },
      hard: {
        short: [
          'ระบบเกียร์ซีเควนเชียลเปลี่ยนอัตราทดภายในเวลาเพียงสี่สิบห้ามิลลิวินาทีด้วยความแม่นยำสูงสุด',
          'เซ็นเซอร์วัดอุณหภูมิไอเสียและแรงดันบูสต์ทำงานประสานกันยี่สิบครั้งต่อวินาทีตลอดการแข่งขัน'
        ],
        medium: [
          'ระบบเกียร์ซีเควนเชียลเปลี่ยนอัตราทดภายในเวลาเพียงสี่สิบห้ามิลลิวินาที แรงกดอากาศจากสปอยเลอร์หลังช่วยยึดเกาะพื้นสนามอย่างมั่นคงขณะที่เข็มวัดความเร็วพุ่งทะลุขีดจำกัด',
          'โครงสร้างตัวถังคาร์บอนไฟเบอร์น้ำหนักเบาผสานกับระบบขับเคลื่อนไฟฟ้าแรงดันสูงสร้างอัตราเร่งจากศูนย์ถึงหนึ่งร้อยกิโลเมตรต่อชั่วโมงภายในเวลาไม่ถึงสองวินาที'
        ],
        long: [
          'ระบบเกียร์ซีเควนเชียลเปลี่ยนอัตราทดภายในเวลาเพียงสี่สิบห้ามิลลิวินาที แรงกดอากาศจากสปอยเลอร์หลังช่วยยึดเกาะพื้นสนามอย่างมั่นคงขณะที่เข็มวัดความเร็วพุ่งทะลุขีดจำกัด ภายใต้แสงสปอตไลต์ขนาดใหญ่รอบสนามแข่ง นักแข่งทุกคนต่างจดจ่ออยู่กับจังหวะการกดแป้นพิมพ์ที่ไร้ข้อผิดพลาด'
        ]
      }
    },
    en: {
      easy: {
        short: [
          'Midnight floodlights shine on the strip as twin turbo engines roar at the line.',
          'Smooth finger placement and steady rhythm unlock maximum speed down the track.',
          'Carbon fiber splitters slice through the wind while rear tires grip the asphalt.'
        ],
        medium: [
          'Midnight floodlights illuminate the quarter mile strip as twin turbo engines roar at the starting line. Smooth finger placement and steady rhythm unlock maximum acceleration down the straight track.',
          'Green lights flash across the dark asphalt strip as custom street racers launch forward. Keep your eyes locked on the upcoming words and maintain a steady typing pace.'
        ],
        long: [
          'Midnight floodlights illuminate the quarter mile strip as twin turbo engines roar at the starting line. Smooth finger placement and steady rhythm unlock maximum acceleration down the straight asphalt track. Carbon fiber splitters slice through the rushing wind while rear slicks grip the warm racing surface.'
        ]
      },
      normal: {
        short: [
          'Launch control holds engine revolutions at peak torque until the red light turns green.',
          'Every clean word feeds high-octane boost straight into the combustion chamber.'
        ],
        medium: [
          'Every clean word feeds high-octane boost straight into the combustion chamber, pushing your speedometer higher while leaving rival racers trailing in your slipstream.',
          'Aerodynamic downforce presses the chassis firmly onto the track at high velocity, allowing precision typists to maintain peak top speed all the way to the checkered flag.'
        ],
        long: [
          'Every clean word feeds high-octane boost straight into the combustion chamber, pushing your speedometer higher while leaving rival racers trailing in your slipstream. Aerodynamic downforce presses the chassis firmly onto the track at high velocity, allowing precision typists to shatter track records.'
        ]
      },
      hard: {
        short: [
          'Sequential gearboxes slam ratios in 45ms while active aero flaps balance downforce!',
          'Telemetry sensors sample exhaust temp, 32-PSI boost, and wheel slip 20 times/sec.'
        ],
        medium: [
          'Telemetry sensors monitor exhaust gas temperatures, 32-PSI boost pressure, and wheel slip 20 times per second while zero-latency keystrokes propel the prototype hypercar past the speed trap.',
          'Precision mechanical switches register every actuation cleanly at over 115 WPM, channeling uninterrupted kinetic energy straight through the drivetrain to shatter quarter-mile records.'
        ],
        long: [
          'Telemetry sensors monitor exhaust gas temperatures, 32-PSI boost pressure, and wheel slip 20 times per second while zero-latency keystrokes propel the prototype hypercar past the speed trap. Precision mechanical switches register every actuation cleanly at over 115 WPM, channeling uninterrupted kinetic energy straight to the finish.'
        ]
      }
    }
  };

  function getSeenList() {
    try {
      return JSON.parse(sessionStorage.getItem(SEEN_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function markPromptSeen(text) {
    if (!text) return;
    try {
      const seen = getSeenList();
      const key = text.trim().slice(0, 65);
      if (!seen.includes(key)) {
        seen.push(key);
        if (seen.length > 30) seen.shift();
        sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
      }
    } catch {}
  }

  function pickPrompt(lang, diff, dist, avoidText) {
    const byLang = PROMPT_POOLS[lang] || PROMPT_POOLS.en;
    const byDiff = byLang[diff] || byLang.normal;
    const pool = byDiff[dist] || byDiff.medium;
    const seen = getSeenList();

    const fresh = pool.filter(
      (t) => t !== avoidText && !seen.includes(t.trim().slice(0, 65))
    );
    const candidates = fresh.length > 0 ? fresh : pool.filter((t) => t !== avoidText);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    markPromptSeen(chosen);
    return chosen;
  }

  window.tdrPickPrompt = pickPrompt;

  // Deeply rewrite any payload object containing prompt text fields so it always matches prefs
  function enforcePrefsOnPayload(payload, prefs) {
    if (!payload || typeof payload !== 'object') return false;
    let changed = false;

    const visit = (node) => {
      if (!node || typeof node !== 'object') return;

      if (Array.isArray(node)) {
        // If array of text items
        if (node.length > 0 && node[0] && typeof node[0].content === 'string') {
          const freshText = pickPrompt(prefs.lang, prefs.diff, prefs.dist, '');
          node[0].content = freshText;
          node[0].language = prefs.lang;
          node[0].difficulty = prefs.diff;
          node[0].distance_category = prefs.dist;
          node[0].grapheme_count = Array.from(freshText).length;
          changed = true;
        } else {
          node.forEach(visit);
        }
        return;
      }

      if (typeof node.content === 'string' && node.content.length >= 20) {
        const freshText = pickPrompt(prefs.lang, prefs.diff, prefs.dist, node.content);
        node.content = freshText;
        if ('language' in node) node.language = prefs.lang;
        if ('lang' in node) node.lang = prefs.lang;
        if ('difficulty' in node) node.difficulty = prefs.diff;
        if ('diff' in node) node.diff = prefs.diff;
        if ('distance_category' in node) node.distance_category = prefs.dist;
        if ('distance' in node) node.distance = prefs.dist;
        if ('dist' in node) node.dist = prefs.dist;
        if ('grapheme_count' in node) node.grapheme_count = Array.from(freshText).length;
        changed = true;
      }

      if (typeof node.prompt === 'string' && node.prompt.length >= 20) {
        node.prompt = pickPrompt(prefs.lang, prefs.diff, prefs.dist, node.prompt);
        changed = true;
      }

      if (typeof node.text === 'string' && node.text.length >= 20) {
        node.text = pickPrompt(prefs.lang, prefs.diff, prefs.dist, node.text);
        changed = true;
      }

      for (const k of Object.keys(node)) {
        if (node[k] && typeof node[k] === 'object') {
          visit(node[k]);
        }
      }
    };

    visit(payload);
    return changed;
  }

  // 4. Intercept HTTP fetch (both GET URL params & POST JSON bodies + JSON responses)
  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    let input = args[0];
    let init = args[1];
    const prefs = getActivePrefs();

    try {
      const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
      if (rawUrl.includes('/api/')) {
        const parsedUrl = new URL(rawUrl, window.location.origin);
        if (
          parsedUrl.searchParams.has('lang') ||
          parsedUrl.searchParams.has('diff') ||
          parsedUrl.searchParams.has('dist') ||
          rawUrl.includes('/api/texts') ||
          rawUrl.includes('/api/race')
        ) {
          parsedUrl.searchParams.set('lang', prefs.lang);
          parsedUrl.searchParams.set('language', prefs.lang);
          parsedUrl.searchParams.set('diff', prefs.diff);
          parsedUrl.searchParams.set('difficulty', prefs.diff);
          parsedUrl.searchParams.set('dist', prefs.dist);
          parsedUrl.searchParams.set('distance', prefs.dist);
          if (typeof input === 'string') {
            args[0] = parsedUrl.pathname + parsedUrl.search;
          }
        }

        // Also update JSON POST body if race.js posts solo race config!
        if (init && typeof init.body === 'string' && init.body.startsWith('{')) {
          try {
            const bodyObj = JSON.parse(init.body);
            if ('lang' in bodyObj || 'language' in bodyObj || 'diff' in bodyObj || 'difficulty' in bodyObj || 'dist' in bodyObj || 'distance' in bodyObj) {
              if ('lang' in bodyObj) bodyObj.lang = prefs.lang;
              if ('language' in bodyObj) bodyObj.language = prefs.lang;
              if ('diff' in bodyObj) bodyObj.diff = prefs.diff;
              if ('difficulty' in bodyObj) bodyObj.difficulty = prefs.diff;
              if ('dist' in bodyObj) bodyObj.dist = prefs.dist;
              if ('distance' in bodyObj) bodyObj.distance = prefs.dist;
              args[1] = Object.assign({}, init, { body: JSON.stringify(bodyObj) });
            }
          } catch {}
        }
      }
    } catch {}

    const response = await origFetch.apply(this, args);

    try {
      const finalUrl = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
      if (finalUrl.includes('/api/texts') || finalUrl.includes('/api/prompts') || finalUrl.includes('/api/race')) {
        const clone = response.clone();
        const data = await clone.json();
        if (enforcePrefsOnPayload(data, prefs)) {
          return new Response(JSON.stringify(data), {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers
          });
        }
      }
    } catch {}

    return response;
  };

  // 5. Intercept Socket.IO (if race.js uses socket events to request/receive solo/multiplayer prompts)
  function patchSocketIO() {
    if (typeof window.io !== 'function' || window.io.__tdrPatched) return;
    const origIo = window.io;
    window.io = function (...ioArgs) {
      const socket = origIo.apply(this, ioArgs);
      if (socket && !socket.__tdrSocketPatched) {
        socket.__tdrSocketPatched = true;
        const origEmit = socket.emit.bind(socket);
        socket.emit = function (eventName, ...emitArgs) {
          const prefs = getActivePrefs();
          if (emitArgs[0] && typeof emitArgs[0] === 'object') {
            const payload = emitArgs[0];
            if ('lang' in payload || 'language' in payload || 'diff' in payload || 'difficulty' in payload || 'dist' in payload || 'distance' in payload) {
              if ('lang' in payload) payload.lang = prefs.lang;
              if ('language' in payload) payload.language = prefs.lang;
              if ('diff' in payload) payload.diff = prefs.diff;
              if ('difficulty' in payload) payload.difficulty = prefs.diff;
              if ('dist' in payload) payload.dist = prefs.dist;
              if ('distance' in payload) payload.distance = prefs.dist;
            }
          }
          return origEmit(eventName, ...emitArgs);
        };

        if (typeof socket.onAny === 'function') {
          socket.onAny((eventName, ...evArgs) => {
            const prefs = getActivePrefs();
            for (const arg of evArgs) {
              enforcePrefsOnPayload(arg, prefs);
            }
          });
        }
      }
      return socket;
    };
    window.io.__tdrPatched = true;
  }

  patchSocketIO();
  window.addEventListener('DOMContentLoaded', patchSocketIO);
})();
