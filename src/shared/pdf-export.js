// Export engine: Plain Text (.txt), Markdown (.md), Searchable PDF (.pdf with invisible Unicode OCR layer), and ZIP archive.

import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import JSZip from 'jszip';

const PAPER_SIZES = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 }
};

function sanitizeFilename(name) {
  return (name || 'pagemuncher-book')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120) || 'pagemuncher-book';
}

export function buildPlainText(pages, opts = {}) {
  const { includePageHeaders = false } = opts;
  return pages
    .map((p, idx) => {
      const text = (p.ocrText || '').trim();
      if (!includePageHeaders) return text;
      const label = p.counterText || `Page ${idx + 1}`;
      return `=== ${label} ===\n\n${text}`;
    })
    .filter(Boolean)
    .join('\n\n');
}

/**
 * Markdown of one page. Section-reader pages carry Markdown built from the
 * reader's DOM (headings, lists, tables, figure links); it is used while the
 * page text is unedited, otherwise the edited plain text wins.
 */
export function pageMarkdown(p) {
  const text = (p.ocrText || '').trim();
  if (p.markdown && (p.ocrText ?? null) === (p.textLayer ?? null)) return p.markdown.trim();
  return text;
}

export function buildMarkdown(bookTitle, pages, opts = {}) {
  const { includePageDividers = true } = opts;
  const parts = [`# ${bookTitle || 'Extracted Book'}\n`];
  pages.forEach((p, idx) => {
    const text = pageMarkdown(p);
    if (!text) return;
    if (includePageDividers) {
      const label = p.counterText || `Page ${idx + 1}`;
      parts.push(`<!-- ${label} -->\n\n${text}`);
    } else {
      parts.push(text);
    }
  });
  return parts.join('\n\n');
}

/**
 * Filter out characters that the embedded font cannot encode so PDF export never crashes
 * on stray emoji or CJK symbols when using a Latin+Cyrillic font.
 */
function filterEncodableText(font, text) {
  if (!text) return '';
  try {
    font.encodeText(text);
    return text;
  } catch {
    let safe = '';
    for (const ch of text) {
      try {
        font.encodeText(ch);
        safe += ch;
      } catch {
        safe += ' ';
      }
    }
    return safe;
  }
}

/**
 * Create a Searchable PDF with original page images + invisible Unicode OCR text layer.
 * @param {Array<{blob?: Blob, bytes?: Uint8Array, mime?: string, width?: number, height?: number, ocrWords?: Array, ocrText?: string}>} pages
 * @param {object} opts
 * @param {'match'|'a4'|'letter'} [opts.pageSize='match']
 * @param {Uint8Array|ArrayBuffer|null} [opts.fontBytes=null] Unicode TTF font bytes (LiberationSans-Regular.ttf)
 * @param {string} [opts.title='PageMuncher Book']
 * @param {(done: number, total: number) => void} [opts.onProgress]
 */
