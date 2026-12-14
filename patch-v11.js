/* ==========================================================================
   TYPING DRAG RACING — V11 PATCHER
   Applies:
   1. Clean, simple, single-layer Telemetry HUD cards (no triple-nested boxes)
   2. Web Audio API Twin-Turbo Typing Sound Engine (Spool + Blow-Off Valve + Backfire)
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const clientDir = path.join(__dirname, 'client');
const coreFixTag = '  <script src="/js/tdr-core-fix.js?v=11"></script>';
const cssTag = '  <link rel="stylesheet" href="/css/modern-arcade-ui.css?v=11">';
const fxTag = '  <script src="/js/car-aero-fx.js?v=11"></script>';
const enhancerTag = '  <script src="/js/typing-box-enhancer.js?v=11"></script>';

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

  if (!content.includes('car-aero-fx.js') && content.includes('</body>')) {
    content = content.replace('</body>', `${fxTag}\n</body>`);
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

console.log(`\n🎉 อัปเดตไฟล์ V11 (Clean HUD + Turbo Typing Sound) สำเร็จ (${updated} ไฟล์)`);
console.log('💡 อย่าลืม git push ขึ้น GitHub เพื่ออัปเดตบนเว็บ onrender.com ด้วยครับ');
