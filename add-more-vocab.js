<<<<<<< HEAD
const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'client', 'js', 'tdr-core-fix.js');
if (!fs.existsSync(targetFile)) {
  console.error('❌ ไม่พบไฟล์ client/js/tdr-core-fix.js');
  process.exit(1);
}

let code = fs.readFileSync(targetFile, 'utf8');

if (code.includes('jdb-easy-23')) {
  console.log('ℹ️ เพิ่มชุดคำศัพท์ใหม่เข้าไปแล้วก่อนหน้านี้');
  process.exit(0);
}

const NEW_JAVA_DB_EASY = [
  { id: 'jdb-easy-23', topic: 'java', term: 'if else', category: 'Java Control Flow', meaningTh: 'คำสั่งตรวจสอบเงื่อนไขทางตรรกศาสตร์ หากเงื่อนไขเป็นจริง (true) จะทำในบล็อก if หากเป็นเท็จ (false) จะทำใน else', example: 'if (speed > 200) { boost(); } else { accelerate(); }' },
  { id: 'jdb-easy-24', topic: 'java', term: 'for', category: 'Java Loop', meaningTh: 'คำสั่งวนซ้ำแบบรู้จำนวนรอบที่แน่นอน ประกอบด้วยค่าเริ่มต้น เงื่อนไขหยุด และตัวเพิ่ม/ลดค่า', example: 'for (int i = 0; i < 5; i++) { System.out.println(i); }' },
  { id: 'jdb-easy-25', topic: 'java', term: 'while', category: 'Java Loop', meaningTh: 'คำสั่งวนซ้ำที่จะทำงานต่อเนื่องตราบใดที่เงื่อนไขยังคงเป็นจริง (ตรวจสอบเงื่อนไขก่อนเริ่มแต่ละรอบ)', example: 'while (fuel > 0) { drive(); }' },
  { id: 'jdb-easy-26', topic: 'java', term: 'switch', category: 'Java Control Flow', meaningTh: 'คำสั่งเลือกทำงานหลายทางเลือก (case) จากค่าของตัวแปรเดียว ช่วยให้โค้ดอ่านง่ายกว่า if-else ซ้อนหลายชั้น', example: 'switch (gear) { case 1: rpm = 3000; break; }' },
  { id: 'jdb-easy-27', topic: 'java', term: 'break', category: 'Java Control Flow', meaningTh: 'คำสั่งหยุดการทำงานของลูป (for/while) หรือบล็อก switch ทันทีแล้วกระโดดออกไปทำคำสั่งถัดไป', example: 'if (crashed) { break; }' },
  { id: 'jdb-easy-28', topic: 'java', term: 'continue', category: 'Java Control Flow', meaningTh: 'คำสั่งข้ามการทำงานที่เหลือในรอบปัจจุบันของลูป เพื่อกระโดดไปเริ่มวนซ้ำรอบถัดไปทันที', example: 'if (isBot) { continue; }' },
  { id: 'jdb-easy-29', topic: 'java', term: 'import', category: 'Java Structure', meaningTh: 'คำสั่งนำเข้าคลาสหรือไลบรารีจากแพ็กเกจอื่นมาใช้งานในไฟล์ปัจจุบัน เช่น ArrayList หรือ Scanner', example: 'import java.util.ArrayList;' },
  { id: 'jdb-easy-30', topic: 'java', term: 'package', category: 'Java Structure', meaningTh: 'การระบุชื่อโฟลเดอร์หรือหมวดหมู่ของคลาส เพื่อจัดระเบียบโปรเจกต์ขนาดใหญ่และป้องกันชื่อคลาสซ้ำกัน', example: 'package com.typingrace.model;' },
  { id: 'jdb-easy-31', topic: 'java', term: 'char', category: 'Java Data Type', meaningTh: 'ชนิดข้อมูลพื้นฐานสำหรับเก็บตัวอักษรหรือสัญลักษณ์เพียง 1 ตัว โดยต้องครอบด้วยเครื่องหมายคำพูดเดี่ยว (\'...\')', example: "char grade = 'A';" },
  { id: 'jdb-easy-32', topic: 'java', term: 'long', category: 'Java Data Type', meaningTh: 'ชนิดข้อมูลตัวเลขจำนวนเต็มขนาดใหญ่ (64-bit) ใช้เก็บค่าที่เกินขอบเขตของ int เช่น เวลา Timestamp', example: 'long startTime = System.currentTimeMillis();' },
  { id: 'jdb-easy-33', topic: 'java', term: 'System.out.println', category: 'Java Output', meaningTh: 'คำสั่งมาตรฐานของ Java สำหรับแสดงข้อความหรือค่าตัวแปรออกทางหน้าจอคอนโซลพร้อมขึ้นบรรทัดใหม่', example: 'System.out.println("Race Start!");' },
  { id: 'jdb-easy-34', topic: 'java', term: 'null', category: 'Java Reference', meaningTh: 'ค่าพิเศษที่ระบุว่าตัวแปรอ้างอิง (Object Reference) ยังไม่ได้ชี้ไปยังอ็อบเจกต์ใดในหน่วยความจำ', example: 'Player winner = null;' },
  { id: 'jdb-easy-35', topic: 'db', term: 'CREATE TABLE', category: 'SQL DDL', meaningTh: 'คำสั่ง SQL สำหรับสร้างตารางใหม่ในฐานข้อมูล พร้อมกำหนดชื่อคอลัมน์ ชนิดข้อมูล และคีย์ต่างๆ', example: 'CREATE TABLE cars (id INT PRIMARY KEY, model VARCHAR(60));' },
  { id: 'jdb-easy-36', topic: 'db', term: 'DROP TABLE', category: 'SQL DDL', meaningTh: 'คำสั่ง SQL สำหรับลบทั้งโครงสร้างตารางและข้อมูลทั้งหมดภายในตารางออกจากฐานข้อมูลอย่างถาวร', example: 'DROP TABLE IF EXISTS temp_logs;' },
  { id: 'jdb-easy-37', topic: 'db', term: 'ALTER TABLE', category: 'SQL DDL', meaningTh: 'คำสั่ง SQL สำหรับแก้ไขโครงสร้างตารางที่มีอยู่แล้ว เช่น เพิ่มคอลัมน์ใหม่ ลบคอลัมน์ หรือเปลี่ยนชนิดข้อมูล', example: 'ALTER TABLE players ADD COLUMN avatar_url VARCHAR(255);' },
  { id: 'jdb-easy-38', topic: 'db', term: 'NOT NULL', category: 'SQL Constraint', meaningTh: 'ข้อกำหนดที่บังคับให้คอลัมน์นั้นต้องมีข้อมูลเสมอ ห้ามปล่อยเป็นค่าว่าง (NULL) ตอนเพิ่มหรือแก้ไขข้อมูล', example: 'email VARCHAR(100) NOT NULL' },
  { id: 'jdb-easy-39', topic: 'db', term: 'UNIQUE', category: 'SQL Constraint', meaningTh: 'ข้อกำหนดที่บังคับให้ข้อมูลในคอลัมน์นั้นห้ามซ้ำกันทั้งตาราง นิยมใช้กับอีเมล รหัสนักศึกษา หรือ Username', example: 'username VARCHAR(50) NOT NULL UNIQUE' },
  { id: 'jdb-easy-40', topic: 'db', term: 'DEFAULT', category: 'SQL Constraint', meaningTh: 'การกำหนดค่าเริ่มต้นอัตโนมัติให้คอลัมน์ หากคำสั่ง INSERT ไม่ได้ระบุค่าของคอลัมน์นั้นเข้ามา', example: 'wins INT DEFAULT 0' },
  { id: 'jdb-easy-41', topic: 'db', term: 'AND OR', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการตรรกะใน WHERE โดย AND ต้องเป็นจริงทุกเงื่อนไข ส่วน OR เป็นจริงเพียงเงื่อนไขใดเงื่อนไขหนึ่งก็ผ่าน', example: "SELECT * FROM scores WHERE lang = 'th' AND wpm >= 70;" },
  { id: 'jdb-easy-42', topic: 'db', term: 'LIKE', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการค้นหาข้อความแบบคล้ายคลึง (Pattern Matching) โดยใช้ % แทนตัวอักษรจำนวนเท่าใดก็ได้', example: "SELECT * FROM players WHERE name LIKE 'Racer%';" },
  { id: 'jdb-easy-43', topic: 'db', term: 'IN', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการตรวจสอบว่าค่าในคอลัมน์ตรงกับรายการใดรายการหนึ่งในชุดค่าที่ระบุไว้หรือไม่', example: "SELECT * FROM races WHERE diff IN ('normal', 'hard');" },
  { id: 'jdb-easy-44', topic: 'db', term: 'BETWEEN', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการคัดกรองข้อมูลที่อยู่ในช่วงค่าเริ่มต้นถึงค่าสิ้นสุด (นับรวมค่าขอบเขตทั้งสองฝั่ง)', example: 'SELECT * FROM scores WHERE wpm BETWEEN 60 AND 100;' },
  { id: 'jdb-easy-45', topic: 'db', term: 'LIMIT', category: 'SQL Clause', meaningTh: 'คำสั่งจำกัดจำนวนแถวสูงสุดที่ต้องการดึงมาแสดงผล นิยมใช้ทำตารางอันดับ Top 10 หรือระบบแบ่งหน้า (Pagination)', example: 'SELECT * FROM leaderboard ORDER BY wpm DESC LIMIT 10;' },
  { id: 'jdb-easy-46', topic: 'db', term: 'DATE DATETIME', category: 'SQL Data Type', meaningTh: 'ชนิดข้อมูลสำหรับเก็บวันที่ (YYYY-MM-DD) และวันเวลาครบถ้วน (YYYY-MM-DD HH:MM:SS) เพื่อใช้คำนวณช่วงเวลา', example: 'created_at DATETIME DEFAULT CURRENT_TIMESTAMP' }
];

const NEW_JAVA_DB_NORMAL = [
  { id: 'jdb-norm-23', topic: 'java', term: 'HashMap', category: 'Java Collections', meaningTh: 'โครงสร้างข้อมูลเก็บคู่ Key-Value ที่ค้นหา เพิ่ม และลบข้อมูลได้รวดเร็วมากระดับ O(1) โดย Key ห้ามซ้ำกัน', example: 'HashMap<String, Integer> highScores = new HashMap<>();' },
  { id: 'jdb-norm-24', topic: 'java', term: 'HashSet', category: 'Java Collections', meaningTh: 'โครงสร้างข้อมูลสำหรับเก็บชุดสมาชิกที่ไม่ซ้ำกันเลย เหมาะสำหรับใช้ตัดข้อมูลซ้ำหรือเช็กการมีอยู่ของสมาชิก', example: 'HashSet<String> roomCodes = new HashSet<>();' },
  { id: 'jdb-norm-25', topic: 'java', term: 'LinkedList', category: 'Java Collections', meaningTh: 'โครงสร้างข้อมูลแบบโหนดเชื่อมโยง (Doubly Linked List) ที่เพิ่มหรือลบข้อมูลหัว-ท้ายได้รวดเร็วโดยไม่ต้องเลื่อน Array', example: 'LinkedList<String> queue = new LinkedList<>();' },
  { id: 'jdb-norm-26', topic: 'java', term: 'StringBuilder', category: 'Java String API', meaningTh: 'คลาสสำหรับต่อหรือแก้ไขข้อความจำนวนมากในลูปอย่างมีประสิทธิภาพ ประหยัดหน่วยความจำกว่าการใช้ String + String', example: 'StringBuilder sb = new StringBuilder(); sb.append("OK");' },
  { id: 'jdb-norm-27', topic: 'java', term: 'equals', category: 'Java Object Method', meaningTh: 'เมธอดสำหรับเปรียบเทียบเนื้อหาภายในของอ็อบเจกต์ (เช่น String) ว่าเหมือนกันหรือไม่ แทนการใช้เครื่องหมาย ==', example: 'if (inputWord.equals(targetWord)) { score++; }' },
  { id: 'jdb-norm-28', topic: 'java', term: 'toString', category: 'Java Object Method', meaningTh: 'เมธอดมาตรฐานที่แปลงข้อมูลของอ็อบเจกต์ให้อยู่ในรูปแบบข้อความที่อ่านง่ายเมื่อสั่งพิมพ์หรือบันทึก Log', example: '@Override public String toString() { return name + ":" + wpm; }' },
  { id: 'jdb-norm-29', topic: 'java', term: 'instanceof', category: 'Java Operator', meaningTh: 'ตัวดำเนินการตรวจสอบว่าอ็อบเจกต์ตัวหนึ่งถูกสร้างมาจากคลาสหรือ Interface ที่ระบุหรือไม่ก่อนทำการแปลงชนิด', example: 'if (vehicle instanceof TurboCar) { ((TurboCar) vehicle).boost(); }' },
  { id: 'jdb-norm-30', topic: 'java', term: 'throw throws', category: 'Error Handling', meaningTh: 'throw ใช้สั่งโยน Exception ขึ้นเองในโค้ด ส่วน throws ใช้ประกาศที่หัวเมธอดว่าเมธอดนี้อาจส่งข้อผิดพลาดออกไป', example: 'public void loadData() throws SQLException { throw new SQLException(); }' },
  { id: 'jdb-norm-31', topic: 'java', term: 'finally', category: 'Error Handling', meaningTh: 'บล็อกคำสั่งต่อท้าย try-catch ที่จะทำงานเสมอไม่ว่าจะเกิดข้อผิดพลาดหรือไม่ นิยมใช้คืนทรัพยากรหรือปิดการเชื่อมต่อ', example: 'try { runQuery(); } finally { closeResource(); }' },
  { id: 'jdb-norm-32', topic: 'java', term: 'enum', category: 'Java Type', meaningTh: 'ชนิดข้อมูลพิเศษสำหรับกำหนดชุดค่าคงที่ที่มีขอบเขตแน่นอน ป้องกันการพิมพ์ค่าผิด เช่น สถานะห้องแข่ง', example: 'enum RaceState { WAITING, COUNTDOWN, RACING, FINISHED }' },
  { id: 'jdb-norm-33', topic: 'java', term: 'Getter Setter', category: 'Java Encapsulation', meaningTh: 'คู่เมธอดมาตรฐาน (getXxx / setXxx) สำหรับอ่านและตรวจสอบความถูกต้องก่อนแก้ไขค่าตัวแปร private ภายในคลาส', example: 'public void setWpm(int wpm) { if (wpm >= 0) this.wpm = wpm; }' },
  { id: 'jdb-norm-34', topic: 'java', term: 'Collections', category: 'Java Utility', meaningTh: 'คลาสยูทิลิตี้ใน java.util ที่มีเมธอดสำเร็จรูปสำหรับเรียงลำดับ (sort) สลับตำแหน่ง (shuffle) หรือหาค่าสูงสุด-ต่ำสุด', example: 'Collections.sort(scoreList); Collections.shuffle(wordList);' },
  { id: 'jdb-norm-35', topic: 'db', term: 'RIGHT JOIN', category: 'SQL Join', meaningTh: 'ดึงข้อมูลทุกแถวจากตารางฝั่งขวาเป็นหลัก และนำข้อมูลที่จับคู่ได้จากตารางฝั่งซ้ายมาแสดง (ถ้าไม่มีจะเป็น NULL)', example: 'SELECT p.name, r.room_code FROM players p RIGHT JOIN rooms r ON p.room_id = r.id;' },
  { id: 'jdb-norm-36', topic: 'db', term: 'UNION', category: 'SQL Set Operator', meaningTh: 'คำสั่งรวมผลลัพธ์จากคำสั่ง SELECT ตั้งแต่ 2 ชุดขึ้นไปที่มีจำนวนคอลัมน์ตรงกัน และตัดแถวที่ซ้ำกันออกอัตโนมัติ', example: 'SELECT name FROM solo_winners UNION SELECT name FROM coop_winners;' },
  { id: 'jdb-norm-37', topic: 'db', term: 'SUM AVG', category: 'SQL Aggregate', meaningTh: 'ฟังก์ชันสรุปผลทางคณิตศาสตร์สำหรับหาผลรวมทั้งหมด (SUM) และค่าเฉลี่ย (AVG) ของข้อมูลตัวเลขในคอลัมน์', example: 'SELECT AVG(wpm) AS avg_wpm, SUM(races) AS total_races FROM stats;' },
  { id: 'jdb-norm-38', topic: 'db', term: 'MIN MAX', category: 'SQL Aggregate', meaningTh: 'ฟังก์ชันสรุปผลสำหรับค้นหาค่าน้อยที่สุด (MIN) และค่ามากที่สุด (MAX) ในคอลัมน์ เช่น สถิติ WPM สูงสุด', example: 'SELECT MAX(wpm) AS best_wpm, MIN(time_sec) AS fastest_time FROM scores;' },
  { id: 'jdb-norm-39', topic: 'db', term: 'ALIAS AS', category: 'SQL Readability', meaningTh: 'การตั้งชื่อเล่นชั่วคราวให้คอลัมน์หรือตารางด้วยคีย์เวิร์ด AS เพื่อให้อ่านผลลัพธ์และเขียนคำสั่ง JOIN สั้นกระชับขึ้น', example: 'SELECT p.username AS player_name FROM players AS p;' },
  { id: 'jdb-norm-40', topic: 'db', term: 'COALESCE', category: 'SQL Function', meaningTh: 'ฟังก์ชันคืนค่าแรกที่ไม่ใช่ NULL จากรายการที่ส่งเข้าไป นิยมใช้แทนที่ค่า NULL ด้วยค่าเริ่มต้นที่อ่านรู้เรื่อง', example: "SELECT COALESCE(nickname, 'Guest_Racer') FROM players;" },
  { id: 'jdb-norm-41', topic: 'db', term: 'CASE WHEN', category: 'SQL Conditional', meaningTh: 'นิพจน์เงื่อนไขแบบ if-else ภายในคำสั่ง SQL สำหรับแบ่งระดับหรือแปลงค่าข้อมูลระหว่างคิวรี', example: "SELECT name, CASE WHEN wpm >= 90 THEN 'Pro' ELSE 'Rookie' END AS rank FROM scores;" },
  { id: 'jdb-norm-42', topic: 'db', term: 'TRUNCATE', category: 'SQL DDL', meaningTh: 'คำสั่งล้างข้อมูลทุกแถวในตารางอย่างรวดเร็วและรีเซ็ตตัวนับ AUTO_INCREMENT โดยยังคงโครงสร้างตารางไว้เหมือนเดิม', example: 'TRUNCATE TABLE match_logs;' },
  { id: 'jdb-norm-43', topic: 'db', term: 'Composite Key', category: 'Database Key', meaningTh: 'คีย์หลักที่เกิดจากการนำคอลัมน์ตั้งแต่ 2 คอลัมน์ขึ้นไปมารวมกันเพื่อระบุเอกลักษณ์ของแถว มักใช้ในตารางเชื่อม M:N', example: 'PRIMARY KEY (match_id, player_id)' },
  { id: 'jdb-norm-44', topic: 'db', term: 'Data Dictionary', category: 'Database Documentation', meaningTh: 'พจนานุกรมข้อมูลที่อธิบายรายละเอียดโครงสร้างตาราง ชื่อคอลัมน์ ชนิดข้อมูล ความยาว คีย์ และเงื่อนไขทั้งหมดของระบบ', example: 'Field: wpm | Type: INT | Null: NO | Key: IDX | Desc: ความเร็วคำต่อนาที' },
  { id: 'jdb-norm-45', topic: 'db', term: 'ERD', category: 'Database Design', meaningTh: 'Entity Relationship Diagram แผนภาพจำลองความสัมพันธ์ระหว่างเอนทิตีและจำนวนความสัมพันธ์ (1:1, 1:N, M:N) ก่อนสร้างจริง', example: 'User (1) ----< owns >---- (N) GarageCar' },
  { id: 'jdb-norm-46', topic: 'db', term: 'Referential Integrity', category: 'Database Integrity', meaningTh: 'กฎความถูกต้องของการอ้างอิงระหว่าง Foreign Key กับ Primary Key เพื่อป้องกันไม่ให้มีข้อมูลลูกที่อ้างถึงแม่ที่ไม่มีอยู่จริง', example: 'FOREIGN KEY (user_id) REFERENCES users(id)' }
];

const NEW_JAVA_DB_HARD = [
  { id: 'jdb-hard-23', topic: 'java', term: 'Generics', category: 'Java Type Safety', meaningTh: 'การระบุพารามิเตอร์ชนิดข้อมูล (<T>) ให้คลาสหรือเมธอด เพื่อให้ตรวจสอบความถูกต้องของชนิดข้อมูลตั้งแต่ตอนคอมไพล์', example: 'public class ApiResponse<T> { private T data; }' },
  { id: 'jdb-hard-24', topic: 'java', term: 'Lambda Expression', category: 'Functional Java', meaningTh: 'การเขียนฟังก์ชันแบบสั้นกระชับ ((params) -> expression) เพื่อส่งพฤติกรรมเข้าเมธอดหรือใช้งานร่วมกับ Functional Interface', example: 'racers.sort((a, b) -> b.getWpm() - a.getWpm());' },
  { id: 'jdb-hard-25', topic: 'java', term: 'Stream API', category: 'Functional Java', meaningTh: 'เครื่องมือประมวลผลชุดข้อมูลแบบสายพาน (filter, map, sorted, collect) ที่เขียนสั้น อ่านง่าย และรองรับการทำงานแบบขนาน', example: 'list.stream().filter(s -> s.wpm > 80).map(s -> s.name).toList();' },
  { id: 'jdb-hard-26', topic: 'java', term: 'Optional', category: 'Java Null Safety', meaningTh: 'คลาสกล่องห่อหุ้มค่าที่อาจมีหรือไม่มีอยู่ (null) เพื่อบังคับให้จัดการกรณีไม่พบข้อมูลอย่างปลอดภัย ลด NullPointerException', example: 'Optional<Player> p = repo.findById(id); return p.orElse(defaultPlayer);' },
  { id: 'jdb-hard-27', topic: 'java', term: 'Thread', category: 'Java Concurrency', meaningTh: 'หน่วยย่อยของการประมวลผลที่ช่วยให้โปรแกรม Java ทำงานหลายงานพร้อมกัน (Multithreading) เช่น รับเน็ตเวิร์กพร้อมคำนวณเกม', example: 'new Thread(() -> syncRaceRoom()).start();' },
  { id: 'jdb-hard-28', topic: 'java', term: 'synchronized', category: 'Java Concurrency', meaningTh: 'คีย์เวิร์ดล็อกการเข้าถึงเมธอดหรือบล็อกโค้ดให้ทำงานได้ทีละ Thread ป้องกันข้อมูลเสียหายเมื่อหลาย Thread แก้ไขพร้อมกัน', example: 'public synchronized void recordFinish(Player p) { rank++; }' },
  { id: 'jdb-hard-29', topic: 'java', term: 'Serialization', category: 'Java I/O & Network', meaningTh: 'กระบวนการแปลงอ็อบเจกต์ในหน่วยความจำให้เป็นสตรีมไบต์หรือ JSON เพื่อส่งผ่านเครือข่ายหรือบันทึกลงไฟล์', example: 'public class MatchResult implements Serializable { }' },
  { id: 'jdb-hard-30', topic: 'java', term: 'Annotation', category: 'Java Metadata', meaningTh: 'ป้ายกำกับข้อมูลเมตา (@Override, @Entity, @RestController) ที่ให้คำสั่งเสริมแก่คอมไพเลอร์หรือเฟรมเวิร์กตอนรัน', example: '@GetMapping("/api/leaderboard") public List<Score> top() { }' },
  { id: 'jdb-hard-31', topic: 'java', term: 'Spring Boot', category: 'Java Enterprise Framework', meaningTh: 'เฟรมเวิร์กยอดนิยมของภาษา Java สำหรับสร้าง Web API, ระบบหลังบ้าน และเชื่อมต่อฐานข้อมูลระดับองค์กรได้อย่างรวดเร็ว', example: '@SpringBootApplication public class RaceServerApplication { }' },
  { id: 'jdb-hard-32', topic: 'java', term: 'Maven Gradle', category: 'Java Build Tools', meaningTh: 'เครื่องมือจัดการโครงสร้างโปรเจกต์ ดาวน์โหลดไลบรารีภายนอก (Dependencies) อัตโนมัติ และแพ็กไฟล์ .jar สำหรับ Deploy', example: 'pom.xml (Maven) / build.gradle (Gradle)' },
  { id: 'jdb-hard-33', topic: 'java', term: 'Bytecode', category: 'Java Internals', meaningTh: 'รหัสคำสั่งตัวกลางในไฟล์ .class ที่คอมไพเลอร์ javac แปลมาจากโค้ด .java เพื่อให้ JVM นำไปรันได้บนทุกระบบปฏิบัติการ', example: 'javac Main.java -> Main.class (Bytecode)' },
  { id: 'jdb-hard-34', topic: 'java', term: 'Dependency Injection', category: 'Software Architecture', meaningTh: 'รูปแบบการออกแบบที่ส่งอ็อบเจกต์ที่ต้องพึ่งพาจากภายนอกเข้ามาให้คลาสใช้งาน ช่วยให้แยกส่วนโค้ดและเขียน Unit Test ได้ง่าย', example: 'public RaceService(ScoreRepository repo) { this.repo = repo; }' },
  { id: 'jdb-hard-35', topic: 'db', term: 'View', category: 'Database Object', meaningTh: 'ตารางเสมือนที่สร้างจากคำสั่ง SELECT ที่บันทึกไว้ ช่วยซ่อนความซับซ้อนของคำสั่ง JOIN และจำกัดสิทธิ์การเห็นคอลัมน์', example: 'CREATE VIEW v_top_racers AS SELECT name, MAX(wpm) FROM scores GROUP BY name;' },
  { id: 'jdb-hard-36', topic: 'db', term: 'Stored Procedure', category: 'Database Programmability', meaningTh: 'ชุดคำสั่ง SQL ที่คอมไพล์และจัดเก็บบนเซิร์ฟเวอร์ฐานข้อมูล สามารถเรียกใช้งานซ้ำพร้อมส่งพารามิเตอร์ได้เหมือนฟังก์ชัน', example: 'CALL sp_update_season_rank(2026);' },
  { id: 'jdb-hard-37', topic: 'db', term: 'Trigger', category: 'Database Automation', meaningTh: 'โปรแกรมย่อยในฐานข้อมูลที่ทำงานอัตโนมัติทันทีเมื่อเกิดเหตุการณ์ INSERT, UPDATE หรือ DELETE บนตารางที่กำหนด', example: 'CREATE TRIGGER trg_audit_score AFTER INSERT ON scores FOR EACH ROW ...' },
  { id: 'jdb-hard-38', topic: 'db', term: 'Connection Pool', category: 'Database Performance', meaningTh: 'แหล่งเก็บการเชื่อมต่อฐานข้อมูลที่เปิดเตรียมไว้ล่วงหน้า (เช่น HikariCP) เพื่อนำกลับมาใช้ซ้ำ ลดเวลาเชื่อมต่อใหม่ทุกครั้ง', example: 'HikariConfig config = new HikariConfig(); config.setMaximumPoolSize(20);' },
  { id: 'jdb-hard-39', topic: 'db', term: 'SQL Injection', category: 'Database Security', meaningTh: 'ช่องโหว่ความปลอดภัยที่แฮกเกอร์แทรกคำสั่ง SQL อันตรายผ่านช่องกรอกข้อมูล ป้องกันได้ด้วย PreparedStatement', example: "Unsafe: \"WHERE user='\" + input + \"'\" -> Safe: PreparedStatement (?)" },
  { id: 'jdb-hard-40', topic: 'db', term: 'Deadlock', category: 'Database Concurrency', meaningTh: 'สถานการณ์ที่ Transaction สองตัวต่างถือ Lock ข้อมูลที่อีกฝ่ายต้องการ ทำให้ต่างฝ่ายต่างรอคิวกันไม่สิ้นสุด', example: 'Tx1 locks Row A & waits Row B | Tx2 locks Row B & waits Row A' },
  { id: 'jdb-hard-41', topic: 'db', term: 'Isolation Level', category: 'Database Transaction', meaningTh: 'ระดับการแยกตัวของ Transaction (เช่น Read Committed, Repeatable Read) เพื่อป้องกันปัญหาอ่านข้อมูลค้างหรือข้อมูลเพี้ยน', example: 'SET TRANSACTION ISOLATION LEVEL READ COMMITTED;' },
  { id: 'jdb-hard-42', topic: 'db', term: 'Execution Plan', category: 'Query Optimization', meaningTh: 'แผนการทำงานที่ระบบฐานข้อมูลใช้วิเคราะห์วิธีค้นหาข้อมูล (ดูผ่านคำสั่ง EXPLAIN) เพื่อตรวจสอบว่าใช้ Index หรือไม่', example: 'EXPLAIN ANALYZE SELECT * FROM scores WHERE player_id = 42;' },
  { id: 'jdb-hard-43', topic: 'db', term: 'ORM', category: 'Java Persistence', meaningTh: 'Object-Relational Mapping เทคนิคการแมปตารางในฐานข้อมูลให้เป็นคลาสในโค้ด เช่น JPA / Hibernate ลดการเขียน SQL ซ้ำซาก', example: '@Entity @Table(name = "players") public class Player { @Id Long id; }' },
  { id: 'jdb-hard-44', topic: 'db', term: '1NF 2NF 3NF', category: 'Normalization Stages', meaningTh: 'ลำดับขั้นมาตรฐานของ Normalization: 1NF ค่าในช่องต้องแยกย่อยสุด, 2NF ขึ้นกับ PK ทั้งหมด, 3NF ไม่มีคอลัมน์ทั่วไปขึ้นต่อกันเอง', example: '1NF (Atomic) -> 2NF (Full Key Dep) -> 3NF (No Transitive Dep)' },
  { id: 'jdb-hard-45', topic: 'db', term: 'ON DELETE CASCADE', category: 'Foreign Key Action', meaningTh: 'กฎของ Foreign Key ที่สั่งให้ฐานข้อมูลลบแถวข้อมูลลูกที่อ้างอิงอยู่โดยอัตโนมัติทันทีที่แถวข้อมูลแม่ถูกลบ', example: 'FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE' },
  { id: 'jdb-hard-46', topic: 'db', term: 'executeUpdate', category: 'Java JDBC Method', meaningTh: 'เมธอดของ PreparedStatement ใน JDBC ที่ใช้รันคำสั่ง INSERT, UPDATE, DELETE และคืนค่าจำนวนแถวที่ถูกแก้ไข', example: 'int rowsAffected = ps.executeUpdate();' }
];

function serializeItems(items) {
  return items
    .map(
      (it) => `      {
        id: ${JSON.stringify(it.id)},
        topic: ${JSON.stringify(it.topic)},
        term: ${JSON.stringify(it.term)},
        category: ${JSON.stringify(it.category)},
        meaningTh: ${JSON.stringify(it.meaningTh)},
        example: ${JSON.stringify(it.example)}
      }`
    )
    .join(',\n');
}

code = code.replace(/(id:\s*'jdb-easy-22'[\s\S]*?\n\s*\})/, `$1,\n${serializeItems(NEW_JAVA_DB_EASY)}`);
code = code.replace(/(id:\s*'jdb-norm-22'[\s\S]*?\n\s*\})/, `$1,\n${serializeItems(NEW_JAVA_DB_NORMAL)}`);
code = code.replace(/(id:\s*'jdb-hard-22'[\s\S]*?\n\s*\})/, `$1,\n${serializeItems(NEW_JAVA_DB_HARD)}`);

const NEW_TH_EASY = [
  'การเขียนโปรแกรมที่ดีเริ่มต้นจากการตั้งชื่อตัวแปรให้สื่อความหมายและอ่านเข้าใจง่าย',
  'ฐานข้อมูลที่ออกแบบโครงสร้างตารางไว้อย่างเป็นระเบียบช่วยให้ค้นหาข้อมูลได้รวดเร็วทันใจ',
  'ฝึกพิมพ์สัมผัสวันละสิบห้านาทีช่วยเพิ่มความคล่องตัวของนิ้วมือและลดอาการเมื่อยล้าได้มาก',
  'สายตาควรมองล่วงหน้าไปหนึ่งคำเสมอเพื่อให้สมองสั่งการไปยังปลายนิ้วได้อย่างต่อเนื่อง',
  'ระบบสำรองข้อมูลอัตโนมัติช่วยป้องกันความเสียหายหากเกิดเหตุขัดข้องกับเครื่องแม่ข่ายหลัก',
  'การจัดการคลังสินค้าและระบบขนส่งที่แม่นยำช่วยลดต้นทุนและส่งมอบสินค้าถึงมือลูกค้าตรงเวลา',
  'หน้าจอแสดงผลที่เรียบง่ายและชัดเจนช่วยให้ผู้ใช้งานเข้าใจสถานะการทำงานของระบบได้ทันที',
  'คีย์บอร์ดแมคคานิคอลที่ตอบสนองไวช่วยให้จังหวะการพิมพ์ในสนามแข่งลื่นไหลไม่มีสะดุด',
  'แสงไฟสีเขียวบนเส้นสตาร์ทคือสัญญาณให้เร่งเครื่องยนต์เต็มกำลังมุ่งตรงสู่เส้นชัย',
  'การตรวจสอบความถูกต้องของข้อมูลก่อนบันทึกลงฐานข้อมูลช่วยป้องกันข้อผิดพลาดในระยะยาว',
  'นักพัฒนาซอฟต์แวร์ที่ดีควรเขียนคำอธิบายโค้ดในส่วนที่ซับซ้อนเพื่อให้ทีมงานดูแลต่อได้สะดวก',
  'ความเร็วในการพิมพ์จะเพิ่มขึ้นเองตามธรรมชาติเมื่อคุณให้ความสำคัญกับความแม่นยำก่อนเสมอ',
  'ระบบเครือข่ายที่เสถียรทำให้การแข่งขันแบบเรียลไทม์ระหว่างผู้เล่นหลายคนราบรื่นไร้ดีเลย์',
  'การจัดวางตำแหน่งปุ่มกดบนหน้าเว็บให้ใช้งานง่ายช่วยสร้างประสบการณ์ที่ดีให้กับผู้เข้าชม',
  'ทุกความสำเร็จในการแข่งขันเกิดจากการฝึกซ้อมอย่างสม่ำเสมอและการเรียนรู้จากข้อผิดพลาด'
];

const NEW_TH_NORMAL = [
  'การเชื่อมตารางฐานข้อมูลด้วยคำสั่งอินเนอร์จอยน์ช่วยให้ดึงข้อมูลที่สัมพันธ์กันจากหลายตารางได้ในครั้งเดียว',
  'สถาปัตยกรรมเชิงวัตถุในภาษาจาวาช่วยแยกหน้าที่การทำงานของแต่ละคลาสออกจากกันอย่างชัดเจนและเป็นสัดส่วน',
  'ระบบจัดการห่วงโซ่อุปทานยุคใหม่ใช้ข้อมูลแบบเรียลไทม์ในการวางแผนเส้นทางขนส่งและควบคุมระดับสินค้าคงคลัง',
  'การสร้างดัชนีให้กับคอลัมน์ที่ถูกค้นหาบ่อยช่วยลดเวลาประมวลผลของคำสั่งคิวรีในฐานข้อมูลขนาดใหญ่ได้อย่างมาก',
  'เมื่อพิมพ์คำศัพท์ได้อย่างแม่นยำต่อเนื่องกัน แรงดันบูสต์ของเทอร์โบจะสะสมพลังเพื่อพุ่งทะยานแซงคู่แข่ง',
  'การดักจับข้อผิดพลาดด้วยบล็อกไทร์แคตช์ช่วยป้องกันไม่ให้โปรแกรมหยุดทำงานกะทันหันเมื่อการเชื่อมต่อขัดข้อง',
  'ชุดข้อมูลที่ผ่านการจัดบรรทัดฐานถึงระดับที่สามจะช่วยลดความซ้ำซ้อนและป้องกันความขัดแย้งของข้อมูลในตาราง',
  'นักออกแบบระบบต้องวิเคราะห์ความต้องการของผู้ใช้งานอย่างละเอียดก่อนเริ่มลงมือเขียนโค้ดและสร้างฐานข้อมูล',
  'การทดสอบระบบภายใต้ภาระงานหนักช่วยให้ทีมวิศวกรค้นพบคอขวดของเซิร์ฟเวอร์ก่อนเปิดให้บริการจริง',
  'เสียงเครื่องยนต์เทอร์โบชาร์จเจอร์คำรามประสานกับเสียงโบออฟวาล์วทุกครั้งที่นักแข่งเปลี่ยนเกียร์อย่างแม่นยำ',
  'การใช้พารามิเตอร์ในคำสั่งพรีแพร์สเตตเมนต์เป็นวิธีมาตรฐานที่ช่วยป้องกันการโจมตีแบบเอสคิวแอลอินเจกชัน',
  'หน้าปัดแสดงผลความเร็วคำต่อนาทีและอัตราความแม่นยำช่วยให้นักแข่งปรับจังหวะการพิมพ์ได้ตลอดการแข่งขัน',
  'การพัฒนาเว็บแอปพลิเคชันแบบเรียลไทม์ต้องอาศัยการสื่อสารสองทางที่รวดเร็วระหว่างฝั่งไคลเอนต์และเซิร์ฟเวอร์',
  'ระบบคลาวด์สมัยใหม่ช่วยให้ทีมพัฒนาสามารถปรับขยายทรัพยากรการประมวลผลตามจำนวนผู้ใช้งานที่เพิ่มขึ้นได้ทันที',
  'สมาธิที่แน่วแน่ในจังหวะเร่งสปีดช่วงท้ายสนามคือตัวตัดสินว่าใครจะเข้าเส้นชัยเป็นอันดับหนึ่ง'
];

const NEW_TH_HARD = [
  'กระบวนการทำนอร์มัลไลเซชันตั้งแต่ระดับที่หนึ่งจนถึงระดับที่สามช่วยขจัดความขึ้นต่อกันบางส่วนและความขึ้นต่อกันทางอ้อมของแอตทริบิวต์',
  'คุณสมบัติเอซิดของทรานแซกชันในระบบจัดการฐานข้อมูลเชิงสัมพันธ์รับประกันความสมบูรณ์ของข้อมูลแม้เกิดเหตุไฟฟ้าดับระหว่างประมวลผล',
  'การใช้พูลการเชื่อมต่อฐานข้อมูลที่เปิดเตรียมไว้ล่วงหน้าช่วยลดภาระการสร้างซ็อกเก็ตใหม่และรองรับผู้ใช้งานพร้อมกันจำนวนมหาศาล',
  'หลักการห่อหุ้มข้อมูลและการสืบทอดคุณสมบัติในภาษาจาวาช่วยลดความซ้ำซ้อนของซอร์สโค้ดและเพิ่มความยืดหยุ่นในการขยายระบบในอนาคต',
  'ระบบโลจิสติกส์อัจฉริยะผสานการวิเคราะห์ข้อมูลขนาดใหญ่เข้ากับระบบติดตามตำแหน่งยานพาหนะเพื่อเพิ่มประสิทธิภาพการกระจายสินค้าทั่วประเทศ',
  'การปรับแต่งแผนการประมวลผลคิวรีโดยวิเคราะห์จากดัชนีและสถิติการกระจายตัวของข้อมูลช่วยลดการอ่านดิสก์ที่ไม่จำเป็นได้อย่างมหาศาล',
  'กลไกการจัดการหน่วยความจำอัตโนมัติของเครื่องเสมือนจาวาคอยตรวจสอบและคืนพื้นที่ของอ็อบเจกต์ที่หมดอายุการใช้งานโดยไม่รบกวนการทำงานหลัก',
  'สถาปัตยกรรมไมโครเซอร์วิสแยกบริการย่อยแต่ละส่วนออกจากกันอย่างอิสระเพื่อให้สามารถพัฒนา ทดสอบ และอัปเดตเวอร์ชันได้โดยไม่กระทบทั้งระบบ',
  'ระดับการแยกตัวของทรานแซกชันถูกออกแบบมาเพื่อสร้างสมดุลระหว่างความถูกต้องของข้อมูลสูงสุดกับความเร็วในการเข้าถึงข้อมูลพร้อมกันหลายคน',
  'ระบบควบคุมเสถียรภาพอิเล็กทรอนิกส์ประมวลผลสัญญาณจากเซ็นเซอร์วัดความเร็วล้อและอัตราเร่งด้านข้างเพื่อรักษาสมดุลตัวรถในทุกย่านความเร็ว',
  'การเข้ารหัสข้อมูลทั้งขณะส่งผ่านเครือข่ายและขณะจัดเก็บบนดิสก์เป็นมาตรฐานความปลอดภัยสำคัญสำหรับระบบสารสนเทศองค์กรยุคดิจิทัล',
  'ชุดคำสั่งสตรีมเอพีไอในภาษาจาวาช่วยให้การกรอง แปลงรูป และสรุปผลข้อมูลในคอลเลกชันขนาดใหญ่ทำได้อย่างกระชับและมีประสิทธิภาพสูง',
  'ความผิดพลาดเพียงตัวอักษรเดียวในคำสั่งฐานข้อมูลอาจส่งผลให้ผลลัพธ์คลาดเคลื่อนหรือเกิดการล็อกข้อมูลค้างระหว่างกระบวนการทำงานพร้อมกัน',
  'ทีมวิศวกรซอฟต์แวร์ใช้ระบบควบคุมเวอร์ชันและไปป์ไลน์การทดสอบอัตโนมัติเพื่อรับประกันคุณภาพของโค้ดก่อนส่งขึ้นเซิร์ฟเวอร์จริงทุกครั้ง',
  'การผสานความแม่นยำระดับสูงสุดเข้ากับความเร็วในการตอบสนองของปลายนิ้วคือกุญแจสู่การทำลายสถิติสนามแข่งทางตรงระดับมืออาชีพ'
];

const NEW_EN_EASY = [
  'Clean code and clear variable names make software projects much easier to maintain.',
  'Well-structured database tables allow applications to retrieve records in milliseconds.',
  'Practicing touch typing for fifteen minutes each day builds lasting muscle memory.',
  'Always look one word ahead on the screen so your fingers never pause between spaces.',
  'Automated backups protect critical project files from unexpected hardware failures.',
  'Efficient supply chain logistics deliver goods on time while keeping operating costs low.',
  'A clean user interface helps players focus on the race without visual distractions.',
  'Responsive mechanical switches register every keystroke with crisp tactile feedback.',
  'When the starting signal flashes green, launch off the line at full throttle.',
  'Validating user input before saving to the database prevents corrupted records.',
  'Helpful comments explain why complex logic exists so teammates can collaborate smoothly.',
  'High accuracy naturally builds top speed once your fingers learn the keyboard layout.',
  'Low-latency network connections keep multiplayer drag races synchronized in real time.',
  'Consistent daily practice turns slow hesitant typing into effortless muscle reflex.',
  'Stay calm under pressure and let steady rhythm carry your car across the finish line.'
];

const NEW_EN_NORMAL = [
  'Joining relational tables with clean foreign keys lets developers query complex data efficiently.',
  'Object-oriented design in Java separates responsibilities into modular, reusable classes.',
  'Modern logistics platforms track shipments in real time to optimize routes and warehouse stock.',
  'Creating indexes on frequently queried columns dramatically accelerates database search performance.',
  'Chaining accurate words together builds turbo boost pressure for an explosive finish-line sprint.',
  'Proper exception handling with try-catch blocks keeps applications stable during network hiccups.',
  'Normalizing database schemas to third normal form eliminates redundant data and update anomalies.',
  'Software engineers analyze system requirements carefully before writing code or designing tables.',
  'Load testing backend servers uncovers performance bottlenecks before real players join the lobby.',
  'Twin turbochargers spool rapidly as clean keystrokes push the tachometer needle toward redline.',
  'Using parameterized prepared statements is the standard defense against SQL injection attacks.',
  'Live telemetry tiles display words per minute and accuracy percentage throughout every sprint.',
  'WebSocket channels enable instant two-way communication between the browser canvas and server.',
  'Cloud infrastructure scales compute resources automatically when player traffic spikes suddenly.',
  'Sharp focus during the final stretch separates podium finishers from the rest of the pack.'
];

const NEW_EN_HARD = [
  'Database normalization from first through third normal form removes partial and transitive dependencies.',
  'ACID transaction guarantees ensure reliable data persistence even if power fails mid-operation.',
  'Connection pooling reuses pre-opened database sockets to handle thousands of concurrent requests.',
  'Encapsulation, inheritance, and polymorphism enable flexible enterprise architectures in Java.',
  'Intelligent freight analytics combine real-time GPS telemetry with predictive demand forecasting.',
  'Analyzing query execution plans reveals full table scans that can be resolved with composite indexes.',
  'The Java Virtual Machine garbage collector reclaims unreferenced heap memory without manual pointers.',
  'Microservice architectures decouple independent domains so teams can deploy updates continuously.',
  'Transaction isolation levels balance strict data consistency against high-throughput concurrency.',
  'Electronic stability controllers sample wheel-speed sensors hundreds of times per second at top speed.',
  'End-to-end TLS encryption protects sensitive credentials in transit across distributed networks.',
  'Java Stream pipelines filter, transform, and aggregate large collections with concise functional syntax.',
  'Lock contention between overlapping transactions can trigger deadlocks unless lock order is consistent.',
  'Automated continuous integration pipelines run unit and integration tests on every pull request.',
  'Combining surgical keystroke precision with relentless cadence shatters quarter-mile speed records.'
];

function serializeStrings(arr) {
  return arr.map((s) => `        ${JSON.stringify(s)}`).join(',\n');
}

code = code.replace(/('เพียงแค่กดแป้นพิมพ์อย่างต่อเนื่องและลื่นไหล รถของคุณก็จะพุ่งทะยานแซงหน้าทุกคนในสนาม')/, `$1,\n${serializeStrings(NEW_TH_EASY)}`);
code = code.replace(/('เส้นชัยสีขาวดำอยู่ห่างออกไปไม่ไกล เพียงเร่งสปีดปลายนิ้วให้สุดกำลังในช่วงโค้งสุดท้ายของการแข่งขัน')/, `$1,\n${serializeStrings(NEW_TH_NORMAL)}`);
code = code.replace(/('ภายใต้แสงสปอตไลต์ขนาดใหญ่รอบสนามแข่ง ทุกคนต่างจดจ่ออยู่กับจังหวะการกดแป้นพิมพ์ที่ไร้ข้อผิดพลาด')/, `$1,\n${serializeStrings(NEW_TH_HARD)}`);

code = code.replace(/('Cross the finish line at full throttle by keeping your accuracy near one hundred percent\.')/, `$1,\n${serializeStrings(NEW_EN_EASY)}`);
code = code.replace(/('Shatter the track record by chaining clean words together from launch until finish\.')/, `$1,\n${serializeStrings(NEW_EN_NORMAL)}`);
code = code.replace(/('Championship contenders sustain triple-digit typing speeds with surgical accuracy under pressure\.')/, `$1,\n${serializeStrings(NEW_EN_HARD)}`);

code = code.replace('if (seen.length > 60) seen.shift();', 'if (seen.length > 160) seen.shift();');

fs.writeFileSync(targetFile, code, 'utf8');
console.log('✅ เพิ่มคำศัพท์ใหม่ครบทุกหมวดเรียบร้อยแล้ว! (Java & DB 138 คำ | English 90 โจทย์ | ไทย 90 โจทย์)');
=======
const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'client', 'js', 'tdr-core-fix.js');
if (!fs.existsSync(targetFile)) {
  console.error('❌ ไม่พบไฟล์ client/js/tdr-core-fix.js');
  process.exit(1);
}

