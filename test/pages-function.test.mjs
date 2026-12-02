import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { onRequest } from '../functions/[[path]].js';

const REPO = new URL('../', import.meta.url);

function context(pathname, { method = 'GET', body } = {}) {
  const request = new Request(`https://pagemuncher.org${pathname}`, { method, body });
  const calls = [];
  return {
    calls,
    request,
    env: { ASSETS: { fetch: async (assetRequest) => {
      calls.push(assetRequest);
      return new Response('asset');
    } } },
    next: async () => {
      calls.push('next');
      return new Response('next');
    }
  };
}

test('Pages Function is in the repository-level functions directory', () => {
  assert.equal(fs.existsSync(new URL('functions/[[path]].js', REPO)), true);
  assert.equal(fs.existsSync(new URL('site/functions/[[path]].js', REPO)), false);
});

test('locale prefixes are stripped and fetched through the ASSETS binding', async () => {
  for (const [pathname, expected] of [
    ['/ru', '/'],
    ['/ru/', '/'],
    ['/ru/extract/', '/extract/'],
    ['/de/privacy/?from=nav', '/privacy/?from=nav'],
    ['/ja/terms/', '/terms/']
  ]) {
    const ctx = context(pathname);
    const response = await onRequest(ctx);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'asset');
    assert.equal(ctx.calls.length, 1);
    assert.equal(ctx.calls[0].url, `https://pagemuncher.org${expected}`);
  }
});

test('locale rewriting preserves method and body', async () => {
  const ctx = context('/ru/extract/', { method: 'POST', body: 'probe=1' });
  await onRequest(ctx);
  assert.equal(ctx.calls[0].method, 'POST');
  assert.equal(await ctx.calls[0].text(), 'probe=1');
});

test('non-locale requests fall through to the static asset handler', async () => {
  for (const pathname of ['/', '/extract/', '/site.css', '/functions/%5B%5Bpath%5D%5D.js']) {
    const ctx = context(pathname);
    const response = await onRequest(ctx);
    assert.equal(await response.text(), 'next');
    assert.deepEqual(ctx.calls, ['next']);
  }
});
