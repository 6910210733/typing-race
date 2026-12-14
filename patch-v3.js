/* ==========================================================================
   TYPING DRAG RACING — V3 COMPLETE PATCHER
   1. Injects tdr-core-fix.js into <head> BEFORE race.js (fixes Thai words like รู้ & difficulty)
   2. Scans client/js/*.js to patch any hardcoded grapheme cluster splitters
   3. Seeds full Thai & English prompts across all difficulties and syncs grapheme_count
   ========================================================================== */

const fs = require('fs');
const path = require('path');

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

loadEnv(path.join(__dirname, '.env'));

const clientDir = path.join(__dirname, 'client');
const coreFixTag = '  <script src="/js/tdr-core-fix.js"></script>';
const cssTag = '  <link rel="stylesheet" href="/css/modern-arcade-ui.css">';
const fxTag = '  <script src="/js/car-aero-fx.js"></script>';
const enhancerTag = '  <script src="/js/typing-box-enhancer.js"></script>';

function walkFiles(dir, ext, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(fullPath, ext, results);
    else if (entry.isFile() && entry.name.endsWith(ext)) results.push(fullPath);
  }
  return results;
}

function patchHtmlFiles() {
  if (!fs.existsSync(clientDir)) {
    console.error('❌ ไม่พบโฟลเดอร์ client กรุณาวางไฟล์ทั้งหมดไว้ใน D:\\typing-drag-racing');
    process.exit(1);
  }

  const htmlFiles = walkFiles(clientDir, '.html');
  let updated = 0;

  for (const filePath of htmlFiles) {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // 1. Place tdr-core-fix.js right after <head> so it runs BEFORE any game script!
    if (!content.includes('tdr-core-fix.js')) {
      if (content.includes('<head>')) {
        content = content.replace('<head>', `<head>\n${coreFixTag}`);
        modified = true;
      } else if (content.includes('</head>')) {
        content = content.replace('</head>', `${coreFixTag}\n</head>`);
        modified = true;
      }
    }

    // 2. Ensure modern-arcade-ui.css is in <head>
    if (!content.includes('modern-arcade-ui.css') && content.includes('</head>')) {
      content = content.replace('</head>', `${cssTag}\n</head>`);
      modified = true;
    }

    // 3. Ensure car-aero-fx.js and typing-box-enhancer.js are before </body>
    if (!content.includes('car-aero-fx.js') && content.includes('</body>')) {
      content = content.replace('</body>', `${fxTag}\n</body>`);
      modified = true;
    }
    if (!content.includes('typing-box-enhancer.js') && content.includes('</body>')) {
      content = content.replace('</body>', `${enhancerTag}\n</body>`);
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ อัปเดต HTML: ${path.relative(__dirname, filePath)}`);
      updated++;
    }
  }
  console.log(`📄 อัปเดตไฟล์ HTML ทั้งหมด ${updated} ไฟล์\n`);
}

function patchClientScriptsForThai() {
  const jsFiles = walkFiles(clientDir, '.js');
  const ignoreNames = new Set(['tdr-core-fix.js', 'car-aero-fx.js', 'typing-box-enhancer.js']);
  let patchedJs = 0;

  for (const filePath of jsFiles) {
    if (ignoreNames.has(path.basename(filePath))) continue;
    let code = fs.readFileSync(filePath, 'utf8');
    let nextCode = code;

    // Replace regex Thai grapheme clusterers if present so Thai combining vowels/tones type key-by-key
    nextCode = nextCode.replace(/\\P\{M\}\\p\{M\}\*/g, '\\P{M}|\\p{M}');

    if (nextCode !== code) {
      const bakPath = `${filePath}.v3.bak`;
      if (!fs.existsSync(bakPath)) fs.writeFileSync(bakPath, code, 'utf8');
      fs.writeFileSync(filePath, nextCode, 'utf8');
      console.log(`✅ ปรับระบบแยกตัวอักษรไทยใน: ${path.relative(__dirname, filePath)}`);
      patchedJs++;
    }
  }
  if (patchedJs === 0) {
    console.log('ℹ️ ระบบแยกตัวอักษรไทยทำงานผ่าน tdr-core-fix.js เรียบร้อย');
  }
}

const ALL_PROMPTS = [
  // Thai - Easy
  ['เสียงเครื่องยนต์คำรามก้องสนามแข่งทางตรง เมื่อไฟเขียวสว่างขึ้นรถทุกคันก็พุ่งทะยานไปข้างหน้า', 'th', 'easy', 'short'],
  ['รู้จังหวะการกดแป้นพิมพ์ที่แม่นยำและสม่ำเสมอคือกุญแจสำคัญในการทำความเร็วสูงสุดบนสนามแข่ง', 'th', 'easy', 'short'],
  ['วางนิ้วบนแป้นพิมพ์ให้ถูกตำแหน่ง ตั้งสมาธิให้มั่นคง แล้วเร่งความเร็วแซงคู่แข่งเข้าสู่เส้นชัย', 'th', 'easy', 'short'],
  ['แสงไฟนีออนสะท้อนบนพื้นถนนยางมะตอยขณะที่รถแข่งเร่งเครื่องผ่านระยะควอเตอร์ไมล์อย่างรวดเร็ว', 'th', 'easy', 'medium'],
  ['ทุกตัวอักษรที่พิมพ์ถูกต้องจะเปลี่ยนเป็นแรงม้าส่งตรงลงสู่ล้อหลังเพื่อพุ่งทะยานสู่เส้นชัย', 'th', 'easy', 'medium'],
  ['คู่แข่งที่อยู่ด้านหน้ากำลังเร่งเครื่องหนี กดแป้นพิมพ์ให้ต่อเนื่องเพื่อแซงขึ้นเป็นอันดับหนึ่ง', 'th', 'easy', 'long'],

  // Thai - Normal
  ['ไฟสัญญาณสีแดงดับลงและเปลี่ยนเป็นสีเขียวสว่างจ้า ทันทีที่ล้อหลังบดลงบนพื้นแทร็กที่อุ่นกำลังดี รถแข่งก็พุ่งทะยานออกจากเส้นสตาร์ท', 'th', 'normal', 'short'],
  ['เทอร์โบคู่เริ่มทำงานเต็มประสิทธิภาพพร้อมแรงบิดมหาศาลที่ส่งตรงลงสู่ล้อหลัง เมื่อจังหวะการพิมพ์ของคุณต่อเนื่องไม่มีสะดุด รถแข่งจะปลดล็อกความเร็วสูงสุดทันที', 'th', 'normal', 'medium'],
  ['การแข่งขันแดร็กเรซซิ่งวัดกันที่จังหวะออกตัวและอัตราเร่งทางตรง ไม่มีทางโค้งให้ผ่อนคันเร่ง มีเพียงความเร็วและความแม่นยำของปลายนิ้วที่จะพาคุณคว้าชัยชนะ', 'th', 'normal', 'medium'],
  ['รู้ทันจังหวะการเปลี่ยนเกียร์และรักษาความแม่นยำให้สูงกว่าเก้าสิบห้าเปอร์เซ็นต์ตลอดช่วงกลางสนาม จะช่วยรักษาระดับบูสต์ของเทอร์โบให้ทำงานต่อเนื่องจนถึงเส้นชัย', 'th', 'normal', 'medium'],
  ['อากาศเย็นยามค่ำคืนช่วยเพิ่มประสิทธิภาพการเผาไหม้ของเครื่องยนต์ ทำให้รอบเครื่องกวาดขึ้นสู่โซนสีแดงได้อย่างรวดเร็วและส่งรถพุ่งทะยานไปข้างหน้าอย่างดุดัน', 'th', 'normal', 'long'],

  // Thai - Hard
  ['เซ็นเซอร์วัดอุณหภูมิไอเสียและแรงดันบูสต์ทำงานประสานกันยี่สิบครั้งต่อวินาที ขณะที่ปลายนิ้วของคุณถ่ายทอดคำสั่งผ่านแป้นพิมพ์ด้วยความเร็วสูง', 'th', 'hard', 'short'],
  ['ระบบเกียร์ซีเควนเชียลเปลี่ยนอัตราทดภายในเวลาเพียงสี่สิบห้ามิลลิวินาที แรงกดอากาศจากสปอยเลอร์หลังช่วยยึดเกาะพื้นสนามอย่างมั่นคงขณะที่เข็มวัดความเร็วพุ่งทะลุขีดจำกัด', 'th', 'hard', 'medium'],
  ['โครงสร้างตัวถังคาร์บอนไฟเบอร์น้ำหนักเบาผสานกับระบบขับเคลื่อนไฟฟ้าแรงดันสูงสร้างอัตราเร่งจากศูนย์ถึงหนึ่งร้อยกิโลเมตรต่อชั่วโมงภายในเวลาไม่ถึงสองวินาที พร้อมระบบควบคุมการทรงตัวอัจฉริยะ', 'th', 'hard', 'long'],
  ['ภายใต้แสงสปอตไลต์ขนาดใหญ่รอบสนามแข่ง นักแข่งทุกคนต่างจดจ่ออยู่กับหน้าจอมาตรวัดและจังหวะการกดแป้นพิมพ์ที่ไร้ข้อผิดพลาด เพราะเพียงเสี้ยววินาทีเดียวก็สามารถตัดสินแชมป์ของรายการนี้ได้', 'th', 'hard', 'long'],

  // English - Easy
  ['Midnight floodlights illuminate the quarter mile strip as twin turbo engines roar at the starting line.', 'en', 'easy', 'short'],
  ['Smooth finger placement and steady rhythm unlock maximum acceleration down the straight asphalt track.', 'en', 'easy', 'medium'],
  ['Carbon fiber splitters slice through the rushing wind while rear slicks grip the warm racing surface.', 'en', 'easy', 'long'],

  // English - Normal
  ['Launch control holds engine revolutions at the optimal torque curve until the final red light drops.', 'en', 'normal', 'short'],
  ['Every clean word feeds high-octane boost straight into the combustion chamber, pushing your speedometer higher while leaving rival racers trailing in your slipstream.', 'en', 'normal', 'medium'],
  ['Aerodynamic downforce presses the chassis firmly onto the track at high velocity, allowing precision typists to maintain peak top speed all the way to the checkered flag.', 'en', 'normal', 'long'],

  // English - Hard
  ['Sequential gearboxes slam ratios in forty-five milliseconds while active aerodynamic flaps balance downforce.', 'en', 'hard', 'short'],
  ['Telemetry sensors monitor exhaust gas temperatures, boost pressure, and wheel slip twenty times per second while zero-latency keystrokes propel the prototype hypercar.', 'en', 'hard', 'medium'],
  ['Precision mechanical switches register every actuation cleanly at over one hundred words per minute, channeling uninterrupted kinetic energy straight through the drivetrain to shatter track records.', 'en', 'hard', 'long']
];

async function updateDatabase() {
  let mysql;
  try {
    mysql = require('mysql2/promise');
  } catch {
    console.log('⚠️ ไม่พบ mysql2 ข้ามขั้นตอนอัปเดตฐานข้อมูล');
    return;
  }

  const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sixtysix_frequently',
    charset: 'utf8mb4'
  };

  console.log(`\n🔌 กำลังเชื่อมต่อฐานข้อมูล ${dbConfig.database}...`);
  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    let inserted = 0;

    for (const [content, language, difficulty, distanceCategory] of ALL_PROMPTS) {
      const [rows] = await conn.execute(
        'SELECT text_id FROM typing_texts WHERE content = ? AND difficulty = ? AND distance_category = ? LIMIT 1',
        [content, difficulty, distanceCategory]
      );
      if (rows.length === 0) {
        const charLen = Array.from(content).length;
        await conn.execute(
          'INSERT INTO typing_texts (content, language, difficulty, distance_category, grapheme_count, is_active) VALUES (?, ?, ?, ?, ?, 1)',
          [content, language, difficulty, distanceCategory, charLen]
        );
        inserted++;
      }
    }

    // Sync grapheme_count to CHAR_LENGTH so Thai code points match database count 1:1
    await conn.execute('UPDATE typing_texts SET grapheme_count = CHAR_LENGTH(content)');

    console.log(`✅ เพิ่มประโยคใหม่ครบทุกระดับสำเร็จ ${inserted} รายการ และซิงก์ตัวนับอักษรภาษาไทยเรียบร้อย!`);
  } catch (err) {
    console.error('⚠️ เชื่อมต่อฐานข้อมูลไม่สำเร็จ:', err.message);
  } finally {
    if (conn) await conn.end();
  }
}

(async () => {
  patchHtmlFiles();
  patchClientScriptsForThai();
  await updateDatabase();
  console.log('\n🎉 ติดตั้งแพตช์ V3 สำเร็จ! กลับไปที่ Chrome แล้วกด Ctrl + Shift + R ได้เลย');
})();