let code = fs.readFileSync(targetFile, 'utf8');

if (code.includes('jdb-easy-23')) {
  console.log('ℹ️ เพิ่มชุดคำศัพท์ใหม่เข้าไปแล้วก่อนหน้านี้');
  process.exit(0);
}

const NEW_JAVA_DB_EASY = [
  { id: 'jdb-easy-23', topic: 'java', term: 'if else', category: 'Java Control Flow', meaningTh: 'คำสั่งตรวจสอบเงื่อนไขทางตรรกศาสตร์ หากเงื่อนไขเป็นจริง (true) จะทำในบล็อก if หากเป็นเท็จ (false) จะทำใน else', example: 'if (speed > 200) { boost(); } else { accelerate(); }' },
  { id: 'jdb-easy-24', topic: 'java', term: 'for', category: 'Java Loop', meaningTh: 'คำสั่งวนซ้ำแบบรู้จำนวนรอบที่แน่นอน ประกอบด้วยค่าเริ่มต้น เงื่อนไขหยุด และตัวเพิ่ม/ลดค่า', example: 'for (int i = 0; i < 5; i++) { System.out.println(i); }' },
  { id: 'jdb-easy-25', topic: 'java', term: 'while', category: 'Java Loop', meaningTh: 'คำสั่งวนซ้ำที่จะทำงานต่อเนื่องตราบใดที่เงื่อนไขยังคงเป็นจริง (ตรวจสอบเงื่อนไขก่อนเริ่มแต่ละรอบ)', example: 'while (fuel > 0) { drive(); }' },
  { id: 'jdb-easy-26', topic: 'java', term: 'switch', category: 'Java Control Flow', meaningTh: 'คำสั่งเลือกทำงานหลายทางเลือก (case) จากค่าของตัวแปรเดียว ช่วยให้โค้ดอ่านง่ายกว่า if-else ซ้อนหลายชั้น', example: 'switch (gear) { case 1: rpm = 3000; break; }' },
  { id: 'jdb-easy-27', topic: 'java', term: 'break', category: 'Java Control Flow', meaningTh: 'คำสั่งหยุดการทำงานของลูป (for/while) หรือบล็อก switch ทันทีแล้วกระโดดออกไปทำคำสั่งถัดไป', example: 'if (crashed) { break; }' },
  { id: 'jdb-easy-28', topic: 'java', term: 'continue', category: 'Java Control Flow', meaningTh: 'คำสั่งข้ามการทำงานที่เหลือในรอบปัจจุบันของลูป เพื่อกระโดดไปเริ่มวนซ้ำรอบถัดไปทันที', example: 'if (isBot) { continue; }' },
  { id: 'jdb-easy-29', topic: 'java', term: 'import', category: 'Java Structure', meaningTh: 'คำสั่งนำเข้าคลาสหรือไลบรารีจากแพ็กเกจอื่นมาใช้งานในไฟล์ปัจจุบัน เช่น ArrayList หรือ Scanner', example: 'import java.util.ArrayList;' },
  { id: 'jdb-easy-30', topic: 'java', term: 'package', category: 'Java Structure', meaningTh: 'การระบุชื่อโฟลเดอร์หรือหมวดหมู่ของคลาส เพื่อจัดระเบียบโปรเจกต์ขนาดใหญ่และป้องกันชื่อคลาสซ้ำกัน', example: 'package com.typingrace.model;' },
  { id: 'jdb-easy-31', topic: 'java', term: 'char', category: 'Java Data Type', meaningTh: 'ชนิดข้อมูลพื้นฐานสำหรับเก็บตัวอักษรหรือสัญลักษณ์เพียง 1 ตัว โดยต้องครอบด้วยเครื่องหมายคำพูดเดี่ยว (\'...\')', example: "char grade = 'A';" },
  { id: 'jdb-easy-32', topic: 'java', term: 'long', category: 'Java Data Type', meaningTh: 'ชนิดข้อมูลตัวเลขจำนวนเต็มขนาดใหญ่ (64-bit) ใช้เก็บค่าที่เกินขอบเขตของ int เช่น เวลา Timestamp', example: 'long startTime = System.currentTimeMillis();' },
  { id: 'jdb-easy-33', topic: 'java', term: 'System.out.println', category: 'Java Output', meaningTh: 'คำสั่งมาตรฐานของ Java สำหรับแสดงข้อความหรือค่าตัวแปรออกทางหน้าจอคอนโซลพร้อมขึ้นบรรทัดใหม่', example: 'System.out.println("Race Start!");' },
  { id: 'jdb-easy-34', topic: 'java', term: 'null', category: 'Java Reference', meaningTh: 'ค่าพิเศษที่ระบุว่าตัวแปรอ้างอิง (Object Reference) ยังไม่ได้ชี้ไปยังอ็อบเจกต์ใดในหน่วยความจำ', example: 'Player winner = null;' },
  { id: 'jdb-easy-35', topic: 'db', term: 'CREATE TABLE', category: 'SQL DDL', meaningTh: 'คำสั่ง SQL สำหรับสร้างตารางใหม่ในฐานข้อมูล พร้อมกำหนดชื่อคอลัมน์ ชนิดข้อมูล และคีย์ต่างๆ', example: 'CREATE TABLE cars (id INT PRIMARY KEY, model VARCHAR(60));' },
  { id: 'jdb-easy-36', topic: 'db', term: 'DROP TABLE', category: 'SQL DDL', meaningTh: 'คำสั่ง SQL สำหรับลบทั้งโครงสร้างตารางและข้อมูลทั้งหมดภายในตารางออกจากฐานข้อมูลอย่างถาวร', example: 'DROP TABLE IF EXISTS temp_logs;' },
  { id: 'jdb-easy-37', topic: 'db', term: 'ALTER TABLE', category: 'SQL DDL', meaningTh: 'คำสั่ง SQL สำหรับแก้ไขโครงสร้างตารางที่มีอยู่แล้ว เช่น เพิ่มคอลัมน์ใหม่ ลบคอลัมน์ หรือเปลี่ยนชนิดข้อมูล', example: 'ALTER TABLE players ADD COLUMN avatar_url VARCHAR(255);' },
  { id: 'jdb-easy-38', topic: 'db', term: 'NOT NULL', category: 'SQL Constraint', meaningTh: 'ข้อกำหนดที่บังคับให้คอลัมน์นั้นต้องมีข้อมูลเสมอ ห้ามปล่อยเป็นค่าว่าง (NULL) ตอนเพิ่มหรือแก้ไขข้อมูล', example: 'email VARCHAR(100) NOT NULL' },
  { id: 'jdb-easy-39', topic: 'db', term: 'UNIQUE', category: 'SQL Constraint', meaningTh: 'ข้อกำหนดที่บังคับให้ข้อมูลในคอลัมน์นั้นห้ามซ้ำกันทั้งตาราง นิยมใช้กับอีเมล รหัสนักศึกษา หรือ Username', example: 'username VARCHAR(50) NOT NULL UNIQUE' },
  { id: 'jdb-easy-40', topic: 'db', term: 'DEFAULT', category: 'SQL Constraint', meaningTh: 'การกำหนดค่าเริ่มต้นอัตโนมัติให้คอลัมน์ หากคำสั่ง INSERT ไม่ได้ระบุค่าของคอลัมน์นั้นเข้ามา', example: 'wins INT DEFAULT 0' },
  { id: 'jdb-easy-41', topic: 'db', term: 'AND OR', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการตรรกะใน WHERE โดย AND ต้องเป็นจริงทุกเงื่อนไข ส่วน OR เป็นจริงเพียงเงื่อนไขใดเงื่อนไขหนึ่งก็ผ่าน', example: "SELECT * FROM scores WHERE lang = 'th' AND wpm >= 70;" },
  { id: 'jdb-easy-42', topic: 'db', term: 'LIKE', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการค้นหาข้อความแบบคล้ายคลึง (Pattern Matching) โดยใช้ % แทนตัวอักษรจำนวนเท่าใดก็ได้', example: "SELECT * FROM players WHERE name LIKE 'Racer%';" },
  { id: 'jdb-easy-43', topic: 'db', term: 'IN', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการตรวจสอบว่าค่าในคอลัมน์ตรงกับรายการใดรายการหนึ่งในชุดค่าที่ระบุไว้หรือไม่', example: "SELECT * FROM races WHERE diff IN ('normal', 'hard');" },
  { id: 'jdb-easy-44', topic: 'db', term: 'BETWEEN', category: 'SQL Operator', meaningTh: 'ตัวดำเนินการคัดกรองข้อมูลที่อยู่ในช่วงค่าเริ่มต้นถึงค่าสิ้นสุด (นับรวมค่าขอบเขตทั้งสองฝั่ง)', example: 'SELECT * FROM scores WHERE wpm BETWEEN 60 AND 100;' },
  { id: 'jdb-easy-45', topic: 'db', term: 'LIMIT', category: 'SQL Clause', meaningTh: 'คำสั่งจำกัดจำนวนแถวสูงสุดที่ต้องการดึงมาแสดงผล นิยมใช้ทำตารางอันดับ Top 10 หรือระบบแบ่งหน้า (Pagination)', example: 'SELECT * FROM leaderboard ORDER BY wpm DESC LIMIT 10;' },
  { id: 'jdb-easy-46', topic: 'db', term: 'DATE DATETIME', category: 'SQL Data Type', meaningTh: 'ชนิดข้อมูลสำหรับเก็บวันที่ (YYYY-MM-DD) และวันเวลาครบถ้วน (YYYY-MM-DD HH:MM:SS) เพื่อใช้คำนวณช่วงเวลา', example: 'created_at DATETIME DEFAULT CURRENT_TIMESTAMP' }
];

const NEW_JAVA_DB_NORMAL = [
  { id: 'jdb-norm-23', topic: 'java', term: 'HashMap', category: 'Java Collections', meaningTh: 'โครงสร้างข้อมูลเก็บคู่ Key-Value ที่ค้นหา เพิ่ม และลบข้อมูลได้รวดเร็วมากระดับ O(1) โดย Key ห้ามซ้ำกัน', example: 'HashMap<String, Integer> highScores = new HashMap<>();' },
  { id: 'jdb-norm-24', topic: 'java', term: 'HashSet', category: 'Java Collections', meaningTh: 'โครงสร้างข้อมูลสำหรับเก็บชุดสมาชิกที่ไม่ซ้ำกันเลย เหมาะสำหรับใช้ตัดข้อมูลซ้ำหรือเช็กการมีอยู่ของสมาชิก', example: 'HashSet<String> roomCodes = new HashSet<>();' },
  { id: 'jdb-norm-25', topic: 'java', term: 'LinkedList', category: 'Java Collections', meaningTh: 'โครงสร้างข้อมูลแบบโหนดเชื่อมโยง (Doubly Linked List) ที่เพิ่มหรือลบข้อมูลหัว-ท้ายได้รวดเร็วโดยไม่ต้องเลื่อน Array', example: 'LinkedList<String> queue = new LinkedList<>();' },
  { id: 'jdb-norm-26', topic: 'java', term: 'StringBuilder', category: 'Java String API', meaningTh: 'คลาสสำหรับต่อหรือแก้ไขข้อความจำนวนมากในลูปอย่างมีประสิทธิภาพ ประหยัดหน่วยความจำกว่าการใช้ String + String', example: 'StringBuilder sb = new StringBuilder(); sb.append("OK");' },
  { id: 'jdb-norm-27', topic: 'java', term: 'equals', category: 'Java Object Method', meaningTh: 'เมธอดสำหรับเปรียบเทียบเนื้อหาภายในของอ็อบเจกต์ (เช่น String) ว่าเหมือนกันหรือไม่ แทนการใช้เครื่องหมาย ==', example: 'if (inputWord.equals(targetWord)) { score++; }' },
  { id: 'jdb-norm-28', topic: 'java', term: 'toString', category: 'Java Object Method', meaningTh: 'เมธอดมาตรฐานที่แปลงข้อมูลของอ็อบเจกต์ให้อยู่ในรูปแบบข้อความที่อ่านง่ายเมื่อสั่งพิมพ์หรือบันทึก Log', example: '@Override public String toString() { return name + ":" + wpm; }' },
  { id: 'jdb-norm-29', topic: 'java', term: 'instanceof', category: 'Java Operator', meaningTh: 'ตัวดำเนินการตรวจสอบว่าอ็อบเจกต์ตัวหนึ่งถูกสร้างมาจากคลาสหรือ Interface ที่ระบุหรือไม่ก่อนทำการแปลงชนิด', example: 'if (vehicle instanceof TurboCar) { ((TurboCar) vehicle).boost(); }' },
  { id: 'jdb-norm-30', topic: 'java', term: 'throw throws', category: 'Error Handling', meaningTh: 'throw ใช้สั่งโยน Exception ขึ้นเองในโค้ด ส่วน throws ใช้ประกาศที่หัวเมธอดว่าเมธอดนี้อาจส่งข้อผิดพลาดออกไป', example: 'public void loadData() throws SQLException { throw new SQLException(); }' },
  { id: 'jdb-norm-31', topic: 'java', term: 'finally', category: 'Error Handling', meaningTh: 'บล็อกคำสั่งต่อท้าย try-catch ที่จะทำงานเสมอไม่ว่าจะเกิดข้อผิดพลาดหรือไม่ นิยมใช้คืนทรัพยากรหรือปิดการเชื่อมต่อ', example: 'try { runQuery(); } finally { closeResource(); }' },
  { id: 'jdb-norm-32', topic: 'java', term: 'enum', category: 'Java Type', meaningTh: 'ชนิดข้อมูลพิเศษสำหรับกำหนดชุดค่าคงที่ที่มีขอบเขตแน่นอน ป้องกันการพิมพ์ค่าผิด เช่น สถานะห้องแข่ง', example: 'enum RaceState { WAITING, COUNTDOWN, RACING, FINISHED }' },
  { id: 'jdb-norm-33', topic: 'java', term: 'Getter Setter', category: 'Java Encapsulation', meaningTh: 'คู่เมธอดมาตรฐาน (getXxx / setXxx) สำหรับอ่านและตรวจสอบความถูกต้องก่อนแก้ไขค่าตัวแปร private ภายในคลาส', example: 'public void setWpm(int wpm) { if (wpm >= 0) this.wpm = wpm; }' },
  { id: 'jdb-norm-34', topic: 'java', term: 'Collections', category: 'Java Utility', meaningTh: 'คลาสยูทิลิตี้ใน java.util ที่มีเมธอดสำเร็จรูปสำหรับเรียงลำดับ (sort) สลับตำแหน่ง (shuffle) หรือหาค่าสูงสุด-ต่ำสุด', example: 'Collections.sort(scoreList); Collections.shuffle(wordList);' },
  { id: 'jdb-norm-35', topic: 'db', term: 'RIGHT JOIN', category: 'SQL Join', meaningTh: 'ดึงข้อมูลทุกแถวจากตารางฝั่งขวาเป็นหลัก และนำข้อมูลที่จับคู่ได้จากตารางฝั่งซ้ายมาแสดง (ถ้าไม่มีจะเป็น NULL)', example: 'SELECT p.name, r.room_code FROM players p RIGHT JOIN rooms r ON p.room_id = r.id;' },
  { id: 'jdb-norm-36', topic: 'db', term: 'UNION', category: 'SQL Set Operator', meaningTh: 'คำสั่งรวมผลลัพธ์จากคำสั่ง SELECT ตั้งแต่ 2 ชุดขึ้นไปที่มีจำนวนคอลัมน์ตรงกัน และตัดแถวที่ซ้ำกันออกอัตโนมัติ', example: 'SELECT name FROM solo_winners UNION SELECT name FROM coop_winners;' },
  { id: 'jdb-norm-37', topic: 'db', term: 'SUM AVG', category: 'SQL Aggregate', meaningTh: 'ฟังก์ชันสรุปผลทางคณิตศาสตร์สำหรับหาผลรวมทั้งหมด (SUM) และค่าเฉลี่ย (AVG) ของข้อมูลตัวเลขในคอลัมน์', example: 'SELECT AVG(wpm) AS avg_wpm, SUM(races) AS total_races FROM stats;' },
  { id: 'jdb-norm-38', topic: 'db', term: 'MIN MAX', category: 'SQL Aggregate', meaningTh: 'ฟังก์ชันสรุปผลสำหรับค้นหาค่าน้อยที่สุด (MIN) และค่ามากที่สุด (MAX) ในคอลัมน์ เช่น สถิติ WPM สูงสุด', example: 'SELECT MAX(wpm) AS best_wpm, MIN(time_sec) AS fastest_time FROM scores;' },
  { id: 'jdb-norm-39', topic: 'db', term: 'ALIAS AS', category: 'SQL Readability', meaningTh: 'การตั้งชื่อเล่นชั่วคราวให้คอลัมน์หรือตารางด้วยคีย์เวิร์ด AS เพื่อให้อ่านผลลัพธ์และเขียนคำสั่ง JOIN สั้นกระชับขึ้น', example: 'SELECT p.username AS player_name FROM players AS p;' },
  { id: 'jdb-norm-40', topic: 'db', term: 'COALESCE', category: 'SQL Function', meaningTh: 'ฟังก์ชันคืนค่าแรกที่ไม่ใช่ NULL จากรายการที่ส่งเข้าไป นิยมใช้แทนที่ค่า NULL ด้วยค่าเริ่มต้นที่อ่านรู้เรื่อง', example: "SELECT COALESCE(nickname, 'Guest_Racer') FROM players;" },
  { id: 'jdb-norm-41', topic: 'db', term: 'CASE WHEN', category: 'SQL Conditional', meaningTh: 'นิพจน์เงื่อนไขแบบ if-else ภายในคำสั่ง SQL สำหรับแบ่งระดับหรือแปลงค่าข้อมูลระหว่างคิวรี', example: "SELECT name, CASE WHEN wpm >= 90 THEN 'Pro' ELSE 'Rookie' END AS rank FROM scores;" },
  { id: 'jdb-norm-42', topic: 'db', term: 'TRUNCATE', category: 'SQL DDL', meaningTh: 'คำสั่งล้างข้อมูลทุกแถวในตารางอย่างรวดเร็วและรีเซ็ตตัวนับ AUTO_INCREMENT โดยยังคงโครงสร้างตารางไว้เหมือนเดิม', example: 'TRUNCATE TABLE match_logs;' },
  { id: 'jdb-norm-43', topic: 'db', term: 'Composite Key', category: 'Database Key', meaningTh: 'คีย์หลักที่เกิดจากการนำคอลัมน์ตั้งแต่ 2 คอลัมน์ขึ้นไปมารวมกันเพื่อระบุเอกลักษณ์ของแถว มักใช้ในตารางเชื่อม M:N', example: 'PRIMARY KEY (match_id, player_id)' },
  { id: 'jdb-norm-44', topic: 'db', term: 'Data Dictionary', category: 'Database Documentation', meaningTh: 'พจนานุกรมข้อมูลที่อธิบายรายละเอียดโครงสร้างตาราง ชื่อคอลัมน์ ชนิดข้อมูล ความยาว คีย์ และเงื่อนไขทั้งหมดของระบบ', example: 'Field: wpm | Type: INT | Null: NO | Key: IDX | Desc: ความเร็วคำต่อนาที' },
  { id: 'jdb-norm-45', topic: 'db', term: 'ERD', category: 'Database Design', meaningTh: 'Entity Relationship Diagram แผนภาพจำลองความสัมพันธ์ระหว่างเอนทิตีและจำนวนความสัมพันธ์ (1:1, 1:N, M:N) ก่อนสร้างจริง', example: 'User (1) ----< owns >---- (N) GarageCar' },
  { id: 'jdb-norm-46', topic: 'db', term: 'Referential Integrity', category: 'Database Integrity', meaningTh: 'กฎความถูกต้องของการอ้างอิงระหว่าง Foreign Key กับ Primary Key เพื่อป้องกันไม่ให้มีข้อมูลลูกที่อ้างถึงแม่ที่ไม่มีอยู่จริง', example: 'FOREIGN KEY (user_id) REFERENCES users(id)' }
];

const NEW_JAVA_DB_HARD = [
  { id: 'jdb-hard-23', topic: 'java', term: 'Generics', category: 'Java Type Safety', meaningTh: 'การระบุพารามิเตอร์ชนิดข้อมูล (<T>) ให้คลาสหรือเมธอด เพื่อให้ตรวจสอบความถูกต้องของชนิดข้อมูลตั้งแต่ตอนคอมไพล์', example: 'public class ApiResponse<T> { private T data; }' },
  { id: 'jdb-hard-24', topic: 'java', term: 'Lambda Expression', category: 'Functional Java', meaningTh: 'การเขียนฟังก์ชันแบบสั้นกระชับ ((params) -> expression) เพื่อส่งพฤติกรรมเข้าเมธอดหรือใช้งานร่วมกับ Functional Interface', example: 'racers.sort((a, b) -> b.getWpm() - a.getWpm());' },
  { id: 'jdb-hard-25', topic: 'java', term: 'Stream API', category: 'Functional Java', meaningTh: 'เครื่องมือประมวลผลชุดข้อมูลแบบสายพาน (filter, map, sorted, collect) ที่เขียนสั้น อ่านง่าย และรองรับการทำงานแบบขนาน', example: 'list.stream().filter(s -> s.wpm > 80).map(s -> s.name).toList();' },
  { id: 'jdb-hard-26', topic: 'java', term: 'Optional', category: 'Java Null Safety', meaningTh: 'คลาสกล่องห่อหุ้มค่าที่อาจมีหรือไม่มีอยู่ (null) เพื่อบังคับให้จัดการกรณีไม่พบข้อมูลอย่างปลอดภัย ลด NullPointerException', example: 'Optional<Player> p = repo.findById(id); return p.orElse(defaultPlayer);' },
  { id: 'jdb-hard-27', topic: 'java', term: 'Thread', category: 'Java Concurrency', meaningTh: 'หน่วยย่อยของการประมวลผลที่ช่วยให้โปรแกรม Java ทำงานหลายงานพร้อมกัน (Multithreading) เช่น รับเน็ตเวิร์กพร้อมคำนวณเกม', example: 'new Thread(() -> syncRaceRoom()).start();' },
  { id: 'jdb-hard-28', topic: 'java', term: 'synchronized', category: 'Java Concurrency', meaningTh: 'คีย์เวิร์ดล็อกการเข้าถึงเมธอดหรือบล็อกโค้ดให้ทำงานได้ทีละ Thread ป้องกันข้อมูลเสียหายเมื่อหลาย Thread แก้ไขพร้อมกัน', example: 'public synchronized void recordFinish(Player p) { rank++; }' },
  { id: 'jdb-hard-29', topic: 'java', term: 'Serialization', category: 'Java I/O & Network', meaningTh: 'กระบวนการแปลงอ็อบเจกต์ในหน่วยความจำให้เป็นสตรีมไบต์หรือ JSON เพื่อส่งผ่านเครือข่ายหรือบันทึกลงไฟล์', example: 'public class MatchResult implements Serializable { }' },
  { id: 'jdb-hard-30', topic: 'java', term: 'Annotation', category: 'Java Metadata', meaningTh: 'ป้ายกำกับข้อมูลเมตา (@Override, @Entity, @RestController) ที่ให้คำสั่งเสริมแก่คอมไพเลอร์หรือเฟรมเวิร์กตอนรัน', example: '@GetMapping("/api/leaderboard") public List<Score> top() { }' },
  { id: 'jdb-hard-31', topic: 'java', term: 'Spring Boot', category: 'Java Enterprise Framework', meaningTh: 'เฟรมเวิร์กยอดนิยมของภาษา Java สำหรับสร้าง Web API, ระบบหลังบ้าน และเชื่อมต่อฐานข้อมูลระดับองค์กรได้อย่างรวดเร็ว', example: '@SpringBootApplication public class RaceServerApplication { }' },
  { id: 'jdb-hard-32', topic: 'java', term: 'Maven Gradle', category: 'Java Build Tools', meaningTh: 'เครื่องมือจัดการโครงสร้างโปรเจกต์ ดาวน์โหลดไลบรารีภายนอก (Dependencies) อัตโนมัติ และแพ็กไฟล์ .jar สำหรับ Deploy', example: 'pom.xml (Maven) / build.gradle (Gradle)' },
  { id: 'jdb-hard-33', topic: 'java', term: 'Bytecode', category: 'Java Internals', meaningTh: 'รหัสคำสั่งตัวกลางในไฟล์ .class ที่คอมไพเลอร์ javac แปลมาจากโค้ด .java เพื่อให้ JVM นำไปรันได้บนทุกระบบปฏิบัติการ', example: 'javac Main.java -> Main.class (Bytecode)' },
  { id: 'jdb-hard-34', topic: 'java', term: 'Dependency Injection', category: 'Software Architecture', meaningTh: 'รูปแบบการออกแบบที่ส่งอ็อบเจกต์ที่ต้องพึ่งพาจากภายนอกเข้ามาให้คลาสใช้งาน ช่วยให้แยกส่วนโค้ดและเขียน Unit Test ได้ง่าย', example: 'public RaceService(ScoreRepository repo) { this.repo = repo; }' },
  { id: 'jdb-hard-35', topic: 'db', term: 'View', category: 'Database Object', meaningTh: 'ตารางเสมือนที่สร้างจากคำสั่ง SELECT ที่บันทึกไว้ ช่วยซ่อนความซับซ้อนของคำสั่ง JOIN และจำกัดสิทธิ์การเห็นคอลัมน์', example: 'CREATE VIEW v_top_racers AS SELECT name, MAX(wpm) FROM scores GROUP BY name;' },
  { id: 'jdb-hard-36', topic: 'db', term: 'Stored Procedure', category: 'Database Programmability', meaningTh: 'ชุดคำสั่ง SQL ที่คอมไพล์และจัดเก็บบนเซิร์ฟเวอร์ฐานข้อมูล สามารถเรียกใช้งานซ้ำพร้อมส่งพารามิเตอร์ได้เหมือนฟังก์ชัน', example: 'CALL sp_update_season_rank(2026);' },
  { id: 'jdb-hard-37', topic: 'db', term: 'Trigger', category: 'Database Automation', meaningTh: 'โปรแกรมย่อยในฐานข้อมูลที่ทำงานอัตโนมัติทันทีเมื่อเกิดเหตุการณ์ INSERT, UPDATE หรือ DELETE บนตารางที่กำหนด', example: 'CREATE TRIGGER trg_audit_score AFTER INSERT ON scores FOR EACH ROW ...' },
  { id: 'jdb-hard-38', topic: 'db', term: 'Connection Pool', category: 'Database Performance', meaningTh: 'แหล่งเก็บการเชื่อมต่อฐานข้อมูลที่เปิดเตรียมไว้ล่วงหน้า (เช่น HikariCP) เพื่อนำกลับมาใช้ซ้ำ ลดเวลาเชื่อมต่อใหม่ทุกครั้ง', example: 'HikariConfig config = new HikariConfig(); config.setMaximumPoolSize(20);' },
  { id: 'jdb-hard-39', topic: 'db', term: 'SQL Injection', category: 'Database Security', meaningTh: 'ช่องโหว่ความปลอดภัยที่แฮกเกอร์แทรกคำสั่ง SQL อันตรายผ่านช่องกรอกข้อมูล ป้องกันได้ด้วย PreparedStatement', example: "Unsafe: \"WHERE user='\" + input + \"'\" -> Safe: PreparedStatement (?)" },
  { id: 'jdb-hard-40', topic: 'db', term: 'Deadlock', category: 'Database Concurrency', meaningTh: 'สถานการณ์ที่ Transaction สองตัวต่างถือ Lock ข้อมูลที่อีกฝ่ายต้องการ ทำให้ต่างฝ่ายต่างรอคิวกันไม่สิ้นสุด', example: 'Tx1 locks Row A & waits Row B | Tx2 locks Row B & waits Row A' },
  { id: 'jdb-hard-41', topic: 'db', term: 'Isolation Level', category: 'Database Transaction', meaningTh: 'ระดับการแยกตัวของ Transaction (เช่น Read Committed, Repeatable Read) เพื่อป้องกันปัญหาอ่านข้อมูลค้างหรือข้อมูลเพี้ยน', example: 'SET TRANSACTION ISOLATION LEVEL READ COMMITTED;' },
  { id: 'jdb-hard-42', topic: 'db', term: 'Execution Plan', category: 'Query Optimization', meaningTh: 'แผนการทำงานที่ระบบฐานข้อมูลใช้วิเคราะห์วิธีค้นหาข้อมูล (ดูผ่านคำสั่ง EXPLAIN) เพื่อตรวจสอบว่าใช้ Index หรือไม่', example: 'EXPLAIN ANALYZE SELECT * FROM scores WHERE player_id = 42;' },
  { id: 'jdb-hard-43', topic: 'db', term: 'ORM', category: 'Java Persistence', meaningTh: 'Object-Relational Mapping เทคนิคการแมปตารางในฐานข้อมูลให้เป็นคลาสในโค้ด เช่น JPA / Hibernate ลดการเขียน SQL ซ้ำซาก', example: '@Entity @Table(name = "players") public class Player { @Id Long id; }' },
  { id: 'jdb-hard-44', topic: 'db', term: '1NF 2NF 3NF', category: 'Normalization Stages', meaningTh: 'ลำดับขั้นมาตรฐานของ Normalization: 1NF ค่าในช่องต้องแยกย่อยสุด, 2NF ขึ้นกับ PK ทั้งหมด, 3NF ไม่มีคอลัมน์ทั่วไปขึ้นต่อกันเอง', example: '1NF (Atomic) -> 2NF (Full Key Dep) -> 3NF (No Transitive Dep)' },
  { id: 'jdb-hard-45', topic: 'db', term: 'ON DELETE CASCADE', category: 'Foreign Key Action', meaningTh: 'กฎของ Foreign Key ที่สั่งให้ฐานข้อมูลลบแถวข้อมูลลูกที่อ้างอิงอยู่โดยอัตโนมัติทันทีที่แถวข้อมูลแม่ถูกลบ', example: 'FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE' },
  { id: 'jdb-hard-46', topic: 'db', term: 'executeUpdate', category: 'Java JDBC Method', meaningTh: 'เมธอดของ PreparedStatement ใน JDBC ที่ใช้รันคำสั่ง INSERT, UPDATE, DELETE และคืนค่าจำนวนแถวที่ถูกแก้ไข', example: 'int rowsAffected = ps.executeUpdate();' }
];

function serializeItems(items) {
  return items
    .map(
      (it) => `      {
        id: ${JSON.stringify(it.id)},
        topic: ${JSON.stringify(it.topic)},
        term: ${JSON.stringify(it.term)},
        category: ${JSON.stringify(it.category)},
        meaningTh: ${JSON.stringify(it.meaningTh)},
        example: ${JSON.stringify(it.example)}
      }`
    )
    .join(',\n');
}

code = code.replace(/(id:\s*'jdb-easy-22'[\s\S]*?\n\s*\})/, `$1,\n${serializeItems(NEW_JAVA_DB_EASY)}`);
code = code.replace(/(id:\s*'jdb-norm-22'[\s\S]*?\n\s*\})/, `$1,\n${serializeItems(NEW_JAVA_DB_NORMAL)}`);
code = code.replace(/(id:\s*'jdb-hard-22'[\s\S]*?\n\s*\})/, `$1,\n${serializeItems(NEW_JAVA_DB_HARD)}`);

