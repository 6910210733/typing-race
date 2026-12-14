/* ==========================================================================
   TYPING DRAG RACING — V16 FULL-SITE MOTORSPORT UI PATCHER
   Applies the new visual theme across ALL HTML pages while preserving 100%
   of existing game logic, V15 prompt pools, Turbo SFX, and Socket.IO systems!
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const clientDir = path.join(__dirname, 'client');
const cssTag = '  <link rel="stylesheet" href="/css/modern-arcade-ui.css?v=16">';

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

  // Bump stylesheet version to v=16 so browser loads the new UI immediately
  content = content.replace(
    /<link[^>]*href="\/css\/modern-arcade-ui\.css(?:\?v=\d+)?"[^>]*>/g,
    cssTag.trim()
  );

  if (!content.includes('modern-arcade-ui.css') && content.includes('</head>')) {
    content = content.replace('</head>', `${cssTag}\n</head>`);
  }

  if (content !== orig) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ อัปเดต UI หน้าเว็บ: ${path.relative(__dirname, filePath)}`);
    updated++;
  } else {
    console.log(`ℹ️ อัปเดตไว้แล้ว: ${path.relative(__dirname, filePath)}`);
  }
}

console.log(`\n🎉 อัปเกรด UI ใหม่ทั้งเว็บสำเร็จ (${updated} ไฟล์) โดยไม่กระทบระบบเดิม!`);
console.log('💡 รีเฟรชหน้าเว็บ (Ctrl+F5) หรือ git push ขึ้น GitHub เพื่ออัปเดตบนเว็บจริงได้เลยครับ');
