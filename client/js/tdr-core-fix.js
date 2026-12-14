/* ==========================================================================
   TYPING DRAG RACING — CORE ENGINE PATCH (v15)
   Must load in <head> BEFORE race.js and socket.io!
   1. Replaces native canvas/DOM "3 2 1" countdown with Red Light -> Green Light
   2. Fixes Thai grapheme splitting (e.g. "รู้" types ร -> ู -> ้ key-by-key)
   3. Massively expanded non-repeating prompt pools + dynamic shuffle/combiner
      for both English & Thai across Easy / Normal / Hard and Short / Medium / Long!
   ========================================================================== */

(function () {
  const SEEN_KEY = 'tdr_seen_prompts_v15';
  window.__tdrCurrentPromptText = '';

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

  // 2. Active preferences helper (supports Solo & Co-op Lobby language selection)
  function getActivePrefs() {
    const params = new URLSearchParams(window.location.search);
    const isCoop =
      params.get('mode') === 'coop' ||
      params.get('mode') === 'multi' ||
      params.has('room') ||
      params.has('roomId') ||
      params.has('code');

    const storedLang = isCoop
      ? localStorage.getItem('tdr_coop_lang') || sessionStorage.getItem('tdr_pref_lang')
      : sessionStorage.getItem('tdr_pref_lang') || localStorage.getItem('tdr_coop_lang');

    const lang = params.get('lang') || params.get('language') || storedLang || 'en';
    const diff = params.get('diff') || params.get('difficulty') || sessionStorage.getItem('tdr_pref_diff') || 'normal';
    const dist = params.get('dist') || params.get('distance') || sessionStorage.getItem('tdr_pref_dist') || 'medium';
    return { lang, diff, dist, isCoop };
  }

  window.tdrGetActivePrefs = getActivePrefs;

  // 3. Intercept Canvas fillText to suppress the big orange "3 2 1" countdown
  // and drive the Red Light -> Green Light gantry in exact sync!
  const origFillText = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
    const raw = String(text == null ? '' : text).trim();
    const fontStr = String(this.font || '');
    const fontSizeMatch = fontStr.match(/(\d+(?:\.\d+)?)px/);
    const fontSize = fontSizeMatch ? parseFloat(fontSizeMatch[1]) : 14;

    if (
      (raw === '3' || raw === '2' || raw === '1' || raw === 'GO!' || raw === 'GO') &&
      fontSize >= 28
    ) {
      if (typeof window.tdrOnNativeCountdown === 'function') {
        window.tdrOnNativeCountdown(raw);
      }
      if (raw === '3' || raw === '2' || raw === '1') {
        return;
      }
    }

    return origFillText.apply(this, arguments);
  };

  // 4. Massively Expanded Prompt Pools & Dynamic Sentence Combiner
  const SENTENCE_BANK = {
    th: {
      easy: [
        'เสียงเครื่องยนต์คำรามก้องสนามแข่งทางตรง เมื่อไฟเขียวสว่างขึ้นรถทุกคันก็พุ่งไปข้างหน้า',
        'รู้จังหวะการกดแป้นพิมพ์ที่แม่นยำและสม่ำเสมอคือกุญแจสำคัญในการทำความเร็วสูงสุด',
        'วางนิ้วบนแป้นพิมพ์ให้ถูกตำแหน่ง ตั้งสมาธิให้มั่นคง แล้วเร่งความเร็วแซงคู่แข่งเข้าเส้นชัย',
        'แสงไฟนีออนสะท้อนบนพื้นถนนยางมะตอยยามค่ำคืนขณะที่รถแข่งกำลังเตรียมพร้อมออกตัว',
        'การฝึกพิมพ์สัมผัสทุกวันช่วยให้สายตาและปลายนิ้วทำงานประสานกันได้อย่างเป็นธรรมชาติ',
        'ลมเย็นพัดผ่านตัวถังรถที่ปราดเปรียวขณะที่เข็มวัดรอบเครื่องยนต์ไต่ระดับขึ้นอย่างรวดเร็ว',
        'รักษาจังหวะการหายใจให้ผ่อนคลายและมองล่วงหน้าไปยังคำถัดไปเพื่อลดอาการพิมพ์สะดุด',
        'ยางสลิคคู่หลังยึดเกาะพื้นแทร็กอย่างเหนียวแน่นพร้อมถ่ายทอดกำลังทั้งหมดลงสู่พื้นถนน',
        'ทุกตัวอักษรที่พิมพ์ถูกต้องจะเปลี่ยนเป็นแรงม้าส่งตรงลงสู่ล้อหลังในเสี้ยววินาที',
        'สนามแข่งทางตรงระยะควอเตอร์ไมล์เปิดโอกาสให้นักพิมพ์ทุกคนได้พิสูจน์ความเร็วของตัวเอง',
        'ไฟท้ายสีแดงสว่างวาบก่อนที่รถแข่งจะทะยานออกจากจุดปล่อยตัวไปตามทางตรงอันยาวไกล',
        'ความนิ่งและความแม่นยำสำคัญกว่าการรีบร้อนกดแป้นพิมพ์จนเกิดข้อผิดพลาดซ้ำซาก',
        'เสียงลมผ่านสปอยเลอร์หลังดังชัดเจนขึ้นทุกครั้งที่ความเร็วของรถขยับเข้าใกล้ขีดสูงสุด',
        'นักแข่งที่คุมสติได้ดีในจังหวะออกตัวมักเป็นฝ่ายขึ้นนำและคว้าชัยชนะเหนือคู่แข่งได้เสมอ',
        'เพียงแค่กดแป้นพิมพ์อย่างต่อเนื่องและลื่นไหล รถของคุณก็จะพุ่งทะยานแซงหน้าทุกคนในสนาม'
      ],
      normal: [
        'เทอร์โบคู่เริ่มทำงานเต็มประสิทธิภาพพร้อมแรงบิดมหาศาลที่ส่งตรงลงสู่ล้อหลังเพื่อพุ่งเข้าเส้นชัย',
        'ไฟสัญญาณสีแดงดับลงและเปลี่ยนเป็นสีเขียวสว่างจ้า ทันทีที่ล้อหลังบดลงบนพื้นแทร็กที่อุ่นกำลังดี',
        'เมื่อจังหวะการพิมพ์ของคุณต่อเนื่องไม่มีสะดุด รถแข่งจะปลดล็อกความเร็วสูงสุดทันทีบนทางตรง',
        'การแข่งขันแดร็กเรซซิ่งวัดกันที่จังหวะออกตัวและอัตราเร่งทางตรง ไม่มีทางโค้งให้ผ่อนคันเร่งแม้แต่น้อย',
        'แรงดันบูสต์ในท่อร่วมไอดีพุ่งสูงขึ้นทุกครั้งที่คุณพิมพ์จบคำและกดเว้นวรรคได้อย่างแม่นยำ',
        'ระบบกันสะเทือนแบบสปอร์ตช่วยรักษาสมดุลของตัวรถให้นิ่งสนิทแม้ในขณะที่ความเร็วทะลุสองร้อยกิโลเมตร',
        'รู้ทันจังหวะการเปลี่ยนเกียร์และรักษาความแม่นยำให้สูงกว่าเก้าสิบห้าเปอร์เซ็นต์ตลอดช่วงกลางสนาม',
        'กลุ่มควันสีขาวลอยคลุ้งจากซุ้มล้อหลังระหว่างการวอร์มยางเพื่อสร้างอุณหภูมิที่เหมาะสมก่อนปล่อยตัว',
        'เสียงโบออฟวาล์วคายแรงดันส่วนเกินดังก้องสนามทุกครั้งที่ผู้ขับขี่สับเปลี่ยนเกียร์ขึ้นสู่ระดับถัดไป',
        'หน้าปัดดิจิทัลแสดงค่าความเร็วและรอบเครื่องยนต์แบบเรียลไทม์เพื่อให้นักแข่งประเมินจังหวะได้แม่นยำ',
        'การพิมพ์ผิดเพียงครั้งเดียวอาจทำให้เสียจังหวะและเปิดโอกาสให้คู่แข่งในเลนข้างเคียงเร่งแซงขึ้นนำ',
        'ชุดแต่งแอโรไดนามิกรอบคันถูกออกแบบมาเพื่อลดแรงต้านอากาศและเพิ่มแรงกดลงบนเพลาหน้าและหลัง',
        'น้ำมันเชื้อเพลิงออกเทนสูงถูกฉีดเข้าสู่ห้องเผาไหม้อย่างแม่นยำเพื่อสร้างพลังขับเคลื่อนอย่างต่อเนื่อง',
        'ความสม่ำเสมอของจังหวะการเคาะแป้นพิมพ์คือหัวใจหลักที่เปลี่ยนนักพิมพ์ธรรมดาให้กลายเป็นแชมป์สนาม',
        'เส้นชัยสีขาวดำอยู่ห่างออกไปไม่ไกล เพียงเร่งสปีดปลายนิ้วให้สุดกำลังในช่วงโค้งสุดท้ายของการแข่งขัน'
      ],
      hard: [
        'ระบบเกียร์ซีเควนเชียลเปลี่ยนอัตราทดภายในเวลาเพียงสี่สิบห้ามิลลิวินาทีด้วยความแม่นยำสูงสุด',
        'เซ็นเซอร์วัดอุณหภูมิไอเสียและแรงดันบูสต์ทำงานประสานกันยี่สิบครั้งต่อวินาทีตลอดการแข่งขัน',
        'โครงสร้างตัวถังคาร์บอนไฟเบอร์น้ำหนักเบาผสานกับระบบขับเคลื่อนสมรรถนะสูงสร้างอัตราเร่งอันน่าทึ่ง',
        'แรงกดอากาศจากสปอยเลอร์หลังช่วยยึดเกาะพื้นสนามอย่างมั่นคงขณะที่เข็มวัดความเร็วพุ่งทะลุขีดจำกัด',
        'กล่องสมองกลควบคุมการจ่ายน้ำมันและองศาจุดระเบิดปรับจูนพารามิเตอร์ทุกเสี้ยววินาทีตามภาระเครื่องยนต์',
        'เพลาขับไทเทเนียมน้ำหนักเบาช่วยลดแรงเฉื่อยในการหมุนและถ่ายทอดแรงบิดมหาศาลลงสู่ชุดเฟืองท้ายเต็ด',
        'จานเบรกคาร์บอนเซรามิกขนาดใหญ่พร้อมคาลิปเปอร์หกพอร์ตทำงานเต็มกำลังเพื่อชะลอรถหลังผ่านเส้นชัย',
        'ระบบควบคุมการออกตัวอิเล็กทรอนิกส์ล็อกรอบเครื่องยนต์ไว้ที่จุดแรงบิดสูงสุดก่อนปล่อยคลัตช์อัตโนมัติ',
        'คลื่นความร้อนพวยพุ่งออกจากปลายท่อไอเสียไทเทเนียมท่ามกลางเสียงคำรามกึกก้องของเครื่องยนต์หกสูบเรียง',
        'การคำนวณอัตราทดเฟืองท้ายให้สัมพันธ์กับเส้นรอบวงของยางแข่งส่งผลโดยตรงต่อเวลาเข้าเส้นชัยในเสี้ยววินาที',
        'ชุดอินเตอร์คูลเลอร์ขนาดใหญ่ด้านหน้ารถทำหน้าที่ลดอุณหภูมิไอดีเพื่อเพิ่มความหนาแน่นของออกซิเจน',
        'ข้อมูลเทเลเมทรีจากสนามแข่งถูกส่งกลับไปยังทีมวิศวกรเพื่อวิเคราะห์กราฟอัตราเร่งและจุดเปลี่ยนเกียร์',
        'ความผิดพลาดเพียงเสี้ยววินาทีบนแป้นพิมพ์ส่งผลให้แรงดันบูสต์ตกลงทันทีและสูญเสียโมเมนตัมสำคัญกลางแทร็ก',
        'นักแข่งระดับแนวหน้าสามารถรักษาระดับความเร็วในการพิมพ์เกินหนึ่งร้อยคำต่อนาทีได้อย่างต่อเนื่องไร้ที่ติ',
        'ภายใต้แสงสปอตไลต์ขนาดใหญ่รอบสนามแข่ง ทุกคนต่างจดจ่ออยู่กับจังหวะการกดแป้นพิมพ์ที่ไร้ข้อผิดพลาด'
      ]
    },
    en: {
      easy: [
        'Midnight floodlights shine on the strip as twin turbo engines roar at the starting line.',
        'Smooth finger placement and steady rhythm unlock maximum speed down the straight track.',
        'Carbon fiber splitters slice through the wind while rear tires grip the warm asphalt.',
        'Green lights flash across the dark drag strip as custom street racers launch forward.',
        'Keep your eyes locked on the upcoming words and maintain a steady typing pace.',
        'Neon reflections shimmer across the smooth racing surface under the clear night sky.',
        'Every accurate keystroke pushes your race car closer to the checkered flag ahead.',
        'Relax your shoulders and let your fingers glide naturally across the home row keys.',
        'Cool night air rushes into the front grille as the tachometer needle climbs rapidly.',
        'Steady concentration beats frantic speed when you want a clean and error-free run.',
        'Twin exhaust pipes glow softly as the engine builds power before the signal drops.',
        'A clean start off the line gives you an immediate advantage down the quarter mile.',
        'Focus on rhythm rather than rushing so every single word flows without hesitation.',
        'Wide rear slicks bite into the prepared track surface for instant forward traction.',
        'Cross the finish line at full throttle by keeping your accuracy near one hundred percent.'
      ],
      normal: [
        'Launch control holds engine revolutions at peak torque until the red light turns green.',
        'Every clean word feeds high-octane boost straight into the combustion chamber.',
        'Pushing your speedometer higher leaves rival racers trailing far behind in your slipstream.',
        'Aerodynamic downforce presses the chassis firmly onto the track at high velocity.',
        'Precision typists maintain peak top speed all the way to the checkered flag.',
        'Turbocharger compressor wheels spin faster with every consecutive word you complete cleanly.',
        'A crisp blow-off valve flutter echoes across the grandstand between rapid gear shifts.',
        'Digital telemetry displays your live velocity and accuracy percentage in real time.',
        'One stray keystroke interrupts your boost pressure and lets rivals close the gap.',
        'Sport-tuned suspension keeps the chassis planted firmly during high-speed acceleration.',
        'Quarter-mile drag racing rewards explosive launches and unwavering focus down the straight.',
        'High-octane fuel injectors pulse rapidly to sustain relentless acceleration through every gear.',
        'Looking one word ahead allows your fingers to anticipate keystrokes without breaking stride.',
        'Rear diffusers channel turbulent air cleanly beneath the car to minimize aerodynamic drag.',
        'Shatter the track record by chaining clean words together from launch until finish.'
      ],
      hard: [
        'Sequential gearboxes slam ratios in 45ms while active aero flaps balance downforce!',
        'Telemetry sensors sample exhaust temp, 32-PSI boost, and wheel slip 20 times/sec.',
        'Zero-latency keystrokes propel the prototype hypercar past the quarter-mile speed trap.',
        'Precision mechanical switches register every actuation cleanly at over 115 WPM.',
        'Channeling uninterrupted kinetic energy through the drivetrain shatters track records.',
        'Titanium connecting rods and forged pistons withstand extreme cylinder pressures at 9,200 RPM.',
        'Carbon-ceramic brake rotors dissipate intense thermal energy after crossing the 240-MPH trap.',
        'Electronic launch algorithms modulate ignition timing and fuel trim every 5 milliseconds.',
        'Front-mounted air-to-air intercoolers drop intake charge temperatures for denser combustion.',
        'Billet aluminum turbo housings house ceramic ball bearings for instantaneous spool response.',
        'Differential lockup percentages optimize power delivery across both rear tires under full load.',
        'Any hesitation on the keyboard dumps manifold pressure and sacrifices vital track momentum.',
        'Wind-tunnel tested bodywork slices through dense air with an ultra-low 0.24 drag coefficient.',
        'Synchronized shift lights flash across the steering wheel rim at the exact redline threshold.',
        'Championship contenders sustain triple-digit typing speeds with surgical accuracy under pressure.'
      ]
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
    window.__tdrCurrentPromptText = text;
    try {
      const seen = getSeenList();
      const key = text.trim().slice(0, 75);
      if (!seen.includes(key)) {
        seen.push(key);
        if (seen.length > 60) seen.shift();
        sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
      }
    } catch {}
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Dynamically builds unique non-repeating prompts of the requested length
  function pickPrompt(lang, diff, dist, avoidText) {
    const byLang = SENTENCE_BANK[lang] || SENTENCE_BANK.en;
    const bank = byLang[diff] || byLang.normal;
    const seen = getSeenList();

    const sentenceCount = dist === 'short' ? 1 : dist === 'long' ? 3 : 2;
    const sep = ' ';

    // Try up to 15 random combinations to guarantee a brand-new unseen prompt
    let bestCandidate = '';
    for (let attempt = 0; attempt < 15; attempt++) {
      const shuffled = shuffleArray(bank);
      const candidate = shuffled.slice(0, sentenceCount).join(sep);
      bestCandidate = candidate;
      const key = candidate.trim().slice(0, 75);
      if (candidate !== avoidText && !seen.includes(key)) {
        markPromptSeen(candidate);
        return candidate;
      }
    }

    // If all combinations in this session were seen, clear history and return fresh shuffle
    try {
      sessionStorage.removeItem(SEEN_KEY);
    } catch {}
    markPromptSeen(bestCandidate);
    return bestCandidate;
  }

  window.tdrPickPrompt = pickPrompt;

  function enforcePrefsOnPayload(payload, prefs) {
    if (!payload || typeof payload !== 'object') return false;
    let changed = false;

    const visit = (node) => {
      if (!node || typeof node !== 'object') return;

      if (Array.isArray(node)) {
        if (node.length > 0 && node[0] && typeof node[0].content === 'string') {
          const freshText = pickPrompt(prefs.lang, prefs.diff, prefs.dist, window.__tdrCurrentPromptText);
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

  // 5. Intercept HTTP fetch (also busts cache on restart so new prompts always generate!)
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
          rawUrl.includes('/api/race') ||
          rawUrl.includes('/api/room')
        ) {
          parsedUrl.searchParams.set('lang', prefs.lang);
          parsedUrl.searchParams.set('language', prefs.lang);
          parsedUrl.searchParams.set('diff', prefs.diff);
          parsedUrl.searchParams.set('difficulty', prefs.diff);
          parsedUrl.searchParams.set('dist', prefs.dist);
          parsedUrl.searchParams.set('distance', prefs.dist);
          parsedUrl.searchParams.set('_t', String(Date.now()));
          if (typeof input === 'string') {
            args[0] = parsedUrl.pathname + parsedUrl.search;
          }
        }

        if (init && typeof init.body === 'string' && init.body.startsWith('{')) {
          try {
            const bodyObj = JSON.parse(init.body);
            const isRoomOrRace =
              rawUrl.includes('/api/room') ||
              rawUrl.includes('/api/race') ||
              'lang' in bodyObj ||
              'language' in bodyObj ||
              'diff' in bodyObj ||
              'dist' in bodyObj;

            if (isRoomOrRace) {
              bodyObj.lang = prefs.lang;
              bodyObj.language = prefs.lang;
              if ('diff' in bodyObj || 'difficulty' in bodyObj) {
                bodyObj.diff = prefs.diff;
                bodyObj.difficulty = prefs.diff;
              }
              if ('dist' in bodyObj || 'distance' in bodyObj) {
                bodyObj.dist = prefs.dist;
                bodyObj.distance = prefs.dist;
              }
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

  // 6. Intercept Socket.IO
  function patchSocketIO() {
    if (typeof window.io !== 'function' || window.io.__tdrPatched) return;
    const origIo = window.io;
    window.io = function (...ioArgs) {
      const socket = origIo.apply(this, ioArgs);
      window.__tdrActiveSocket = socket;

      if (socket && !socket.__tdrSocketPatched) {
        socket.__tdrSocketPatched = true;
        const origEmit = socket.emit.bind(socket);
        socket.emit = function (eventName, ...emitArgs) {
          const prefs = getActivePrefs();
          if (emitArgs[0] && typeof emitArgs[0] === 'object') {
            const payload = emitArgs[0];
            const evLower = String(eventName || '').toLowerCase();
            if (
              evLower.includes('room') ||
              evLower.includes('race') ||
              evLower.includes('start') ||
              evLower.includes('lobby') ||
              'lang' in payload ||
              'language' in payload ||
              'diff' in payload ||
              'dist' in payload
            ) {
              payload.lang = prefs.lang;
              payload.language = prefs.lang;
              if ('diff' in payload || 'difficulty' in payload) {
                payload.diff = prefs.diff;
                payload.difficulty = prefs.diff;
              }
              if ('dist' in payload || 'distance' in payload) {
                payload.dist = prefs.dist;
                payload.distance = prefs.dist;
              }
            }
          }
          return origEmit(eventName, ...emitArgs);
        };

        if (typeof socket.onAny === 'function') {
          socket.onAny((eventName, ...evArgs) => {
            for (const arg of evArgs) {
              if (arg && typeof arg === 'object') {
                const roomLang = arg.lang || arg.language || (arg.room && (arg.room.lang || arg.room.language));
                if (roomLang === 'th' || roomLang === 'en') {
                  localStorage.setItem('tdr_coop_lang', roomLang);
                  sessionStorage.setItem('tdr_pref_lang', roomLang);
                  if (typeof window.tdrSyncLobbyLangUI === 'function') {
                    window.tdrSyncLobbyLangUI(roomLang);
                  }
                }
              }
              enforcePrefsOnPayload(arg, getActivePrefs());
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