const NEW_TH_EASY = [
  'การเขียนโปรแกรมที่ดีเริ่มต้นจากการตั้งชื่อตัวแปรให้สื่อความหมายและอ่านเข้าใจง่าย',
  'ฐานข้อมูลที่ออกแบบโครงสร้างตารางไว้อย่างเป็นระเบียบช่วยให้ค้นหาข้อมูลได้รวดเร็วทันใจ',
  'ฝึกพิมพ์สัมผัสวันละสิบห้านาทีช่วยเพิ่มความคล่องตัวของนิ้วมือและลดอาการเมื่อยล้าได้มาก',
  'สายตาควรมองล่วงหน้าไปหนึ่งคำเสมอเพื่อให้สมองสั่งการไปยังปลายนิ้วได้อย่างต่อเนื่อง',
  'ระบบสำรองข้อมูลอัตโนมัติช่วยป้องกันความเสียหายหากเกิดเหตุขัดข้องกับเครื่องแม่ข่ายหลัก',
  'การจัดการคลังสินค้าและระบบขนส่งที่แม่นยำช่วยลดต้นทุนและส่งมอบสินค้าถึงมือลูกค้าตรงเวลา',
  'หน้าจอแสดงผลที่เรียบง่ายและชัดเจนช่วยให้ผู้ใช้งานเข้าใจสถานะการทำงานของระบบได้ทันที',
  'คีย์บอร์ดแมคคานิคอลที่ตอบสนองไวช่วยให้จังหวะการพิมพ์ในสนามแข่งลื่นไหลไม่มีสะดุด',
  'แสงไฟสีเขียวบนเส้นสตาร์ทคือสัญญาณให้เร่งเครื่องยนต์เต็มกำลังมุ่งตรงสู่เส้นชัย',
  'การตรวจสอบความถูกต้องของข้อมูลก่อนบันทึกลงฐานข้อมูลช่วยป้องกันข้อผิดพลาดในระยะยาว',
  'นักพัฒนาซอฟต์แวร์ที่ดีควรเขียนคำอธิบายโค้ดในส่วนที่ซับซ้อนเพื่อให้ทีมงานดูแลต่อได้สะดวก',
  'ความเร็วในการพิมพ์จะเพิ่มขึ้นเองตามธรรมชาติเมื่อคุณให้ความสำคัญกับความแม่นยำก่อนเสมอ',
  'ระบบเครือข่ายที่เสถียรทำให้การแข่งขันแบบเรียลไทม์ระหว่างผู้เล่นหลายคนราบรื่นไร้ดีเลย์',
  'การจัดวางตำแหน่งปุ่มกดบนหน้าเว็บให้ใช้งานง่ายช่วยสร้างประสบการณ์ที่ดีให้กับผู้เข้าชม',
  'ทุกความสำเร็จในการแข่งขันเกิดจากการฝึกซ้อมอย่างสม่ำเสมอและการเรียนรู้จากข้อผิดพลาด'
];

