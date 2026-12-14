<<<<<<< HEAD
const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'client', 'js', 'typing-box-enhancer.js');
if (!fs.existsSync(targetFile)) {
  console.error('❌ ไม่พบไฟล์ client/js/typing-box-enhancer.js');
  process.exit(1);
}

let code = fs.readFileSync(targetFile, 'utf8');

// 1. เพิ่มฟังก์ชันนับความคืบหน้าที่พิมพ์ผ่านจริง (จากตัวอักษรสีเขียว + buffer) แทน input.value ที่ถูกล้างทุกคำ
if (!code.includes('function getActualTypedProgressCount()')) {
  code = code.replace(
    'function renderJavaVocabStudyCard(items, doneCharsCount, forceRedraw) {',
    `function getActualTypedProgressCount() {
    const leafSpans = getPromptLeafSpans();
    const greenCount = getCompletedSpanCount(leafSpans);
    const bufCount = Array.from(correctTextBuffer || '').length;
    return Math.max(greenCount, bufCount);
  }

  function renderJavaVocabStudyCard(items, doneCharsCount, forceRedraw) {`
  );
}

// 2. ป้องกันไม่ให้ค่า 0 จาก input.value มาทับตำแหน่งคำปัจจุบันระหว่างพิมพ์
code = code.replace(
  '// Find which vocabulary item the cursor is currently on\n    let activeItemIdx = 0;',
  `// Find which vocabulary item the cursor is currently on
    const actualProgress = getActualTypedProgressCount();
    let effectiveDone = typeof doneCharsCount === 'number' ? doneCharsCount : actualProgress;
    if (!forceRedraw && effectiveDone === 0 && actualProgress > 0) {
      effectiveDone = actualProgress;
    }

    let activeItemIdx = 0;`
);

code = code.replace(
  /if \(doneCharsCount >= start && doneCharsCount < end\)/g,
  'if (effectiveDone >= start && effectiveDone < end)'
);
code = code.replace(
  /if \(i === list\.length - 1 && doneCharsCount >= start\)/g,
  'if (i === list.length - 1 && effectiveDone >= start)'
);

// 3. แก้จุดที่อ่าน inputEl.value.length ใน setupMonkeytypeStage และ input listener ให้ใช้ getActualTypedProgressCount()
code = code.replace(
  /const doneSoFar = inputEl \? Array\.from\(inputEl\.value \|\| ''\)\.length : 0;\s*renderJavaVocabStudyCard\(window\.__tdrCurrentJavaVocabList, doneSoFar, false\);/g,
  'renderJavaVocabStudyCard(window.__tdrCurrentJavaVocabList, getActualTypedProgressCount(), false);'
);

code = code.replace(
  /renderJavaVocabStudyCard\(window\.__tdrCurrentJavaVocabList, Array\.from\(inputEl\.value \|\| ''\)\.length, false\);/g,
  'renderJavaVocabStudyCard(window.__tdrCurrentJavaVocabList, getActualTypedProgressCount(), false);'
);

code = code.replace(
  /renderJavaVocabStudyCard\(window\.__tdrCurrentJavaVocabList, Array\.from\(correctTextBuffer\)\.length, false\);/g,
  'renderJavaVocabStudyCard(window.__tdrCurrentJavaVocabList, getActualTypedProgressCount(), false);'
);

fs.writeFileSync(targetFile, code, 'utf8');
console.log('✅ แก้ไขระบบอัปเดตความหมายตามคำที่กำลังพิมพ์เรียบร้อยแล้ว!');
=======
const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'client', 'js', 'typing-box-enhancer.js');
if (!fs.existsSync(targetFile)) {
  console.error('❌ ไม่พบไฟล์ client/js/typing-box-enhancer.js');
  process.exit(1);
}

let code = fs.readFileSync(targetFile, 'utf8');

// 1. เพิ่มฟังก์ชันนับความคืบหน้าที่พิมพ์ผ่านจริง (จากตัวอักษรสีเขียว + buffer) แทน input.value ที่ถูกล้างทุกคำ
if (!code.includes('function getActualTypedProgressCount()')) {
  code = code.replace(
    'function renderJavaVocabStudyCard(items, doneCharsCount, forceRedraw) {',
    `function getActualTypedProgressCount() {
    const leafSpans = getPromptLeafSpans();
    const greenCount = getCompletedSpanCount(leafSpans);
    const bufCount = Array.from(correctTextBuffer || '').length;
    return Math.max(greenCount, bufCount);
  }

  function renderJavaVocabStudyCard(items, doneCharsCount, forceRedraw) {`
  );
}

// 2. ป้องกันไม่ให้ค่า 0 จาก input.value มาทับตำแหน่งคำปัจจุบันระหว่างพิมพ์
code = code.replace(
  '// Find which vocabulary item the cursor is currently on\n    let activeItemIdx = 0;',
  `// Find which vocabulary item the cursor is currently on
    const actualProgress = getActualTypedProgressCount();
    let effectiveDone = typeof doneCharsCount === 'number' ? doneCharsCount : actualProgress;
    if (!forceRedraw && effectiveDone === 0 && actualProgress > 0) {
      effectiveDone = actualProgress;
    }

    let activeItemIdx = 0;`
);

code = code.replace(
  /if \(doneCharsCount >= start && doneCharsCount < end\)/g,
  'if (effectiveDone >= start && effectiveDone < end)'
);
code = code.replace(
  /if \(i === list\.length - 1 && doneCharsCount >= start\)/g,
  'if (i === list.length - 1 && effectiveDone >= start)'
);

// 3. แก้จุดที่อ่าน inputEl.value.length ใน setupMonkeytypeStage และ input listener ให้ใช้ getActualTypedProgressCount()
code = code.replace(
  /const doneSoFar = inputEl \? Array\.from\(inputEl\.value \|\| ''\)\.length : 0;\s*renderJavaVocabStudyCard\(window\.__tdrCurrentJavaVocabList, doneSoFar, false\);/g,
  'renderJavaVocabStudyCard(window.__tdrCurrentJavaVocabList, getActualTypedProgressCount(), false);'
);

code = code.replace(
  /renderJavaVocabStudyCard\(window\.__tdrCurrentJavaVocabList, Array\.from\(inputEl\.value \|\| ''\)\.length, false\);/g,
  'renderJavaVocabStudyCard(window.__tdrCurrentJavaVocabList, getActualTypedProgressCount(), false);'
);

code = code.replace(
  /renderJavaVocabStudyCard\(window\.__tdrCurrentJavaVocabList, Array\.from\(correctTextBuffer\)\.length, false\);/g,
  'renderJavaVocabStudyCard(window.__tdrCurrentJavaVocabList, getActualTypedProgressCount(), false);'
);

fs.writeFileSync(targetFile, code, 'utf8');
console.log('✅ แก้ไขระบบอัปเดตความหมายตามคำที่กำลังพิมพ์เรียบร้อยแล้ว!');
>>>>>>> b85b334ce321e37ee079ae365947a44b174edd7b
