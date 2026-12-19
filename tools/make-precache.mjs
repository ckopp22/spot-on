// Refreshes the PRECACHE list in sw.js from the files on disk. Run on every release:
//   node tools/make-precache.mjs           refresh the list
//   node tools/make-precache.mjs --bump    also bump the cache version (spot-on-vN)
//   node tools/make-precache.mjs --check   exit 1 if sw.js is out of date
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const SHELL_DIRS = ['css', 'js', 'data', 'assets/icons', 'assets/items/original', 'assets/items/silly', 'assets/items/hospital', 'assets/items/travel', 'assets/items/food', 'assets/items/disney', 'assets/items/animals', 'assets/items/space', 'assets/items/christmas', 'assets/items/sports', 'assets/items/camping'];
const SHELL_FILES = ['index.html', 'game.html', 'test.html', 'manifest.webmanifest', 'assets/fonts/LilitaOne-Regular.ttf', 'assets/ui/title.png', 'assets/ui/earth.png', 'assets/ui/kopp-studios-logo.png'];

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

export function precacheList(base = root) {
  const files = [...SHELL_FILES, ...SHELL_DIRS.flatMap((d) => walk(join(base, d)).map((p) => relative(base, p).split(sep).join('/')))];
  return ['./', ...[...new Set(files)].sort().map((f) => `./${f}`)];
}

export const renderBlock = (list) => `// PRECACHE-START\nconst PRECACHE = [\n${list.map((f) => `  '${f}',`).join('\n')}\n];\n// PRECACHE-END`;
const BLOCK = /\/\/ PRECACHE-START[\s\S]*?\/\/ PRECACHE-END/;

export function renderSw(source, list, bump = false) {
  let out = source.replace(BLOCK, renderBlock(list));
  if (bump) out = out.replace(/const VERSION = (\d+);/, (_, n) => `const VERSION = ${Number(n) + 1};`);
  return out;
}

if (process.argv[1]?.endsWith('make-precache.mjs')) {
  const swPath = join(root, 'sw.js');
  const src = readFileSync(swPath, 'utf8');
  const next = renderSw(src, precacheList(), process.argv.includes('--bump'));
  if (process.argv.includes('--check')) {
    if (next !== src) { console.error('sw.js precache list is out of date. Run: node tools/make-precache.mjs'); process.exit(1); }
    console.log('sw.js is up to date');
  } else {
    writeFileSync(swPath, next);
    console.log(`sw.js updated: ${precacheList().length} files, ${next.match(/spot-on-v\$\{VERSION\}/) ? 'version ' + next.match(/const VERSION = (\d+)/)[1] : ''}`);
  }
}
