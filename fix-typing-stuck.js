<<<<<<< HEAD
const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'client', 'js', 'typing-box-enhancer.js');
if (!fs.existsSync(targetFile)) {
  console.error('❌ ไม่พบไฟล์ client/js/typing-box-enhancer.js');
  process.exit(1);
}

let code = fs.readFileSync(targetFile, 'utf8');

// 1. แก้ highlightActiveTermSpans ไม่ให้ทับตัวอักษรที่พิมพ์ถูก (สีเขียว) ไปแล้ว
code = code.replace(
  /function highlightActiveTermSpans\(activeItem\)\s*\{[\s\S]*?\n  \}/,
  `function highlightActiveTermSpans(activeItem) {
    const leafSpans = getPromptLeafSpans();
    if (leafSpans.length === 0) return;

    const doneCount = getCompletedSpanCount(leafSpans);
    const termTextLen = activeItem ? Array.from(activeItem.term).length : 0;
    const startIdx = activeItem && typeof activeItem.startChar === 'number' ? activeItem.startChar : -1;
    const endWordIdx = startIdx >= 0 ? startIdx + termTextLen : -1;

    for (let i = 0; i < leafSpans.length; i++) {
      const inActiveTerm = i >= doneCount && i >= startIdx && i < endWordIdx;
      leafSpans[i].classList.toggle('tdr-current-word-span', inActiveTerm);
    }
  }`
);

// 2. แก้ getCurrentTargetSpan ให้ข้ามตัวอักษรที่พิมพ์ผ่านไปแล้ว (doneCount) เสมอ
code = code.replace(
  /function getCurrentTargetSpan\(\)\s*\{[\s\S]*?\n  \}/,
  `function getCurrentTargetSpan() {
    const leafSpans = getPromptLeafSpans();
    if (leafSpans.length === 0) return null;

    const doneCount = getCompletedSpanCount(leafSpans);
    const validBufLen = Array.from(correctTextBuffer).length;
    const effectiveIdx = Math.max(doneCount, validBufLen);

    for (let i = effectiveIdx; i < leafSpans.length; i++) {
      const rawCls = (leafSpans[i].className || '')
        .replace(/tdr-active-char(?:-error)?/g, '')
        .toLowerCase();
      if (rawCls.includes('current') || rawCls.includes('cursor')) {
        return leafSpans[i];
      }
    }

    return effectiveIdx < leafSpans.length ? leafSpans[effectiveIdx] : null;
  }`
);

// 3. แก้ trimNativeInputToValidOnly ไม่ให้ลบตัวอักษรที่เพิ่งพิมพ์ถูกก่อนที่ DOM จะเปลี่ยนสีเขียว
code = code.replace(
  /function trimNativeInputToValidOnly\(\)\s*\{[\s\S]*?\n  \}/,
  `function trimNativeInputToValidOnly() {
    if (isSyncingNativeInput) return;
    const inputEl = document.querySelector('input[type="text"], textarea');
    if (!inputEl) return;

    const leafSpans = getPromptLeafSpans();
    const doneCount = getCompletedSpanCount(leafSpans);
    const validBufLen = Array.from(correctTextBuffer).length;
    const keepLen = Math.max(doneCount, validBufLen);
    const valChars = Array.from(inputEl.value || '');

    if (valChars.length > keepLen) {
      isSyncingNativeInput = true;
      inputEl.value = valChars.slice(0, keepLen).join('');
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      isSyncingNativeInput = false;
    }
  }`
);

fs.writeFileSync(targetFile, code, 'utf8');
console.log('✅ แก้ไขบั๊กพิมพ์ค้างที่ตัวแรกใน client/js/typing-box-enhancer.js เรียบร้อยแล้ว!');
=======
const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'client', 'js', 'typing-box-enhancer.js');
if (!fs.existsSync(targetFile)) {
  console.error('❌ ไม่พบไฟล์ client/js/typing-box-enhancer.js');
  process.exit(1);
}

let code = fs.readFileSync(targetFile, 'utf8');

// 1. แก้ highlightActiveTermSpans ไม่ให้ทับตัวอักษรที่พิมพ์ถูก (สีเขียว) ไปแล้ว
code = code.replace(
  /function highlightActiveTermSpans\(activeItem\)\s*\{[\s\S]*?\n  \}/,
  `function highlightActiveTermSpans(activeItem) {
    const leafSpans = getPromptLeafSpans();
    if (leafSpans.length === 0) return;

    const doneCount = getCompletedSpanCount(leafSpans);
    const termTextLen = activeItem ? Array.from(activeItem.term).length : 0;
    const startIdx = activeItem && typeof activeItem.startChar === 'number' ? activeItem.startChar : -1;
    const endWordIdx = startIdx >= 0 ? startIdx + termTextLen : -1;

    for (let i = 0; i < leafSpans.length; i++) {
      const inActiveTerm = i >= doneCount && i >= startIdx && i < endWordIdx;
      leafSpans[i].classList.toggle('tdr-current-word-span', inActiveTerm);
    }
  }`
);

// 2. แก้ getCurrentTargetSpan ให้ข้ามตัวอักษรที่พิมพ์ผ่านไปแล้ว (doneCount) เสมอ
code = code.replace(
  /function getCurrentTargetSpan\(\)\s*\{[\s\S]*?\n  \}/,
  `function getCurrentTargetSpan() {
    const leafSpans = getPromptLeafSpans();
    if (leafSpans.length === 0) return null;

    const doneCount = getCompletedSpanCount(leafSpans);
    const validBufLen = Array.from(correctTextBuffer).length;
    const effectiveIdx = Math.max(doneCount, validBufLen);

    for (let i = effectiveIdx; i < leafSpans.length; i++) {
      const rawCls = (leafSpans[i].className || '')
        .replace(/tdr-active-char(?:-error)?/g, '')
        .toLowerCase();
      if (rawCls.includes('current') || rawCls.includes('cursor')) {
        return leafSpans[i];
      }
    }

    return effectiveIdx < leafSpans.length ? leafSpans[effectiveIdx] : null;
  }`
);

// 3. แก้ trimNativeInputToValidOnly ไม่ให้ลบตัวอักษรที่เพิ่งพิมพ์ถูกก่อนที่ DOM จะเปลี่ยนสีเขียว
code = code.replace(
  /function trimNativeInputToValidOnly\(\)\s*\{[\s\S]*?\n  \}/,
  `function trimNativeInputToValidOnly() {
    if (isSyncingNativeInput) return;
    const inputEl = document.querySelector('input[type="text"], textarea');
    if (!inputEl) return;

    const leafSpans = getPromptLeafSpans();
    const doneCount = getCompletedSpanCount(leafSpans);
    const validBufLen = Array.from(correctTextBuffer).length;
    const keepLen = Math.max(doneCount, validBufLen);
    const valChars = Array.from(inputEl.value || '');

    if (valChars.length > keepLen) {
      isSyncingNativeInput = true;
      inputEl.value = valChars.slice(0, keepLen).join('');
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      isSyncingNativeInput = false;
    }
  }`
);

fs.writeFileSync(targetFile, code, 'utf8');
console.log('✅ แก้ไขบั๊กพิมพ์ค้างที่ตัวแรกใน client/js/typing-box-enhancer.js เรียบร้อยแล้ว!');
>>>>>>> b85b334ce321e37ee079ae365947a44b174edd7b
