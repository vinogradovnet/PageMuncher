import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';

import { parseCounter, getBookId } from '../src/content/dom.js';
import { regionsFor, isWide, hasCenterGutter, fingerprintDataUrl } from '../src/content/capture.js';
import { cleanOcrText, analyzePageDamage } from '../src/shared/text-clean.js';
import { extractEpub } from '../src/shared/epub.js';
import { buildPlainText, buildMarkdown, buildSearchablePdf } from '../src/shared/pdf-export.js';

test('parseCounter parses Kindle Page and Location formats', () => {
  assert.deepEqual(parseCounter('Page 12 of 340'), {
    kind: 'page', value: 12, total: 340, raw: 'Page 12 of 340'
  });
  assert.deepEqual(parseCounter('Location 4,879 of 12,400 · 39%'), {
    kind: 'location', value: 4879, total: 12400, raw: 'Location 4,879 of 12,400'
  });
  assert.equal(parseCounter('Chapter 1'), null);
});

test('getBookId extracts ASIN from Kindle URLs', () => {
  assert.equal(getBookId('https://read.amazon.com/?asin=B07HNMJV57&ref_=kwl'), 'B07HNMJV57');
  assert.equal(getBookId('https://read.amazon.de/asin/b09xyz1234'), 'B09XYZ1234');
});

test('regionsFor and hasCenterGutter split 2-column spreads accurately', () => {
  assert.equal(isWide(2400, 1400), true);
  assert.equal(isWide(900, 1400), false);
  const split = regionsFor(2400, 1400, true);
  assert.equal(split.length, 2);
  assert.deepEqual(split[0], { sx: 0, sy: 0, sw: 1200, sh: 1400 });
  assert.deepEqual(split[1], { sx: 1200, sy: 0, sw: 1200, sh: 1400 });

  // Synthetic 16x16 white page with black text on left & right halves, white center gutter
  const side = 16;
  const px = new Uint8ClampedArray(side * side * 4).fill(255);
  // Put dark pixels at col 3 (left page) and col 12 (right page)
  for (let y = 2; y < 14; y++) {
    const leftIdx = (y * side + 3) * 4;
    const rightIdx = (y * side + 12) * 4;
    px[leftIdx] = px[leftIdx + 1] = px[leftIdx + 2] = 10;
    px[rightIdx] = px[rightIdx + 1] = px[rightIdx + 2] = 10;
  }
  assert.equal(hasCenterGutter(px, side), true);

  // Draw content right through the center gutter -> should NOT split
  const centerIdx = (8 * side + 8) * 4;
  px[centerIdx] = px[centerIdx + 1] = px[centerIdx + 2] = 10;
  assert.equal(hasCenterGutter(px, side), false);
});

test('cleanOcrText dehyphenates, strips Kindle chrome, and fixes common glitches', () => {
  const raw = [
    '>',
    'This is an extraor-',
    'dinary test. It\'11 work well.',
    'Page 42 of 300',
    '12 mins left in chapter',
    '‹'
  ].join('\n');

  const cleaned = cleanOcrText(raw, { dehyphenate: true, stripChrome: true, unwrapLines: true });
  assert.equal(cleaned, "This is an extraordinary test. It'll work well.");
});

test('analyzePageDamage flags low confidence, empty text, garble, and mixed scripts', () => {
  const ok = analyzePageDamage('This is a perfectly clean paragraph of English prose with plenty of readable words.', 95);
  assert.equal(ok.flagged, false);

  const empty = analyzePageDamage('   ', 0);
  assert.equal(empty.flagged, true);
  assert.ok(empty.reasons.includes('empty_text'));

  const lowConf = analyzePageDamage('Some fairly long text that nevertheless had low OCR confidence across the page.', 62);
  assert.equal(lowConf.flagged, true);
  assert.ok(lowConf.reasons.some((r) => r.startsWith('low_confidence:')));

  const mixed = analyzePageDamage('This page has Неllo and Wоrld Cyrillic homoglyphs mixed into English text here.', 88);
  assert.equal(mixed.flagged, true);
  assert.ok(mixed.reasons.some((r) => r.startsWith('mixed_script:')));
});

