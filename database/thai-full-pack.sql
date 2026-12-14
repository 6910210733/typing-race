-- ==========================================================================
-- TYPING DRAG RACING — FULL THAI & ENGLISH PROMPTS PACK (ALL DIFFICULTIES)
-- Covers every combination of (language x difficulty x distance_category)
-- ==========================================================================
USE sixtysix_frequently;
SET NAMES utf8mb4;

INSERT INTO typing_texts (content, language, difficulty, distance_category, grapheme_count, is_active) VALUES
-- THAI: EASY (short / medium / long)
('เสียงเครื่องยนต์คำรามก้องสนามแข่งทางตรง เมื่อไฟเขียวสว่างขึ้นรถทุกคันก็พุ่งทะยานไปข้างหน้า', 'th', 'easy', 'short', 88, 1),
('รู้จังหวะการกดแป้นพิมพ์ที่แม่นยำและสม่ำเสมอคือกุญแจสำคัญในการทำความเร็วสูงสุดบนสนามแข่ง', 'th', 'easy', 'short', 88, 1),
('วางนิ้วบนแป้นพิมพ์ให้ถูกตำแหน่ง ตั้งสมาธิให้มั่นคง แล้วเร่งความเร็วแซงคู่แข่งเข้าสู่เส้นชัย', 'th', 'easy', 'short', 88, 1),
('แสงไฟนีออนสะท้อนบนพื้นถนนยางมะตอยขณะที่รถแข่งเร่งเครื่องผ่านระยะควอเตอร์ไมล์อย่างรวดเร็ว', 'th', 'easy', 'medium', 88, 1),
('ทุกตัวอักษรที่พิมพ์ถูกต้องจะเปลี่ยนเป็นแรงม้าส่งตรงลงสู่ล้อหลังเพื่อพุ่งทะยานสู่เส้นชัย', 'th', 'easy', 'medium', 88, 1),
('คู่แข่งที่อยู่ด้านหน้ากำลังเร่งเครื่องหนี กดแป้นพิมพ์ให้ต่อเนื่องเพื่อแซงขึ้นเป็นอันดับหนึ่ง', 'th', 'easy', 'long', 88, 1),

-- THAI: NORMAL (short / medium / long)
('ไฟสัญญาณสีแดงดับลงและเปลี่ยนเป็นสีเขียวสว่างจ้า ทันทีที่ล้อหลังบดลงบนพื้นแทร็กที่อุ่นกำลังดี รถแข่งก็พุ่งทะยานออกจากเส้นสตาร์ท', 'th', 'normal', 'short', 128, 1),
('เทอร์โบคู่เริ่มทำงานเต็มประสิทธิภาพพร้อมแรงบิดมหาศาลที่ส่งตรงลงสู่ล้อหลัง เมื่อจังหวะการพิมพ์ของคุณต่อเนื่องไม่มีสะดุด รถแข่งจะปลดล็อกความเร็วสูงสุดทันที', 'th', 'normal', 'medium', 148, 1),
('การแข่งขันแดร็กเรซซิ่งวัดกันที่จังหวะออกตัวและอัตราเร่งทางตรง ไม่มีทางโค้งให้ผ่อนคันเร่ง มีเพียงความเร็วและความแม่นยำของปลายนิ้วที่จะพาคุณคว้าชัยชนะ', 'th', 'normal', 'medium', 147, 1),
('รู้ทันจังหวะการเปลี่ยนเกียร์และรักษาความแม่นยำให้สูงกว่าเก้าสิบห้าเปอร์เซ็นต์ตลอดช่วงกลางสนาม จะช่วยรักษาระดับบูสต์ของเทอร์โบให้ทำงานต่อเนื่องจนถึงเส้นชัย', 'th', 'normal', 'medium', 150, 1),
('อากาศเย็นยามค่ำคืนช่วยเพิ่มประสิทธิภาพการเผาไหม้ของเครื่องยนต์ ทำให้รอบเครื่องกวาดขึ้นสู่โซนสีแดงได้อย่างรวดเร็วและส่งรถพุ่งทะยานไปข้างหน้าอย่างดุดัน', 'th', 'normal', 'long', 148, 1),

