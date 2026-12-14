-- TYPING DRAG RACING - Initial Seed Data
USE sixtysix_frequently;
SET NAMES utf8mb4;

-- Seed 8 Distinct Arcade Drag Racing Cars
INSERT INTO cars (car_id, car_slug, car_name, car_name_th, category, sprite_path, default_color, top_speed_stat, accel_stat, is_active) VALUES
(1, 'apex-gt',       'Apex GT',          'เอเพ็กซ์ จีที',       'Supercar',    '/assets/cars/apex-gt.svg',       '#5B8CFF', 92, 90, 1),
(2, 'nitro-muscle',  'Nitro Muscle V8',  'ไนโตร มัสเซิล V8',    'Muscle',      '/assets/cars/nitro-muscle.svg',  '#FF9F43', 90, 95, 1),
(3, 'cyber-drift',   'Cyber Pulse RX',   'ไซเบอร์ พัลส์ RX',     'Tuner',       '/assets/cars/cyber-drift.svg',   '#69F0AE', 89, 93, 1),
(4, 'phantom-f1',    'Phantom Formula',  'แฟนธอม ฟอร์มูล่า',    'Open-Wheel',  '/assets/cars/phantom-f1.svg',    '#FF5252', 98, 91, 1),
(5, 'thunder-bolt',  'Thunder Bolt EV',  'ธันเดอร์ โบลต์ EV',    'Hyper EV',    '/assets/cars/thunder-bolt.svg',  '#00E5FF', 91, 98, 1),
(6, 'vortex-pro',    'Vortex Pro Stock', 'วอร์เท็กซ์ โปร สต็อก', 'Dragster',    '/assets/cars/vortex-pro.svg',    '#E040FB', 97, 94, 1),
(7, 'blaze-rally',   'Blaze Turbo RS',   'เบลซ เทอร์โบ RS',     'Street RS',   '/assets/cars/blaze-rally.svg',   '#FFD740', 87, 92, 1),
(8, 'eclipse-proto', 'Eclipse Prototype','อีคลิปส์ โปรโตไทป์', 'Hypercar',    '/assets/cars/eclipse-proto.svg', '#40C4FF', 95, 92, 1)
ON DUPLICATE KEY UPDATE
  car_name = VALUES(car_name),
  car_name_th = VALUES(car_name_th),
  sprite_path = VALUES(sprite_path),
  default_color = VALUES(default_color),
  is_active = 1;

