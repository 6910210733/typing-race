/* ==========================================================================
   TYPING DRAG RACING — ONE-CLICK THAI PROMPTS & TYPING BOX FIXER
   1. Patches HTML files to include typing-box-enhancer.js
   2. Connects to MySQL via .env and inserts fresh Thai & English prompts
   ========================================================================== */

const fs = require('fs');
const path = require('path');

// Load .env manually without extra dependencies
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
const cssTag = '  <link rel="stylesheet" href="/css/modern-arcade-ui.css">';
const fxTag = '  <script src="/js/car-aero-fx.js"></script>';
const enhancerTag = '  <script src="/js/typing-box-enhancer.js"></script>';

function findHtmlFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) findHtmlFiles(fullPath, results);
    else if (entry.isFile() && entry.name.endsWith('.html')) results.push(fullPath);
  }
  return results;
}

function patchHtmlFiles() {
  if (!fs.existsSync(clientDir)) {
    console.error('❌ ไม่พบโฟลเดอร์ client กรุณาวางไฟล์ไว้ในโฟลเดอร์หลักของโปรเจกต์');
    process.exit(1);
  }
  const htmlFiles = findHtmlFiles(clientDir);
  let count = 0;

  for (const filePath of htmlFiles) {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    if (!content.includes('modern-arcade-ui.css') && content.includes('</head>')) {
      content = content.replace('</head>', `${cssTag}\n</head>`);
      modified = true;
    }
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
      console.log(`✅ อัปเดตหน้าเว็บเรียบร้อย: ${path.relative(__dirname, filePath)}`);
      count++;
    } else {
      console.log(`ℹ️ อัปเดตไว้แล้ว: ${path.relative(__dirname, filePath)}`);
    }
  }
  console.log(`📄 อัปเดตไฟล์ HTML ทั้งหมด ${count} ไฟล์\n`);
}

const NEW_PROMPTS = [
  // Thai - Easy / Short
  ['เสียงเครื่องยนต์คำรามก้องสนามแข่งทางตรง เมื่อไฟเขียวสว่างขึ้นรถทุกคันก็พุ่งทะยานไปข้างหน้า', 'th', 'easy', 'short'],
  ['การพิมพ์สัมผัสที่แม่นยำและสม่ำเสมอคือกุญแจสำคัญในการทำความเร็วสูงสุดบนสนามแข่งยามค่ำคืน', 'th', 'easy', 'short'],
  ['วางนิ้วบนแป้นพิมพ์ให้ถูกตำแหน่ง ตั้งสมาธิให้มั่นคง แล้วเร่งความเร็วแซงคู่แข่งเข้าสู่เส้นชัย', 'th', 'easy', 'short'],
  ['แสงไฟนีออนสะท้อนบนพื้นถนนยางมะตอยขณะที่รถแข่งเร่งเครื่องผ่านระยะควอเตอร์ไมล์อย่างรวดเร็ว', 'th', 'easy', 'short'],
  ['ทุกตัวอักษรที่พิมพ์ถูกต้องจะเปลี่ยนเป็นแรงม้าส่งตรงลงสู่ล้อหลังเพื่อพุ่งทะยานสู่เส้นชัย', 'th', 'easy', 'short'],
  ['จังหวะออกตัวที่ดีคือก้าวแรกสู่ชัยชนะ กดแป้นพิมพ์ให้แม่นยำแล้วปล่อยให้รถพุ่งทะยานไปข้างหน้า', 'th', 'easy', 'short'],

  // Thai - Normal / Medium
  ['เทอร์โบคู่เริ่มทำงานเต็มประสิทธิภาพพร้อมแรงบิดมหาศาลที่ส่งตรงลงสู่ล้อหลัง เมื่อจังหวะการพิมพ์ของคุณต่อเนื่องไม่มีสะดุด รถแข่งจะปลดล็อกความเร็วสูงสุดทันที', 'th', 'normal', 'medium'],
  ['การแข่งขันแดร็กเรซซิ่งวัดกันที่จังหวะออกตัวและอัตราเร่งทางตรง ไม่มีทางโค้งให้ผ่อนคันเร่ง มีเพียงความเร็วและความแม่นยำของปลายนิ้วที่จะพาคุณคว้าชัยชนะ', 'th', 'normal', 'medium'],
  ['ไฟสัญญาณสีเหลืองกะพริบไล่ระดับลงมาทีละดวง ขณะที่นักแข่งทั้งแปดคนเตรียมพร้อมอยู่ที่เส้นสตาร์ท ทันทีที่ไฟเขียวติดขึ้นเสียงยางบดถนนก็ดังสนั่นไปทั่วสนาม', 'th', 'normal', 'medium'],
  ['อากาศเย็นยามค่ำคืนช่วยเพิ่มประสิทธิภาพการเผาไหม้ของเครื่องยนต์ ทำให้รอบเครื่องกวาดขึ้นสู่โซนสีแดงได้อย่างรวดเร็วและส่งรถพุ่งทะยานไปข้างหน้าอย่างดุดัน', 'th', 'normal', 'medium'],
  ['การรักษาความแม่นยำให้สูงกว่าเก้าสิบห้าเปอร์เซ็นต์ตลอดช่วงกลางสนามจะช่วยรักษาระดับบูสต์ของเทอร์โบให้ทำงานต่อเนื่องจนถึงเส้นชัยโดยไม่เสียจังหวะ', 'th', 'normal', 'medium'],
  ['ยางหลังสลิคขนาดใหญ่ยึดเกาะพื้นแทร็กที่อุ่นกำลังดี ส่งถ่ายพละกำลังกว่าหนึ่งพันแรงม้าลงสู่พื้นถนนอย่างเต็มเม็ดเต็มหน่วยตั้งแต่วินาทีแรกที่ออกตัว', 'th', 'normal', 'medium'],

  // Thai - Hard / Long
  ['ระบบเกียร์ซีเควนเชียลเปลี่ยนอัตราทดภายในเวลาเพียงสี่สิบห้ามิลลิวินาที แรงกดอากาศจากสปอยเลอร์หลังช่วยยึดเกาะพื้นสนามอย่างมั่นคงขณะที่เข็มวัดความเร็วพุ่งทะลุขีดจำกัดในโค้งสุดท้ายของระยะควอเตอร์ไมล์', 'th', 'hard', 'long'],
  ['โครงสร้างตัวถังคาร์บอนไฟเบอร์น้ำหนักเบาผสานกับระบบขับเคลื่อนไฟฟ้าแรงดันสูงสร้างอัตราเร่งจากศูนย์ถึงหนึ่งร้อยกิโลเมตรต่อชั่วโมงภายในเวลาไม่ถึงสองวินาที พร้อมระบบควบคุมการทรงตัวอัจฉริยะ', 'th', 'hard', 'long'],
  ['ภายใต้แสงสปอตไลต์ขนาดใหญ่รอบสนามแข่ง นักแข่งทุกคนต่างจดจ่ออยู่กับหน้าจอมาตรวัดและจังหวะการกดแป้นพิมพ์ที่ไร้ข้อผิดพลาด เพราะเพียงเสี้ยววินาทีเดียวก็สามารถตัดสินแชมป์ของรายการนี้ได้', 'th', 'hard', 'long'],

  // English - Easy / Short
  ['Midnight floodlights illuminate the quarter mile strip as twin turbo engines roar at the starting line.', 'en', 'easy', 'short'],
  ['Smooth finger placement and steady rhythm unlock maximum acceleration down the straight asphalt track.', 'en', 'easy', 'short'],
  ['Carbon fiber splitters slice through the rushing wind while rear slicks grip the warm racing surface.', 'en', 'easy', 'short'],
  ['Focus your eyes on the upcoming words and let clean keystrokes power your machine past the finish.', 'en', 'easy', 'short'],

  // English - Normal / Medium
  ['Every clean word feeds high-octane boost straight into the combustion chamber, pushing your speedometer higher while leaving rival racers trailing in your slipstream.', 'en', 'normal', 'medium'],
  ['Aerodynamic downforce presses the chassis firmly onto the track at high velocity, allowing precision typists to maintain peak top speed all the way to the checkered flag.', 'en', 'normal', 'medium'],
  ['Launch control holds engine revolutions at the optimal torque curve until the final amber light drops, turning instant reaction time into an unbeatable holeshot lead.', 'en', 'normal', 'medium'],

  // English - Hard / Long
  ['Telemetry sensors monitor exhaust gas temperatures, boost pressure, and wheel slip twenty times per second while zero-latency keystrokes propel the prototype hypercar past the speed trap.', 'en', 'hard', 'long'],
  ['Precision mechanical switches register every actuation cleanly at over one hundred words per minute, channeling uninterrupted kinetic energy straight through the drivetrain to shatter track records.', 'en', 'hard', 'long']
];

