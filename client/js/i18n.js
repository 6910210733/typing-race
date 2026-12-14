window.I18N = (function () {
  'use strict';

  const STORAGE_KEY = 'tdr_ui_lang';

  const DICT = {
    en: {
      nav_home: 'Home',
      nav_garage: 'Garage',
      nav_create: 'Create Room',
      nav_join: 'Join Room',
      nav_stats: 'Statistics',
      nav_leaderboard: 'Leaderboard',
      tagline: 'TYPE FAST. DRIVE FAST. WIN THE RACE.',
      hero_badge: 'ARCADE MULTIPLAYER DRAG STRIP',
      hero_desc: 'Control custom dragsters down a straight horizontal strip with pure typing speed and accuracy. Race solo or challenge up to 8 players in real time in English or Thai.',
      btn_quick_race: 'Quick Race (Solo)',
      btn_create_room: 'Create Room',
      btn_join_room: 'Join Room',
      btn_select_car: 'Customize Car',
      how_title: 'How to Play',
      step1_title: '1. Stage Your Machine',
      step1_desc: 'Pick from 8 arcade dragsters, customize your paint color, and set your racer nickname—no registration needed.',
      step2_title: '2. Type to Accelerate',
      step2_desc: 'Every accurate character sends instant torque to your rear wheels. Higher WPM/CPM pushes your car toward the finish line.',
      step3_title: '3. Win the Strip',
      step3_desc: 'Outpace up to 7 rivals across parallel drag lanes, set personal records, and climb the global leaderboard.',
      lb_preview_title: 'Top Speed Leaders',
      view_full_lb: 'Full Leaderboard →',
      guest_notice: 'Guest Mode is device-based. Export your Recovery Code in Statistics to back up or transfer your profile.'
    },
    th: {
      nav_home: 'หน้าแรก',
      nav_garage: 'โรงรถ',
      nav_create: 'สร้างห้องแข่ง',
      nav_join: 'เข้าร่วมห้อง',
      nav_stats: 'สถิติของฉัน',
      nav_leaderboard: 'อันดับผู้เล่น',
      tagline: 'TYPE FAST. DRIVE FAST. WIN THE RACE.',
      hero_badge: 'เกมแข่งรถแดร็กทางตรงแบบเรียลไทม์',
      hero_desc: 'ควบคุมรถแข่งทางตรงด้วยความเร็วและความแม่นยำในการพิมพ์ แข่งคนเดียวหรือดวลกับเพื่อนสูงสุด 8 คันพร้อมกัน รองรับทั้งภาษาไทยและภาษาอังกฤษ',
      btn_quick_race: 'แข่งด่วน (คนเดียว)',
      btn_create_room: 'สร้างห้องแข่ง',
      btn_join_room: 'เข้าห้องด้วยรหัส',
      btn_select_car: 'แต่งรถแข่ง',
      how_title: 'วิธีการเล่น',
      step1_title: '1. เลือกรถคู่ใจ',
      step1_desc: 'เลือกรถแข่งทางตรง 8 สไตล์ ปรับสีตัวถัง และตั้งชื่อนักแข่งได้ทันทีโดยไม่ต้องสมัครสมาชิก',
      step2_title: '2. พิมพ์เร็ว รถพุ่งแรง',
      step2_desc: 'ทุกตัวอักษรที่พิมพ์ถูกต้องจะเปลี่ยนเป็นแรงม้าส่งตรงถึงล้อหลัง ยิ่งพิมพ์เร็วและแม่นยำ รถยิ่งพุ่งเข้าเส้นชัย',
      step3_title: '3. คว้าชัยบนทางตรง',
      step3_desc: 'ประลองความเร็วกับคู่แข่งสูงสุด 8 เลน ทำลายสถิติส่วนตัว และไต่อันดับบนกระดานผู้นำ',
      lb_preview_title: 'อันดับความเร็วสูงสุด',
      view_full_lb: 'ดูอันดับทั้งหมด →',
      guest_notice: 'โหมดผู้เยี่ยมชมบันทึกข้อมูลไว้บนอุปกรณ์นี้ คุณสามารถส่งออกรหัสกู้คืนได้ในหน้าสถิติ'
    }
  };

  function getLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'th' ? 'th' : 'en';
  }

  function setLang(lang) {
    const clean = lang === 'th' ? 'th' : 'en';
    localStorage.setItem(STORAGE_KEY, clean);
    apply();
    window.dispatchEvent(new CustomEvent('tdr:langchange', { detail: { lang: clean } }));
  }

  function t(key) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
  }

  function apply() {
    const lang = getLang();
    document.body.classList.toggle('lang-th', lang === 'th');
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
  }

  return {
    getLang,
    setLang,
    t,
    apply
  };
})();