const NEW_TH_NORMAL = [
  'การเชื่อมตารางฐานข้อมูลด้วยคำสั่งอินเนอร์จอยน์ช่วยให้ดึงข้อมูลที่สัมพันธ์กันจากหลายตารางได้ในครั้งเดียว',
  'สถาปัตยกรรมเชิงวัตถุในภาษาจาวาช่วยแยกหน้าที่การทำงานของแต่ละคลาสออกจากกันอย่างชัดเจนและเป็นสัดส่วน',
  'ระบบจัดการห่วงโซ่อุปทานยุคใหม่ใช้ข้อมูลแบบเรียลไทม์ในการวางแผนเส้นทางขนส่งและควบคุมระดับสินค้าคงคลัง',
  'การสร้างดัชนีให้กับคอลัมน์ที่ถูกค้นหาบ่อยช่วยลดเวลาประมวลผลของคำสั่งคิวรีในฐานข้อมูลขนาดใหญ่ได้อย่างมาก',
  'เมื่อพิมพ์คำศัพท์ได้อย่างแม่นยำต่อเนื่องกัน แรงดันบูสต์ของเทอร์โบจะสะสมพลังเพื่อพุ่งทะยานแซงคู่แข่ง',
  'การดักจับข้อผิดพลาดด้วยบล็อกไทร์แคตช์ช่วยป้องกันไม่ให้โปรแกรมหยุดทำงานกะทันหันเมื่อการเชื่อมต่อขัดข้อง',
  'ชุดข้อมูลที่ผ่านการจัดบรรทัดฐานถึงระดับที่สามจะช่วยลดความซ้ำซ้อนและป้องกันความขัดแย้งของข้อมูลในตาราง',
  'นักออกแบบระบบต้องวิเคราะห์ความต้องการของผู้ใช้งานอย่างละเอียดก่อนเริ่มลงมือเขียนโค้ดและสร้างฐานข้อมูล',
  'การทดสอบระบบภายใต้ภาระงานหนักช่วยให้ทีมวิศวกรค้นพบคอขวดของเซิร์ฟเวอร์ก่อนเปิดให้บริการจริง',
  'เสียงเครื่องยนต์เทอร์โบชาร์จเจอร์คำรามประสานกับเสียงโบออฟวาล์วทุกครั้งที่นักแข่งเปลี่ยนเกียร์อย่างแม่นยำ',
  'การใช้พารามิเตอร์ในคำสั่งพรีแพร์สเตตเมนต์เป็นวิธีมาตรฐานที่ช่วยป้องกันการโจมตีแบบเอสคิวแอลอินเจกชัน',
  'หน้าปัดแสดงผลความเร็วคำต่อนาทีและอัตราความแม่นยำช่วยให้นักแข่งปรับจังหวะการพิมพ์ได้ตลอดการแข่งขัน',
  'การพัฒนาเว็บแอปพลิเคชันแบบเรียลไทม์ต้องอาศัยการสื่อสารสองทางที่รวดเร็วระหว่างฝั่งไคลเอนต์และเซิร์ฟเวอร์',
  'ระบบคลาวด์สมัยใหม่ช่วยให้ทีมพัฒนาสามารถปรับขยายทรัพยากรการประมวลผลตามจำนวนผู้ใช้งานที่เพิ่มขึ้นได้ทันที',
  'สมาธิที่แน่วแน่ในจังหวะเร่งสปีดช่วงท้ายสนามคือตัวตัดสินว่าใครจะเข้าเส้นชัยเป็นอันดับหนึ่ง'
];

