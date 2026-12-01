// OCR post-processing & Page Damage Detector (local quality heuristic).
// Identifies pages that benefit from manual review or optional BYOK AI Vision second-pass.

const STRAY_CHEVRON_LINE = /^\s*[<>‹›«»|]{1,2}\s*$/;
const KINDLE_FOOTER_LINE = /^\s*(?:Page\s+\d+\s+of\s+\d+|Location\s+[\d,]+\s+of\s+[\d,]+|\d+\s*(?:min|mins|hr|hrs)\s+left\s+in\s+(?:chapter|book)|\d{1,3}%)\s*$/i;
const GARBLED_CHARS_RE = /[|~^@#$%*\\[\]{}<>=_]/g;
const MIXED_LATIN_CYRILLIC_WORD = /(?<![A-Za-zА-Яа-яЁё])(?:[A-Za-z]+[А-Яа-яЁё]+[A-Za-zА-Яа-яЁё]*|[А-Яа-яЁё]+[A-Za-z]+[A-Za-zА-Яа-яЁё]*)(?![A-Za-zА-Яа-яЁё])/g;

/**
 * Clean raw OCR output for book prose.
 * @param {string} raw
 * @param {object} [opts]
 * @param {boolean} [opts.dehyphenate=true] Join line-broken hyphenated words
 * @param {boolean} [opts.stripChrome=true] Strip Kindle chevrons and footer progress lines
 * @param {boolean} [opts.unwrapLines=false] Join hard-wrapped lines within paragraphs
 */
export function cleanOcrText(raw, opts = {}) {
  const {
    dehyphenate = true,
    stripChrome = true,
    unwrapLines = false
  } = opts;

  if (!raw || typeof raw !== 'string') return '';

  let lines = raw.replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/[ \t]+$/g, ''));

  if (stripChrome) {
    lines = lines.filter((line) => !STRAY_CHEVRON_LINE.test(line) && !KINDLE_FOOTER_LINE.test(line));
  }

  let text = lines.join('\n');

  if (dehyphenate) {
    // Join words broken across lines with a trailing hyphen when the next line starts lowercase.
    text = text.replace(/([A-Za-zА-Яа-яЁёĀ-ž]{2,})-\n([a-zа-яёā-ž]{2,})/g, '$1$2');
  }

  if (unwrapLines) {
    // Merge single line breaks inside paragraphs while preserving double breaks and list/heading lines.
    const paragraphs = text.split(/\n{2,}/);
    text = paragraphs.map((para) => {
      const pLines = para.split('\n').map((l) => l.trim()).filter(Boolean);
      if (pLines.length <= 1) return pLines.join('');
      const out = [pLines[0]];
      for (let i = 1; i < pLines.length; i++) {
        const prev = out[out.length - 1];
        const curr = pLines[i];
        const isListOrHeading = /^([-*•–—]|\d+[.)]|#{1,6}\s)/.test(curr);
        const prevLooksShortHeading = prev.length < 48 && !/[.,;:!?'"»)]$/.test(prev);
        if (isListOrHeading || prevLooksShortHeading) {
          out.push('\n' + curr);
        } else {
          out[out.length - 1] = prev + ' ' + curr;
        }
      }
      return out.join('');
    }).join('\n\n');
  }

  // Collapse 3+ blank lines and fix common OCR glitches like '11 for 'll
  text = text
    .replace(/\n{3,}/g, '\n\n')
    .replace(/([A-Za-z])'11\b/g, "$1'll")
    .trim();

  return text;
}

/**
 * Evaluate whether an OCR'd page looks damaged and should be flagged for review
 * or optional BYOK Vision second-pass.
 * @param {string} text
 * @param {number|null} confidence Tesseract mean confidence (0-100)
 * @param {object} [opts]
 * @param {number} [opts.minConfidence=78]
 */
export function analyzePageDamage(text, confidence = null, opts = {}) {
  const minConfidence = opts.minConfidence ?? 78;
  const reasons = [];
  const trimmed = (text || '').trim();

  if (trimmed.length === 0) {
    reasons.push('empty_text');
  } else if (trimmed.length < 35) {
    reasons.push('very_short');
  }

  if (typeof confidence === 'number' && Number.isFinite(confidence) && confidence < minConfidence) {
    reasons.push(`low_confidence:${Math.round(confidence)}%`);
  }

  if (trimmed.length >= 20) {
    const nonSpace = trimmed.replace(/\s+/g, '');
    const garbledMatches = nonSpace.match(GARBLED_CHARS_RE) || [];
    const garbledRatio = garbledMatches.length / Math.max(1, nonSpace.length);
    if (garbledRatio > 0.07) {
      reasons.push(`garbled:${Math.round(garbledRatio * 100)}%`);
    }

    const mixedWords = trimmed.match(MIXED_LATIN_CYRILLIC_WORD) || [];
    if (mixedWords.length >= 2) {
      reasons.push(`mixed_script:${mixedWords.length}`);
    }
  }

  // Compute a simple 0..100 health score
  let score = typeof confidence === 'number' ? confidence : 90;
  if (reasons.includes('empty_text')) score = 0;
  else if (reasons.includes('very_short')) score = Math.min(score, 55);
  if (reasons.some((r) => r.startsWith('garbled:'))) score = Math.min(score, 50);
  if (reasons.some((r) => r.startsWith('mixed_script:'))) score = Math.min(score, 65);

  return {
    flagged: reasons.length > 0,
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons
  };
}