-- THAI: HARD (short / medium / long)
('เซ็นเซอร์วัดอุณหภูมิไอเสียและแรงดันบูสต์ทำงานประสานกันยี่สิบครั้งต่อวินาที ขณะที่ปลายนิ้วของคุณถ่ายทอดคำสั่งผ่านแป้นพิมพ์ด้วยความเร็วสูง', 'th', 'hard', 'short', 135, 1),
('ระบบเกียร์ซีเควนเชียลเปลี่ยนอัตราทดภายในเวลาเพียงสี่สิบห้ามิลลิวินาที แรงกดอากาศจากสปอยเลอร์หลังช่วยยึดเกาะพื้นสนามอย่างมั่นคงขณะที่เข็มวัดความเร็วพุ่งทะลุขีดจำกัด', 'th', 'hard', 'medium', 165, 1),
('โครงสร้างตัวถังคาร์บอนไฟเบอร์น้ำหนักเบาผสานกับระบบขับเคลื่อนไฟฟ้าแรงดันสูงสร้างอัตราเร่งจากศูนย์ถึงหนึ่งร้อยกิโลเมตรต่อชั่วโมงภายในเวลาไม่ถึงสองวินาที พร้อมระบบควบคุมการทรงตัวอัจฉริยะ', 'th', 'hard', 'long', 189, 1),
('ภายใต้แสงสปอตไลต์ขนาดใหญ่รอบสนามแข่ง นักแข่งทุกคนต่างจดจ่ออยู่กับหน้าจอมาตรวัดและจังหวะการกดแป้นพิมพ์ที่ไร้ข้อผิดพลาด เพราะเพียงเสี้ยววินาทีเดียวก็สามารถตัดสินแชมป์ของรายการนี้ได้', 'th', 'hard', 'long', 188, 1),

-- ENGLISH: EASY (short / medium / long)
('Midnight floodlights illuminate the quarter mile strip as twin turbo engines roar at the starting line.', 'en', 'easy', 'short', 102, 1),
('Smooth finger placement and steady rhythm unlock maximum acceleration down the straight asphalt track.', 'en', 'easy', 'medium', 101, 1),
('Carbon fiber splitters slice through the rushing wind while rear slicks grip the warm racing surface.', 'en', 'easy', 'long', 101, 1),

-- ENGLISH: NORMAL (short / medium / long)
('Launch control holds engine revolutions at the optimal torque curve until the final red light drops.', 'en', 'normal', 'short', 98, 1),
('Every clean word feeds high-octane boost straight into the combustion chamber, pushing your speedometer higher while leaving rival racers trailing in your slipstream.', 'en', 'normal', 'medium', 158, 1),
('Aerodynamic downforce presses the chassis firmly onto the track at high velocity, allowing precision typists to maintain peak top speed all the way to the checkered flag.', 'en', 'normal', 'long', 163, 1),

-- ENGLISH: HARD (short / medium / long)
('Sequential gearboxes slam ratios in forty-five milliseconds while active aerodynamic flaps balance downforce.', 'en', 'hard', 'short', 106, 1),
('Telemetry sensors monitor exhaust gas temperatures, boost pressure, and wheel slip twenty times per second while zero-latency keystrokes propel the prototype hypercar.', 'en', 'hard', 'medium', 161, 1),
('Precision mechanical switches register every actuation cleanly at over one hundred words per minute, channeling uninterrupted kinetic energy straight through the drivetrain to shatter track records.', 'en', 'hard', 'long', 188, 1);

-- Sync grapheme_count to Unicode code point length so Thai characters (e.g. รู้ = 3) match keystroke-by-keystroke
UPDATE typing_texts SET grapheme_count = CHAR_LENGTH(content);