const NEW_TH_HARD = [
  'กระบวนการทำนอร์มัลไลเซชันตั้งแต่ระดับที่หนึ่งจนถึงระดับที่สามช่วยขจัดความขึ้นต่อกันบางส่วนและความขึ้นต่อกันทางอ้อมของแอตทริบิวต์',
  'คุณสมบัติเอซิดของทรานแซกชันในระบบจัดการฐานข้อมูลเชิงสัมพันธ์รับประกันความสมบูรณ์ของข้อมูลแม้เกิดเหตุไฟฟ้าดับระหว่างประมวลผล',
  'การใช้พูลการเชื่อมต่อฐานข้อมูลที่เปิดเตรียมไว้ล่วงหน้าช่วยลดภาระการสร้างซ็อกเก็ตใหม่และรองรับผู้ใช้งานพร้อมกันจำนวนมหาศาล',
  'หลักการห่อหุ้มข้อมูลและการสืบทอดคุณสมบัติในภาษาจาวาช่วยลดความซ้ำซ้อนของซอร์สโค้ดและเพิ่มความยืดหยุ่นในการขยายระบบในอนาคต',
  'ระบบโลจิสติกส์อัจฉริยะผสานการวิเคราะห์ข้อมูลขนาดใหญ่เข้ากับระบบติดตามตำแหน่งยานพาหนะเพื่อเพิ่มประสิทธิภาพการกระจายสินค้าทั่วประเทศ',
  'การปรับแต่งแผนการประมวลผลคิวรีโดยวิเคราะห์จากดัชนีและสถิติการกระจายตัวของข้อมูลช่วยลดการอ่านดิสก์ที่ไม่จำเป็นได้อย่างมหาศาล',
  'กลไกการจัดการหน่วยความจำอัตโนมัติของเครื่องเสมือนจาวาคอยตรวจสอบและคืนพื้นที่ของอ็อบเจกต์ที่หมดอายุการใช้งานโดยไม่รบกวนการทำงานหลัก',
  'สถาปัตยกรรมไมโครเซอร์วิสแยกบริการย่อยแต่ละส่วนออกจากกันอย่างอิสระเพื่อให้สามารถพัฒนา ทดสอบ และอัปเดตเวอร์ชันได้โดยไม่กระทบทั้งระบบ',
  'ระดับการแยกตัวของทรานแซกชันถูกออกแบบมาเพื่อสร้างสมดุลระหว่างความถูกต้องของข้อมูลสูงสุดกับความเร็วในการเข้าถึงข้อมูลพร้อมกันหลายคน',
  'ระบบควบคุมเสถียรภาพอิเล็กทรอนิกส์ประมวลผลสัญญาณจากเซ็นเซอร์วัดความเร็วล้อและอัตราเร่งด้านข้างเพื่อรักษาสมดุลตัวรถในทุกย่านความเร็ว',
  'การเข้ารหัสข้อมูลทั้งขณะส่งผ่านเครือข่ายและขณะจัดเก็บบนดิสก์เป็นมาตรฐานความปลอดภัยสำคัญสำหรับระบบสารสนเทศองค์กรยุคดิจิทัล',
  'ชุดคำสั่งสตรีมเอพีไอในภาษาจาวาช่วยให้การกรอง แปลงรูป และสรุปผลข้อมูลในคอลเลกชันขนาดใหญ่ทำได้อย่างกระชับและมีประสิทธิภาพสูง',
  'ความผิดพลาดเพียงตัวอักษรเดียวในคำสั่งฐานข้อมูลอาจส่งผลให้ผลลัพธ์คลาดเคลื่อนหรือเกิดการล็อกข้อมูลค้างระหว่างกระบวนการทำงานพร้อมกัน',
  'ทีมวิศวกรซอฟต์แวร์ใช้ระบบควบคุมเวอร์ชันและไปป์ไลน์การทดสอบอัตโนมัติเพื่อรับประกันคุณภาพของโค้ดก่อนส่งขึ้นเซิร์ฟเวอร์จริงทุกครั้ง',
  'การผสานความแม่นยำระดับสูงสุดเข้ากับความเร็วในการตอบสนองของปลายนิ้วคือกุญแจสู่การทำลายสถิติสนามแข่งทางตรงระดับมืออาชีพ'
];

