// Direct client-side EPUB text extraction using JSZip (zero OCR, exact text).
// Supports Structured (Markdown) and Raw (Plain Text) modes.

import JSZip from 'jszip';

function resolvePath(baseDir, relPath) {
  const cleanRel = decodeURIComponent(relPath.split('#')[0]);
  if (!baseDir) return cleanRel.replace(/^\/+/, '');
  const parts = (baseDir + '/' + cleanRel).split('/');
  const stack = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') stack.pop();
    else stack.push(part);
  }
  return stack.join('/');
}

function decodeXmlEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/gi, '&');
}

function stripTagsFully(input) {
  let prev;
  let cur = input;
  do {
    prev = cur;
    cur = cur.replace(/<[^>]+>/g, '');
  } while (cur !== prev);
  return cur;
}

function replaceUntilStable(input, pattern, replacement = '') {
  let prev;
  let cur = input;
  do {
    prev = cur;
    cur = cur.replace(pattern, replacement);
  } while (cur !== prev);
  return cur;
}

function parseAttributes(tagStr) {
  const attrs = {};
  const re = /([A-Za-z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(tagStr))) {
    attrs[m[1]] = decodeXmlEntities(m[2] ?? m[3] ?? '');
  }
  return attrs;
}

/**
 * Convert chapter HTML/XHTML to Markdown (structured) or plain text (raw).
 * Uses DOMParser in the browser, with a clean regex/tag fallback for Node tests.
 */
