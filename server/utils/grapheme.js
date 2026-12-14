/**
 * Unicode Grapheme Cluster Segmentation Utility
 * Properly handles Thai combining vowels, tone marks, and diacritics
 * so visible character clusters match user perception.
 */

let segmenter = null;
if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
  segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
}

function segmentGraphemes(text) {
  if (!text || typeof text !== 'string') return [];
  const normalized = text.normalize('NFC');
  if (segmenter) {
    return Array.from(segmenter.segment(normalized), (s) => s.segment);
  }
  // Fallback regex for environments without Intl.Segmenter
  const clusters = [];
  const combiningRegex = /\p{M}/u;
  for (const ch of normalized) {
    if (clusters.length > 0 && combiningRegex.test(ch)) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

function countGraphemes(text) {
  return segmentGraphemes(text).length;
}

module.exports = {
  segmentGraphemes,
  countGraphemes
};
