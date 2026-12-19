import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';

import { buildMarkdown, buildPagesZip, pageMarkdown } from '../src/shared/pdf-export.js';

const png = new Blob([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3])], { type: 'image/png' });
const jpg = new Blob([Uint8Array.from([255, 216, 255, 1, 2, 3])], { type: 'image/jpeg' });

const pages = [
  {
    index: 1, filename: 'page_0001.jpg', blob: jpg, counterText: 'Chapter One · 1',
    textLayer: 'Chapter One\n\n[Figure: Water cycle]', ocrText: 'Chapter One\n\n[Figure: Water cycle]',
    markdown: '# Chapter One\n\n![Water cycle](images/figure_0001.png)',
    figures: [{ name: 'figure_0001.png', alt: 'Water cycle', width: 200, height: 100, blob: png }]
  },
  {
    index: 2, filename: 'page_0002.jpg', blob: jpg, counterText: 'Chapter One · 2',
    textLayer: 'Word\tMeaning', ocrText: 'Word Meaning (edited)',
    markdown: '| Word | Meaning |\n| --- | --- |'
  }
];

test('pageMarkdown uses DOM Markdown until the user edits the page text', () => {
  assert.equal(pageMarkdown(pages[0]), pages[0].markdown);
  assert.equal(pageMarkdown(pages[1]), 'Word Meaning (edited)');
  assert.equal(pageMarkdown({ ocrText: ' plain OCR ' }), 'plain OCR');
});

test('buildMarkdown keeps headings, figure links and tables from section readers', () => {
  const md = buildMarkdown('Book', pages, { includePageDividers: false });
  assert.match(md, /^# Chapter One$/m);
  assert.match(md, /!\[Water cycle\]\(images\/figure_0001\.png\)/);
});

test('ZIP export adds images/ and a Markdown book for section-reader pages', async () => {
  const blob = await buildPagesZip('Test Book', pages, { includeText: true });
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const names = Object.keys(zip.files);
  const folder = names.find((n) => n.endsWith('/page_0001.jpg')).split('/')[0];
  assert.ok(names.includes(`${folder}/images/figure_0001.png`), names.join(', '));
  const md = await zip.file(`${folder}/${folder}.md`).async('string');
  assert.match(md, /!\[Water cycle\]\(images\/figure_0001\.png\)/);
  assert.ok(names.includes(`${folder}/${folder}.txt`));
});