const NEW_EN_EASY = [
  'Clean code and clear variable names make software projects much easier to maintain.',
  'Well-structured database tables allow applications to retrieve records in milliseconds.',
  'Practicing touch typing for fifteen minutes each day builds lasting muscle memory.',
  'Always look one word ahead on the screen so your fingers never pause between spaces.',
  'Automated backups protect critical project files from unexpected hardware failures.',
  'Efficient supply chain logistics deliver goods on time while keeping operating costs low.',
  'A clean user interface helps players focus on the race without visual distractions.',
  'Responsive mechanical switches register every keystroke with crisp tactile feedback.',
  'When the starting signal flashes green, launch off the line at full throttle.',
  'Validating user input before saving to the database prevents corrupted records.',
  'Helpful comments explain why complex logic exists so teammates can collaborate smoothly.',
  'High accuracy naturally builds top speed once your fingers learn the keyboard layout.',
  'Low-latency network connections keep multiplayer drag races synchronized in real time.',
  'Consistent daily practice turns slow hesitant typing into effortless muscle reflex.',
  'Stay calm under pressure and let steady rhythm carry your car across the finish line.'
];

const NEW_EN_NORMAL = [
  'Joining relational tables with clean foreign keys lets developers query complex data efficiently.',
  'Object-oriented design in Java separates responsibilities into modular, reusable classes.',
  'Modern logistics platforms track shipments in real time to optimize routes and warehouse stock.',
  'Creating indexes on frequently queried columns dramatically accelerates database search performance.',
  'Chaining accurate words together builds turbo boost pressure for an explosive finish-line sprint.',
  'Proper exception handling with try-catch blocks keeps applications stable during network hiccups.',
  'Normalizing database schemas to third normal form eliminates redundant data and update anomalies.',
  'Software engineers analyze system requirements carefully before writing code or designing tables.',
  'Load testing backend servers uncovers performance bottlenecks before real players join the lobby.',
  'Twin turbochargers spool rapidly as clean keystrokes push the tachometer needle toward redline.',
  'Using parameterized prepared statements is the standard defense against SQL injection attacks.',
  'Live telemetry tiles display words per minute and accuracy percentage throughout every sprint.',
  'WebSocket channels enable instant two-way communication between the browser canvas and server.',
  'Cloud infrastructure scales compute resources automatically when player traffic spikes suddenly.',
  'Sharp focus during the final stretch separates podium finishers from the rest of the pack.'
];