-- Seed English & Thai Typing Texts
INSERT INTO typing_texts (content, language, difficulty, distance_category, grapheme_count, is_active) VALUES
('Green lights flash on the strip. Floor the pedal and race straight to the checkered flag.', 'en', 'easy', 'short', 89, 1),
('Clean shifts and steady hands win drag races. Keep your eyes locked on the finish line.', 'en', 'easy', 'short', 87, 1),
('Engines roar down the quarter mile as bright neon lights guide your car forward.', 'en', 'easy', 'short', 80, 1),
('Every keystroke sends pure power straight to your rear wheels. Stay calm, keep a steady rhythm, and watch your speed climb down the straight asphalt strip until you cross the finish line first.', 'en', 'easy', 'medium', 193, 1),
('Drag racing is all about launch timing and clean acceleration. There are no sharp corners or tricky turns on this track, only pure straight-line speed powered by how fast and accurately you type.', 'en', 'easy', 'medium', 195, 1),
('The staging lights glow amber as eight custom machines line up side by side on the midnight drag strip. When the green signal drops, every clean word launches your car closer to victory. Focus on accuracy first because rhythm builds unstoppable momentum down the entire track.', 'en', 'easy', 'long', 276, 1),
('Twin-scroll turbos spool to peak boost as tires bite the heated asphalt for a blistering launch.', 'en', 'normal', 'short', 96, 1),
('Precision typing converts directly into wheel torque; a single slip slows your quarter-mile surge.', 'en', 'normal', 'short', 98, 1),
('Launching off the line requires razor-sharp focus and zero hesitation. As your fingers find their cadence across the keyboard, exhaust flames flare and your speedometer surges past every rival lane on the strip.', 'en', 'normal', 'medium', 211, 1),
('Modern arcade dragsters balance raw horsepower with lightweight carbon aerodynamics. Maintain consistent accuracy through the mid-track zone so your top speed peaks right across the finish banner.', 'en', 'normal', 'medium', 196, 1),
('Under blazing stadium floodlights, drivers stage their engines at high RPM while waiting for the final countdown. Once the light turns green, every accurate character ignites another burst of acceleration. Keep your composure under pressure, recover quickly from any typo, and hold full throttle across the line.', 'en', 'normal', 'long', 312, 1),
('Telemetry confirms 1,450 HP at 8,900 RPM; execute flawless 120-WPM bursts without triggering boost cut!', 'en', 'hard', 'short', 103, 1),
('Sequential gearboxes slam ratios in 45 milliseconds - zero-latency keystrokes maximize terminal velocity.', 'en', 'hard', 'short', 105, 1),
('Aerodynamic downforce pins the chassis at 215 mph while ceramic rotors glow crimson after the traps. Balancing rhythm, punctuation, and capitalization separates podium champions from mid-pack contenders.', 'en', 'hard', 'medium', 203, 1),
('At 300+ km/h down a laser-leveled quarter-mile strip, milliseconds separate photo-finish champions from runners-up! Mastering complex syntax, numbers, and punctuation under intense multiplayer pressure transforms raw keystroke velocity into unbeatable terminal speed.', 'en', 'hard', 'long', 267, 1),
('ไฟเขียวสว่างขึ้นแล้ว กดคันเร่งให้สุดแล้วพุ่งตรงเข้าเส้นชัยให้เร็วที่สุด', 'th', 'easy', 'short', 51, 1),
('พิมพ์ให้ถูกต้องและแม่นยำ รถแข่งของคุณจะพุ่งทะยานไปข้างหน้าอย่างรวดเร็ว', 'th', 'easy', 'short', 56, 1),
('สนามแข่งทางตรงพร้อมแล้ว เตรียมนิ้วให้พร้อมแล้วออกตัวไปพร้อมกันเลย', 'th', 'easy', 'short', 53, 1),
('การแข่งรถทางตรงวัดกันที่ความเร็วและความแม่นยำในการพิมพ์ ยิ่งคุณพิมพ์ได้ต่อเนื่องโดยไม่ผิดพลาด รถของคุณก็จะยิ่งเร่งความเร็วแซงคู่แข่งเข้าเส้นชัยได้อย่างสวยงาม', 'th', 'easy', 'medium', 123, 1),
('แสงไฟนีออนส่องสว่างตลอดแนวสนามแข่งยามค่ำคืน เสียงเครื่องยนต์คำรามกึกก้องก่อนสัญญาณปล่อยตัว เมื่อไฟเขียวติดขึ้นจงรักษาจังหวะการพิมพ์ให้สม่ำเสมอจนจบการแข่งขัน', 'th', 'easy', 'medium', 126, 1),
('ยินดีต้อนรับสู่สนามแข่งรถทางตรงระดับอาเขต ที่นี่ไม่มีทางโค้งให้ต้องชะลอความเร็ว มีเพียงเส้นทางตรงสู่เส้นชัยที่ตัดสินกันด้วยทักษะการพิมพ์ล้วนๆ ตั้งสมาธิให้ดี มองตัวอักษรข้างหน้า แล้วพาหมายเลขรถของคุณเข้าเส้นชัยเป็นคันแรก', 'th', 'easy', 'long', 168, 1),
('เทอร์โบคู่ทำงานเต็มกำลัง ยางบดถนนจนเกิดควันขาวก่อนพุ่งทะยานออกจากจุดสตาร์ท', 'th', 'normal', 'short', 62, 1),
('จังหวะการพิมพ์ที่สม่ำเสมอช่วยรักษาแรงบิดของเครื่องยนต์ให้พุ่งต่อเนื่องจนสุดทาง', 'th', 'normal', 'short', 59, 1),
('ในการแข่งขันแบบหลายคน ทุกเสี้ยววินาทีล้วนมีความหมาย การพิมพ์ผิดเพียงครั้งเดียวอาจทำให้จังหวะสะดุดและเสียตำแหน่งผู้นำ ดังนั้นจงเน้นความแม่นยำควบคู่กับความเร็วสูงสุดเสมอ', 'th', 'normal', 'medium', 133, 1),
('นักแข่งมืออาชีพไม่เคยตื่นตระหนกเมื่อเห็นคู่แข่งเร่งแซง พวกเขารักษาความนิ่งของปลายนิ้ว ควบคุมจังหวะการหายใจ และเร่งสปีดในช่วงท้ายก่อนผ่านธงตราหมากรุก', 'th', 'normal', 'medium', 120, 1),
('เสียงนับถอยหลังดังก้องไปทั่วอัฒจันทร์พร้อมเปลวไฟจากท่อไอเสียที่แลบออกมาเป็นจังหวะ เมื่อสัญญาณเริ่มต้นขึ้น รถแข่งทั้งแปดเลนต่างพุ่งทะยานไปข้างหน้าพร้อมกัน การผสมผสานระหว่างความเร็วในการพิมพ์ภาษาไทยและความแม่นยำของวรรณยุกต์คือกุญแจสำคัญสู่ชัยชนะ', 'th', 'normal', 'long', 195, 1),
('ระบบฉีดเชื้อเพลิงอิเล็กทรอนิกส์ปรับจูนแรงดันบูสต์อัตโนมัติที่รอบเครื่องยนต์ 9,200 รอบต่อนาที!', 'th', 'hard', 'short', 70, 1),
('การพิมพ์สระและวรรณยุกต์ภาษาไทยอย่างแม่นยำภายใต้แรงกดดันสูงคือบทพิสูจน์ฝีมือระดับแชมป์', 'th', 'hard', 'short', 68, 1),
('โครงสร้างตัวถังคาร์บอนไฟเบอร์น้ำหนักเบาพิเศษช่วยลดแรงต้านอากาศขณะทำความเร็วเกิน 320 กิโลเมตรต่อชั่วโมง การควบคุมจังหวะพิมพ์คำศัพท์เฉพาะทางและเครื่องหมายวรรคตอนอย่างไร้ที่ติจะปลดล็อกพละกำลังสูงสุดของเครื่องยนต์', 'th', 'hard', 'medium', 173, 1),
('ภายใต้แสงสปอตไลต์ความเข้มสูงบนสนามแดร็กมาตรฐานสากล นักแข่งทุกคนต้องเผชิญหน้ากับบททดสอบความเร็วระดับสูงสุด ตัวอักษรภาษาไทยที่ซับซ้อนทั้งสระบน ล่าง และวรรณยุกต์ถูกถ่ายทอดเป็นแรงม้าลงสู่ล้อหลังโดยตรง ผู้ที่นิ่งและแม่นยำที่สุดเท่านั้นที่จะคว้าถ้วยรางวัลไปครอง', 'th', 'hard', 'long', 202, 1);
