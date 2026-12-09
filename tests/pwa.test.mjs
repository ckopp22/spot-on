import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { precacheList, renderBlock } from '../tools/make-precache.mjs';

import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(join(root, f), 'utf8');
const walk = (d) => readdirSync(join(root, d)).flatMap((f) => (statSync(join(root, d, f)).isDirectory() ? walk(`${d}/${f}`) : [`${d}/${f}`]));

test('manifest: PWA requirements from the MDD', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.name, 'Spot That'); assert.equal(m.short_name, 'Spot That');
  assert.equal(m.display, 'standalone'); assert.equal(m.orientation, 'portrait');
  assert.equal(m.start_url, './'); assert.equal(m.scope, './');
  assert.equal(m.background_color, '#F7B52A'); assert.equal(m.theme_color, '#F7B52A');
  const has = (size, purpose) => m.icons.some((i) => i.sizes === size && i.purpose === purpose);
  assert.ok(has('192x192', 'any')); assert.ok(has('512x512', 'any')); assert.ok(has('512x512', 'maskable'));
  for (const i of m.icons) {
    const png = readFileSync(join(root, i.src));
    assert.equal(png.toString('latin1', 1, 4), 'PNG');
    const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
    assert.equal(`${w}x${h}`, i.sizes, i.src);                     // icon is really the size it claims
  }
});

test('pages link the manifest, apple-touch-icon and standalone meta', () => {
  for (const f of ['index.html', 'game.html']) {
    const h = read(f);
    assert.match(h, /rel="manifest" href="\.\/manifest\.webmanifest"/, f);
    assert.match(h, /rel="apple-touch-icon" href="\.\/assets\/icons\/apple-touch-icon\.png"/, f);
    assert.match(h, /apple-mobile-web-app-capable/, f);
    assert.match(h, /apple-mobile-web-app-status-bar-style/, f);
    assert.match(h, /viewport-fit=cover/, f);
  }
});

test('service worker: versioned cache, old caches deleted, list in sync with the files on disk', () => {
  const sw = read('sw.js');
  assert.match(sw, /const VERSION = \d+;/);
  assert.match(sw, /spot-on-v\$\{VERSION\}/);
  assert.match(sw, /caches\.delete/);
  assert.ok(sw.includes(renderBlock(precacheList())), 'run: node tools/make-precache.mjs');
  const list = precacheList();
  for (const f of list) if (f !== './') assert.ok(existsSync(join(root, f)), `${f} missing`);
  // the whole app shell is precached: every module, stylesheet, data file and the font
  for (const f of [...walk('js'), ...walk('css'), ...walk('data'), 'index.html', 'game.html', 'manifest.webmanifest', 'assets/fonts/LilitaOne-Regular.ttf']) {
    assert.ok(list.includes(`./${f}`), `${f} not precached`);
  }
  assert.ok(read('js/pwa.js').includes("register('./sw.js')"), 'registered with a relative path');
});

test('only relative paths (the site is served from a subfolder on GitHub Pages)', () => {
  const files = [...walk('js'), ...walk('css'), 'index.html', 'game.html', 'test.html', 'manifest.webmanifest', 'sw.js'];
  const bad = [];
  for (const f of files) {
    const s = read(f);
    const hits = [...s.matchAll(/(?:src|href|start_url|scope)=?\s*["':]\s*"?\/(?!\/)[\w.-]+|url\(\s*['"]?\/(?!\/)|from\s+'\/|fetch\(\s*['"`]\/(?!\/)|import\(\s*['"]\//g)];
    if (hits.length) bad.push(`${f}: ${hits[0][0]}`);
  }
  assert.deepEqual(bad, []);
});