const NEW_EN_HARD = [
  'Database normalization from first through third normal form removes partial and transitive dependencies.',
  'ACID transaction guarantees ensure reliable data persistence even if power fails mid-operation.',
  'Connection pooling reuses pre-opened database sockets to handle thousands of concurrent requests.',
  'Encapsulation, inheritance, and polymorphism enable flexible enterprise architectures in Java.',
  'Intelligent freight analytics combine real-time GPS telemetry with predictive demand forecasting.',
  'Analyzing query execution plans reveals full table scans that can be resolved with composite indexes.',
  'The Java Virtual Machine garbage collector reclaims unreferenced heap memory without manual pointers.',
  'Microservice architectures decouple independent domains so teams can deploy updates continuously.',
  'Transaction isolation levels balance strict data consistency against high-throughput concurrency.',
  'Electronic stability controllers sample wheel-speed sensors hundreds of times per second at top speed.',
  'End-to-end TLS encryption protects sensitive credentials in transit across distributed networks.',
  'Java Stream pipelines filter, transform, and aggregate large collections with concise functional syntax.',
  'Lock contention between overlapping transactions can trigger deadlocks unless lock order is consistent.',
  'Automated continuous integration pipelines run unit and integration tests on every pull request.',
  'Combining surgical keystroke precision with relentless cadence shatters quarter-mile speed records.'
];

