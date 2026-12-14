/* ==========================================================================
   TYPING DRAG RACING — V20 PATCHER
   Updates Java & Database Vocabulary Mode:
   - Pure Java & Database keywords in typing prompt (8 / 12 / 18 words per race)
   - Dynamic single-word meaning card below: displays ONLY the word your cursor is currently on!
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const clientDir = path.join(__dirname, 'client');
const coreFixTag = '  <script src="/js/tdr-core-fix.js?v=20"></script>';
const cssTag = '  <link rel="stylesheet" href="/css/modern-arcade-ui.css?v=20">';
const fxTag = '  <script src="/js/car-aero-fx.js?v=20"></script>';
const enhancerTag = '  <script src="/js/typing-box-enhancer.js?v=20"></script>';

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
  const orig = content;

  content = content.replace(/<script[^>]*src="\/js\/tdr-core-fix\.js(?:\?v=\d+)?"[^>]*><\/script>/g, coreFixTag.trim());
  content = content.replace(/<link[^>]*href="\/css\/modern-arcade-ui\.css(?:\?v=\d+)?"[^>]*>/g, cssTag.trim());
  content = content.replace(/<script[^>]*src="\/js\/car-aero-fx\.js(?:\?v=\d+)?"[^>]*><\/script>/g, fxTag.trim());
  content = content.replace(/<script[^>]*src="\/js\/typing-box-enhancer\.js(?:\?v=\d+)?"[^>]*><\/script>/g, enhancerTag.trim());

  if (!content.includes('tdr-core-fix.js')) {
    if (content.includes('<head>')) {
      content = content.replace('<head>', `<head>\n${coreFixTag}`);
    } else if (content.includes('</head>')) {
      content = content.replace('</head>', `${coreFixTag}\n</head>`);
    }
  }

  if (!content.includes('modern-arcade-ui.css') && content.includes('</head>')) {
    content = content.replace('</head>', `${cssTag}\n</head>`);
  }

  if (!content.includes('typing-box-enhancer.js') && content.includes('</body>')) {
    content = content.replace('</body>', `${enhancerTag}\n</body>`);
  }

  if (content !== orig) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ อัปเดต HTML: ${path.relative(__dirname, filePath)}`);
    updated++;
  } else {
    console.log(`ℹ️ อัปเดตไว้แล้ว: ${path.relative(__dirname, filePath)}`);
  }
}

console.log(`\n🎉 อัปเดตไฟล์ V20 (Java & DB Keywords Only + Live Current-Word Meaning) สำเร็จ (${updated} ไฟล์)`);
console.log('💡 รีเฟรชหน้าเว็บ (Ctrl+Shift+R) หรือ git push ขึ้น GitHub แล้วกด Manual Deploy บน Render ได้เลยครับ');