export function htmlToText(html, mode = 'structured') {
  if (!html) return '';

  // Browser DOMParser path (exact HTML/XHTML tree walk)
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const body = doc.body || doc.documentElement;
    if (!body) return '';

    for (const el of body.querySelectorAll('script, style, noscript, svg')) {
      el.remove();
    }

    if (mode === 'raw') {
      return (body.textContent || '')
        .replace(/\r\n?/g, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    const out = [];
    const walk = (node) => {
      if (node.nodeType === 3) {
        const text = node.nodeValue.replace(/\s+/g, ' ');
        if (text) out.push(text);
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName.toLowerCase();

      if (tag === 'br') {
        out.push('\n');
        return;
      }
      if (tag === 'hr') {
        out.push('\n\n---\n\n');
        return;
      }
      if (/^h[1-6]$/.test(tag)) {
        const level = Number(tag[1]);
        const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
        if (text) out.push(`\n\n${'#'.repeat(level)} ${text}\n\n`);
        return;
      }
      if (tag === 'pre') {
        const code = (node.textContent || '').replace(/\r\n?/g, '\n').trimEnd();
        if (code) out.push(`\n\n\`\`\`\n${code}\n\`\`\`\n\n`);
        return;
      }
      if (tag === 'blockquote') {
        const inner = (node.textContent || '').replace(/\s+/g, ' ').trim();
        if (inner) out.push(`\n\n> ${inner}\n\n`);
        return;
      }
      if (tag === 'li') {
        const inner = (node.textContent || '').replace(/\s+/g, ' ').trim();
        if (inner) out.push(`\n- ${inner}`);
        return;
      }

      const isBlock = ['p', 'div', 'section', 'article', 'header', 'footer', 'aside', 'ul', 'ol', 'table', 'tr', 'figure', 'figcaption'].includes(tag);
      if (isBlock) out.push('\n\n');
      for (const child of node.childNodes) walk(child);
      if (isBlock) out.push('\n\n');
    };

    walk(body);
    return out
      .join('')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n[ \t]+/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // Fallback for non-DOM environments (Node.js unit tests)
  let stripped = replaceUntilStable(html, /<script\b[\s\S]*?<\/script(?:\s+[^>]*)?\s*>/gi, '');
  stripped = replaceUntilStable(stripped, /<style\b[\s\S]*?<\/style(?:\s+[^>]*)?\s*>/gi, '');
  stripped = replaceUntilStable(stripped, /<head\b[\s\S]*?<\/head(?:\s+[^>]*)?\s*>/gi, '');

  if (mode === 'structured') {
    stripped = stripped
      .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, inner) => `\n\n${'#'.repeat(Number(lvl))} ${inner.replace(/[<>]/g, '').trim()}\n\n`)
      .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) => `\n\n> ${stripTagsFully(inner).replace(/\s+/g, ' ').trim()}\n\n`)
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${stripTagsFully(inner).replace(/\s+/g, ' ').trim()}`)
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|section|article|tr|ul|ol)>/gi, '\n\n');
  } else {
    stripped = stripped.replace(/<(?:br|\/p|\/div|\/h[1-6]|\/li|\/tr)[^>]*>/gi, '\n');
  }

  return decodeXmlEntities(stripTagsFully(stripped))
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Extract chapters and metadata directly from an EPUB ArrayBuffer / Uint8Array / Blob.
 */
export async function extractEpub(input, mode = 'structured') {
  const zip = await JSZip.loadAsync(input);

  // 1. Locate OPF rootfile via META-INF/container.xml
  const containerFile = zip.file('META-INF/container.xml');
  if (!containerFile) {
    throw new Error('Invalid EPUB: missing META-INF/container.xml');
  }
  const containerXml = await containerFile.async('string');
  const rootMatch = containerXml.match(/full-path\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
  if (!rootMatch) {
    throw new Error('Invalid EPUB: rootfile path not found in container.xml');
  }
  const opfPath = rootMatch[1] || rootMatch[2];
  const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/')) : '';

  const opfFile = zip.file(opfPath);
  if (!opfFile) {
    throw new Error(`Invalid EPUB: OPF file not found at ${opfPath}`);
  }
  const opfXml = await opfFile.async('string');

  // 2. Parse metadata
  const titleMatch = opfXml.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i);
  const authorMatch = opfXml.match(/<dc:creator[^>]*>([\s\S]*?)<\/dc:creator>/i);
  const langMatch = opfXml.match(/<dc:language[^>]*>([\s\S]*?)<\/dc:language>/i);

  const title = titleMatch ? decodeXmlEntities(titleMatch[1].replace(/<[^>]+>/g, '')).trim() : 'Untitled EPUB';
  const author = authorMatch ? decodeXmlEntities(authorMatch[1].replace(/<[^>]+>/g, '')).trim() : '';
  const language = langMatch ? decodeXmlEntities(langMatch[1].replace(/<[^>]+>/g, '')).trim() : '';

  // 3. Parse manifest items
  const manifest = new Map();
  const itemRe = /<item\b([^>]*)\/?>/gi;
  let m;
  while ((m = itemRe.exec(opfXml))) {
    const attrs = parseAttributes(m[1]);
    if (attrs.id && attrs.href) {
      manifest.set(attrs.id, {
        href: attrs.href,
        mediaType: attrs['media-type'] || ''
      });
    }
  }

  // 4. Parse spine order
  const spineIds = [];
  const itemrefRe = /<itemref\b([^>]*)\/?>/gi;
  while ((m = itemrefRe.exec(opfXml))) {
    const attrs = parseAttributes(m[1]);
    if (attrs.idref && attrs.linear !== 'no') {
      spineIds.push(attrs.idref);
    }
  }

  // Fallback if spine is empty: use all html/xhtml items in manifest
  const orderedIds = spineIds.length > 0
    ? spineIds
    : [...manifest.entries()]
        .filter(([, item]) => /html|xml/i.test(item.mediaType))
        .map(([id]) => id);

  const chapters = [];
  for (let i = 0; i < orderedIds.length; i++) {
    const item = manifest.get(orderedIds[i]);
    if (!item) continue;
    const fullPath = resolvePath(opfDir, item.href);
    const entry = zip.file(fullPath);
    if (!entry) continue;

    const html = await entry.async('string');
    const text = htmlToText(html, mode);
    if (!text) continue;

    const headingMatch = text.match(/^#{1,3}\s+(.+)$/m);
    chapters.push({
      index: chapters.length + 1,
      id: orderedIds[i],
      href: fullPath,
      title: headingMatch ? headingMatch[1].trim() : `Section ${chapters.length + 1}`,
      text
    });
  }

  const fullText = chapters.map((ch) => ch.text).join('\n\n---\n\n');

  return {
    title,
    author,
    language,
    chapters,
    fullText
  };
}
