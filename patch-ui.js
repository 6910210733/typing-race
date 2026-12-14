/* ==========================================================================
   TYPING DRAG RACING — SAFE HTML PATCHER
   รันคำสั่ง: node patch-ui.js (เพื่อเชื่อมไฟล์ CSS & CarAeroFX เข้ากับหน้าเว็บทั้งหมด)
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const clientDir = path.join(__dirname, 'client');
const cssTag = '  <link rel="stylesheet" href="/css/modern-arcade-ui.css">';
const jsTag = '  <script src="/js/car-aero-fx.js"></script>';

function findHtmlFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findHtmlFiles(fullPath, results);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

if (!fs.existsSync(clientDir)) {
  console.error('❌ ไม่พบโฟลเดอร์ client กรุณาวางไฟล์ทั้งหมดไว้ในโฟลเดอร์หลักของโปรเจกต์ (D:\\typing-drag-racing)');
  process.exit(1);
}

const htmlFiles = findHtmlFiles(clientDir);
if (htmlFiles.length === 0) {
  console.error('❌ ไม่พบไฟล์ .html ในโฟลเดอร์ client');
  process.exit(1);
}

let patchedCount = 0;

for (const filePath of htmlFiles) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // สำรองไฟล์ต้นฉบับไว้ก่อน (.bak) หากยังไม่เคยสำรอง
  const bakPath = `${filePath}.bak`;
  if (!fs.existsSync(bakPath)) {
    fs.writeFileSync(bakPath, content, 'utf8');
  }

  // เพิ่มลิงก์ CSS ใหม่ก่อนปิด </head>
  if (!content.includes('modern-arcade-ui.css') && content.includes('</head>')) {
    content = content.replace('</head>', `${cssTag}\n</head>`);
    modified = true;
  }

  // เพิ่มสคริปต์ CarAeroFX ก่อนปิด </body>
  if (!content.includes('car-aero-fx.js') && content.includes('</body>')) {
    content = content.replace('</body>', `${jsTag}\n</body>`);
    modified = true;
  }

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ อัปเดตเรียบร้อย: ${path.relative(__dirname, filePath)}`);
    patchedCount++;
  } else {
    console.log(`ℹ️ ติดตั้งไว้แล้ว: ${path.relative(__dirname, filePath)}`);
  }
}

console.log(`\n🎉 เสร็จสมบูรณ์! อัปเดตทั้งหมด ${patchedCount} ไฟล์ — กด Ctrl + Shift + R ในเบราว์เซอร์เพื่อดู UI และเอฟเฟกต์ใหม่ได้เลย`);