function countGraphemes(text, lang) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const seg = new Intl.Segmenter(lang === 'th' ? 'th' : 'en', { granularity: 'grapheme' });
    return Array.from(seg.segment(text)).length;
  }
  return Array.from(text).length;
}

async function seedDatabasePrompts() {
  let mysql;
  try {
    mysql = require('mysql2/promise');
  } catch {
    console.log('⚠️ ไม่พบ mysql2 ข้ามขั้นตอนเพิ่มคำศัพท์ลงฐานข้อมูล (ใช้ไฟล์ database/extra-prompts.sql แทนได้)');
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

  console.log(`🔌 กำลังเชื่อมต่อฐานข้อมูล ${dbConfig.database} บน ${dbConfig.host}...`);
  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    let inserted = 0;

    for (const [content, language, difficulty, distanceCategory] of NEW_PROMPTS) {
      const [rows] = await conn.execute(
        'SELECT text_id FROM typing_texts WHERE content = ? LIMIT 1',
        [content]
      );
      if (rows.length === 0) {
        const gCount = countGraphemes(content, language);
        await conn.execute(
          'INSERT INTO typing_texts (content, language, difficulty, distance_category, grapheme_count, is_active) VALUES (?, ?, ?, ?, ?, 1)',
          [content, language, difficulty, distanceCategory, gCount]
        );
        inserted++;
      }
    }

    console.log(`✅ เพิ่มประโยคคำศัพท์ใหม่ (ภาษาไทย + อังกฤษ) สำเร็จ ${inserted} รายการ!`);
  } catch (err) {
    console.error('⚠️ เชื่อมต่อฐานข้อมูลไม่สำเร็จ:', err.message);
  } finally {
    if (conn) await conn.end();
  }
}

(async () => {
  patchHtmlFiles();
  await seedDatabasePrompts();
  console.log('\n🎉 เสร็จสมบูรณ์! กลับไปที่เบราว์เซอร์แล้วกด Ctrl + Shift + R เพื่อเริ่มพิมพ์ได้เลย');
})();