export async function buildSearchablePdf(pages, opts = {}) {
  const {
    pageSize = 'match',
    fontBytes = null,
    title = 'PageMuncher Book',
    onProgress = null
  } = opts;

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(title);
  pdfDoc.setProducer('PageMuncher (Local-First Free OCR)');
  pdfDoc.setCreator('PageMuncher');

  let font = null;
  if (fontBytes) {
    pdfDoc.registerFontkit(fontkit);
    font = await pdfDoc.embedFont(fontBytes, { subset: true });
  }

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const bytes = p.bytes || (p.blob ? new Uint8Array(await p.blob.arrayBuffer()) : null);
    if (!bytes || bytes.length === 0) continue;

    const isPng = (p.mime || '').includes('png') || (bytes[0] === 0x89 && bytes[1] === 0x50);
    const image = isPng ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);

    const imgW = image.width;
    const imgH = image.height;

    let sheetW;
    let sheetH;
    let drawW;
    let drawH;
    let offsetX;
    let offsetY;

    if (pageSize === 'a4' || pageSize === 'letter') {
      const paper = PAPER_SIZES[pageSize];
      // Orient sheet to match page aspect ratio
      const landscape = imgW > imgH;
      sheetW = landscape ? paper.height : paper.width;
      sheetH = landscape ? paper.width : paper.height;
      const margin = 18;
      const scale = Math.min((sheetW - margin * 2) / imgW, (sheetH - margin * 2) / imgH);
      drawW = imgW * scale;
      drawH = imgH * scale;
      offsetX = (sheetW - drawW) / 2;
      offsetY = (sheetH - drawH) / 2;
    } else {
      // Match capture size at 72 DPI equivalent scaled to comfortable ~600pt width
      const scale = imgW > 650 ? 612 / imgW : 1;
      sheetW = imgW * scale;
      sheetH = imgH * scale;
      drawW = sheetW;
      drawH = sheetH;
      offsetX = 0;
      offsetY = 0;
    }

    const page = pdfDoc.addPage([sheetW, sheetH]);
    page.drawImage(image, {
      x: offsetX,
      y: offsetY,
      width: drawW,
      height: drawH
    });

    // Invisible selectable text layer aligned with OCR bounding boxes
    if (font && Array.isArray(p.ocrWords) && p.ocrWords.length > 0) {
      const sx = drawW / Math.max(1, p.width || imgW);
      const sy = drawH / Math.max(1, p.height || imgH);

      for (const word of p.ocrWords) {
        const rawWord = (word.text || '').trim();
        if (!rawWord || !word.bbox) continue;
        const safeText = filterEncodableText(font, rawWord).trim();
        if (!safeText) continue;

        const { x0, y0, x1, y1 } = word.bbox;
        const boxH = Math.max(4, (y1 - y0) * sy);
        const fontSize = Math.max(4, Math.min(72, boxH * 0.85));
        const pdfX = offsetX + x0 * sx;
        const pdfY = offsetY + (drawH - y1 * sy);

        try {
          page.drawText(safeText, {
            x: pdfX,
            y: Math.max(0, pdfY),
            size: fontSize,
            font,
            color: rgb(0, 0, 0),
            opacity: 0.001
          });
        } catch {
          // Skip unrenderable glyph safely
        }
      }
    } else if (font && p.ocrText && p.ocrText.trim()) {
      // Fallback for text-only pages (e.g. Vision AI re-read without word boxes)
      const safeText = filterEncodableText(font, p.ocrText.trim());
      const lines = safeText.split('\n').slice(0, 80);
      const lineStep = Math.max(8, drawH / Math.max(20, lines.length + 2));
      lines.forEach((line, lineIdx) => {
        if (!line.trim()) return;
        try {
          page.drawText(line.slice(0, 140), {
            x: offsetX + 12,
            y: Math.max(6, offsetY + drawH - (lineIdx + 1.5) * lineStep),
            size: Math.min(11, lineStep * 0.75),
            font,
            color: rgb(0, 0, 0),
            opacity: 0.001
          });
        } catch {
          // Ignore
        }
      });
    }

    if (onProgress) onProgress(i + 1, pages.length);
  }

  return pdfDoc.save();
}

/**
 * Create a ZIP archive containing all captured page images + optional text files.
 */
export async function buildPagesZip(bookTitle, pages, opts = {}) {
  const { includeText = true } = opts;
  const zip = new JSZip();
  const folderName = sanitizeFilename(bookTitle);

  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const num = String(i + 1).padStart(4, '0');
    const ext = (p.mime || '').includes('png') ? 'png' : 'jpg';
    if (p.blob) {
      zip.file(`${folderName}/page_${num}.${ext}`, p.blob);
    } else if (p.bytes) {
      zip.file(`${folderName}/page_${num}.${ext}`, p.bytes);
    }
    if (includeText && p.ocrText) {
      zip.file(`${folderName}/page_${num}.txt`, p.ocrText);
    }
  }

  if (includeText) {
    const combined = buildPlainText(pages, { includePageHeaders: false });
    if (combined) {
      zip.file(`${folderName}/${folderName}.txt`, combined);
    }
  }

  // Section readers: figures and a Markdown book that links to them.
  const figures = pages.flatMap((p) => (Array.isArray(p.figures) ? p.figures : []));
  for (const fig of figures) {
    if (fig.blob && fig.name) zip.file(`${folderName}/images/${fig.name}`, fig.blob);
  }
  if (includeText && pages.some((p) => p.markdown)) {
    zip.file(`${folderName}/${folderName}.md`, buildMarkdown(bookTitle, pages, { includePageDividers: false }));
  }

  return zip.generateAsync({ type: 'blob' });
}

export { sanitizeFilename };
