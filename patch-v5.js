/* ==========================================================================
   TYPING DRAG RACING — V5 PATCHER
   Applies:
   1. Replaces native "3 2 1" countdown with Red -> Green Drag Light
   2. Strict Backspace-only lock when typing a wrong character
   3. Co-op Lobby Language Selector (English / Thai)
   ========================================================================== */

const fs = require('fs');
const path = require('path');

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

if (!fs.existsSync(clientDir)) {
  console.error('❌ ไม่พบโฟลเดอร์ client กรุณาวางไฟล์ทั้งหมดไว้ใน D:\\typing-drag-racing');
  process.exit(1);
}

const htmlFiles = walkFiles(clientDir, '.html');
let updated = 0;

for (const filePath of htmlFiles) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  if (!content.includes('tdr-core-fix.js')) {
    if (content.includes('<head>')) {
      content = content.replace('<head>', `<head>\n${coreFixTag}`);
      modified = true;
    } else if (content.includes('</head>')) {
      content = content.replace('</head>', `${coreFixTag}\n</head>`);
      modified = true;
    }
  }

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
    console.log(`✅ อัปเดต HTML: ${path.relative(__dirname, filePath)}`);
    updated++;
  } else {
    console.log(`ℹ️ อัปเดตไว้แล้ว: ${path.relative(__dirname, filePath)}`);
  }
}

console.log(`\n🎉 อัปเดตไฟล์ V5 สำเร็จ (${updated} ไฟล์)`);
console.log('💡 อย่าลืม git push ขึ้น GitHub หากต้องการอัปเดตบนเว็บ onrender.com ด้วยครับ');