test('extractEpub extracts metadata and chapters in structured and raw modes', async () => {
  const zip = new JSZip();
  zip.file('META-INF/container.xml', `<?xml version="1.0"?>
    <container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
      <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
    </container>`);
  zip.file('OEBPS/content.opf', `<?xml version="1.0"?>
    <package xmlns="http://www.idpf.org/2007/opf" version="3.0">
      <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
        <dc:title>Test Handbook</dc:title>
        <dc:creator>Ada Tester</dc:creator>
        <dc:language>en</dc:language>
      </metadata>
      <manifest>
        <item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/>
        <item id="ch2" href="ch2.xhtml" media-type="application/xhtml+xml"/>
      </manifest>
      <spine><itemref idref="ch1"/><itemref idref="ch2"/></spine>
    </package>`);
  zip.file('OEBPS/ch1.xhtml', '<html><body><h1>Chapter One</h1><p>Hello &amp; welcome.</p><blockquote>A wise quote.</blockquote></body></html>');
  zip.file('OEBPS/ch2.xhtml', '<html><body><h2>Chapter Two</h2><ul><li>First item</li><li>Second item</li></ul></body></html>');

  const epubBuf = await zip.generateAsync({ type: 'uint8array' });
  const structured = await extractEpub(epubBuf, 'structured');

  assert.equal(structured.title, 'Test Handbook');
  assert.equal(structured.author, 'Ada Tester');
  assert.equal(structured.chapters.length, 2);
  assert.match(structured.chapters[0].text, /# Chapter One/);
  assert.match(structured.chapters[0].text, /Hello & welcome\./);
  assert.match(structured.chapters[0].text, /> A wise quote\./);
  assert.match(structured.chapters[1].text, /- First item/);

  const raw = await extractEpub(epubBuf, 'raw');
  assert.ok(!raw.chapters[0].text.includes('# Chapter One'));
  assert.ok(raw.chapters[0].text.includes('Chapter One'));
});

test('extractEpub strips nested tags from headings and OPF metadata', async () => {
  const zip = new JSZip();
  zip.file('META-INF/container.xml', `<?xml version="1.0"?>
    <container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
      <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
    </container>`);
  zip.file('OEBPS/content.opf', `<?xml version="1.0"?>
    <package xmlns="http://www.idpf.org/2007/opf" version="3.0">
      <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
        <dc:title><span class="t">Nested <i>Title</i></span> &amp;amp; More</dc:title>
        <dc:creator><b>Ada</b> Tester</dc:creator>
        <dc:language><span>lv</span></dc:language>
      </metadata>
      <manifest><item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/></manifest>
      <spine><itemref idref="ch1"/></spine>
    </package>`);
  zip.file('OEBPS/ch1.xhtml', '<html><body><h1><span class="c">Chapter <em>One</em></span></h1><p>Body &lt;b&gt; text.</p><h3><a href="#x">Sub</a>\n  section</h3></body></html>');

  const epubBuf = await zip.generateAsync({ type: 'uint8array' });
  const result = await extractEpub(epubBuf, 'structured');

  assert.equal(result.title, 'Nested Title &amp; More');
  assert.equal(result.author, 'Ada Tester');
  assert.equal(result.language, 'lv');
  const text = result.chapters[0].text;
  assert.match(text, /^# Chapter One$/m);
  assert.match(text, /^### Sub section$/m);
  assert.ok(!/span|class=|<\/?em|href/.test(text), `tag remnants in: ${text}`);
  assert.ok(text.includes('Body <b> text.'), 'escaped markup is decoded as text, not stripped');
});

test('buildSearchablePdf creates valid PDF with invisible Latin+Cyrillic+Latvian OCR layer', async () => {
  const iconPng = fs.readFileSync(path.join(process.cwd(), 'icons/icon128.png'));
  const fontBytes = fs.readFileSync(path.join(process.cwd(), 'assets/fonts/LiberationSans-Regular.ttf'));

  const pdfBytes = await buildSearchablePdf([
    {
      bytes: iconPng,
      mime: 'image/png',
      width: 128,
      height: 128,
      ocrText: 'Hello Привет Sveiki Rīga',
      ocrWords: [
        { text: 'Hello', bbox: { x0: 10, y0: 10, x1: 50, y1: 25 } },
        { text: 'Привет', bbox: { x0: 10, y0: 35, x1: 60, y1: 50 } },
        { text: 'Rīga', bbox: { x0: 10, y0: 60, x1: 50, y1: 75 } }
      ]
    }
  ], {
    pageSize: 'a4',
    fontBytes,
    title: 'Multilingual Searchable Test'
  });

  assert.ok(pdfBytes.length > 1000);
  const loaded = await PDFDocument.load(pdfBytes);
  assert.equal(loaded.getPageCount(), 1);
  assert.equal(loaded.getTitle(), 'Multilingual Searchable Test');

  const md = buildMarkdown('Book', [{ counterText: 'Page 1 of 1', ocrText: 'Hello Привет' }]);
  assert.match(md, /# Book/);
  assert.match(md, /Hello Привет/);

  const txt = buildPlainText([{ ocrText: 'Line A' }, { ocrText: 'Line B' }]);
  assert.equal(txt, 'Line A\n\nLine B');
  assert.ok(fingerprintDataUrl('data:image/png;base64,abc', 100, 100).startsWith('100x100-'));
});
