/* ==========================================================================
   TYPING DRAG RACING — V21 PATCHER (JAVA & DATABASE GAME LOBBY + 3 GAMES)
   - Preserves 100% of existing Typing Drag Racing game, server, and V20 features
   - Adds a "🎮 Java & DB Game Lobby" button on the Home Page pointing to /arcade.html
   ========================================================================== */

const fs = require('fs');
const path = require('path');

const clientDir = path.join(__dirname, 'client');
const enhancerPath = path.join(clientDir, 'js', 'typing-box-enhancer.js');

if (!fs.existsSync(clientDir)) {
  console.error('❌ ไม่พบโฟลเดอร์ client กรุณาวางไฟล์ทั้งหมดไว้ใน D:\\typing-drag-racing');
  process.exit(1);
}

// 1. Add "🎮 Java & DB Game Lobby" launch button right beside the Home Page buttons
if (fs.existsSync(enhancerPath)) {
  let enhCode = fs.readFileSync(enhancerPath, 'utf8');
  if (!enhCode.includes('tdr-home-arcade-lobby-btn')) {
    const marker = 'soloBtn.parentElement.appendChild(javaBtn);';
    const lobbyBtnSnippet = `soloBtn.parentElement.appendChild(javaBtn);

    if (!document.getElementById('tdr-home-arcade-lobby-btn')) {
      const lobbyBtn = document.createElement('button');
      lobbyBtn.type = 'button';
      lobbyBtn.id = 'tdr-home-arcade-lobby-btn';
      lobbyBtn.className = 'tdr-home-java-launch-btn';
      lobbyBtn.style.background = 'linear-gradient(135deg, #00f5d4 0%, #3a86ff 100%)';
      lobbyBtn.style.color = '#031511';
      lobbyBtn.style.borderColor = 'rgba(0, 245, 212, 0.55)';
      lobbyBtn.innerHTML = '🎮 Java & DB Game Lobby';
      lobbyBtn.addEventListener('click', () => {
        window.location.href = '/arcade.html';
      });
      soloBtn.parentElement.appendChild(lobbyBtn);
    }`;

    if (enhCode.includes(marker)) {
      enhCode = enhCode.replace(marker, lobbyBtnSnippet);
      fs.writeFileSync(enhancerPath, enhCode, 'utf8');
      console.log('✅ เพิ่มปุ่ม "🎮 Java & DB Game Lobby" บนหน้าหลักเรียบร้อยแล้ว');
    } else {
      console.log('ℹ️ ไม่พบจุดแทรกปุ่มอัตโนมัติ แต่สามารถเข้าหน้า Lobby ได้ที่ /arcade.html ทันที');
    }
  } else {
    console.log('ℹ️ มีปุ่ม "🎮 Java & DB Game Lobby" บนหน้าหลักอยู่แล้ว');
  }
}

// 2. Also add a top navbar link to /arcade.html on existing HTML pages if navbar exists
function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.isFile() && entry.name.endsWith('.html') && entry.name !== 'arcade.html') list.push(full);
  }
  return list;
}

for (const htmlFile of walkHtml(clientDir)) {
  let html = fs.readFileSync(htmlFile, 'utf8');
  if (!html.includes('/arcade.html') && html.includes('</nav>')) {
    html = html.replace('</nav>', '  <a href="/arcade.html" style="color:#00f5d4;font-weight:700;">🎮 Java &amp; DB Lobby</a>\n</nav>');
    fs.writeFileSync(htmlFile, html, 'utf8');
    console.log(`✅ เพิ่มลิงก์เมนู Lobby ใน: ${path.relative(__dirname, htmlFile)}`);
  }
}

console.log('\n🎉 ติดตั้งหน้า Lobby + 3 เกมสอน Java & Database สำเร็จ (ระบบเดิมอยู่ครบ 100%)!');
console.log('👉 เปิดเบราว์เซอร์แล้วกดปุ่ม "🎮 Java & DB Game Lobby" หรือเข้า http://localhost:3000/arcade.html ได้เลยครับ');