function serializeStrings(arr) {
  return arr.map((s) => `        ${JSON.stringify(s)}`).join(',\n');
}

code = code.replace(/('เพียงแค่กดแป้นพิมพ์อย่างต่อเนื่องและลื่นไหล รถของคุณก็จะพุ่งทะยานแซงหน้าทุกคนในสนาม')/, `$1,\n${serializeStrings(NEW_TH_EASY)}`);
code = code.replace(/('เส้นชัยสีขาวดำอยู่ห่างออกไปไม่ไกล เพียงเร่งสปีดปลายนิ้วให้สุดกำลังในช่วงโค้งสุดท้ายของการแข่งขัน')/, `$1,\n${serializeStrings(NEW_TH_NORMAL)}`);
code = code.replace(/('ภายใต้แสงสปอตไลต์ขนาดใหญ่รอบสนามแข่ง ทุกคนต่างจดจ่ออยู่กับจังหวะการกดแป้นพิมพ์ที่ไร้ข้อผิดพลาด')/, `$1,\n${serializeStrings(NEW_TH_HARD)}`);

code = code.replace(/('Cross the finish line at full throttle by keeping your accuracy near one hundred percent\.')/, `$1,\n${serializeStrings(NEW_EN_EASY)}`);
code = code.replace(/('Shatter the track record by chaining clean words together from launch until finish\.')/, `$1,\n${serializeStrings(NEW_EN_NORMAL)}`);
code = code.replace(/('Championship contenders sustain triple-digit typing speeds with surgical accuracy under pressure\.')/, `$1,\n${serializeStrings(NEW_EN_HARD)}`);

code = code.replace('if (seen.length > 60) seen.shift();', 'if (seen.length > 160) seen.shift();');

fs.writeFileSync(targetFile, code, 'utf8');
console.log('✅ เพิ่มคำศัพท์ใหม่ครบทุกหมวดเรียบร้อยแล้ว! (Java & DB 138 คำ | English 90 โจทย์ | ไทย 90 โจทย์)');
>>>>>>> b85b334ce321e37ee079ae365947a44b174edd7b
