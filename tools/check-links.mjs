#!/usr/bin/env node
// Every local href / src in every page, every url() and @import in the CSS and
// every local page, script, style or image path inside a JS string must be a
// real file, with exactly the same letter case (Vercel and GitHub Pages are
// case sensitive, Windows is not). Also: every /api/<name> has a function.
// usage: node tools/check-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const list = (dir, ext) => fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith(ext)).map(f => path.posix.join(dir, f));
const pages = [...list('.', '.html'), ...list('pages', '.html')];
const scripts = list('js', '.js').filter(f => !/game-data-/.test(f));
const styles = [...list('css', '.css'), ...list('assets/css', '.css')];

const names = new Map();
function exists(rel) {
  let dir = ROOT;
  for (const part of rel.split('/')) {
    if (!names.has(dir)) names.set(dir, fs.existsSync(dir) && fs.statSync(dir).isDirectory() ? new Set(fs.readdirSync(dir)) : new Set());
    if (!names.get(dir).has(part)) return false;
    dir = path.join(dir, part);
  }
  return true;
}

const errors = [];
let checked = 0;
const isLocal = u => u && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u);

/** bases: folders the path may be relative to. A JS file runs in root pages and in pages/. */
function check(file, raw, bases, inJs) {
  // in a script a leading / is the tail of a joined path (folder + '/x.html')
  const clean = raw.split(/[?#]/)[0].replace(inJs ? /^\// : /^$/, '');
  if (!clean || /[${}<>\s]/.test(clean) || /^\.\w+$/.test(clean)) return;
  if (/^\/\w+default\.jpg$/.test(raw)) return;   // tail of a YouTube thumbnail address
  checked++;
  if (clean.startsWith('/')) { errors.push(`${file}: "${raw}" starts with /, it breaks on the GitHub Pages mirror`); return; }
  const ok = bases.some(b => { const p = path.posix.normalize(path.posix.join(b, clean)); return !p.startsWith('..') && exists(p); });
  if (!ok) errors.push(`${file}: "${raw}" does not exist`);
}

const PATH = /(["'`])((?:\.\.\/|\.\/)*(?:pages\/|js\/|css\/|assets\/)?[\w./-]*\.(?:html|js|css|png|jpe?g|webp|svg|mp3|json))((?:[?#][^"'`]*)?)\1/g;
// js/game.js names its pictures relative to assets/game/.
const EXTRA_BASE = { 'js/game.js': ['assets/game'] };
const stripComments = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const API = /\/api\/([a-z][a-z-]*)/g;

function scanJs(file, code, bases) {
  const src = stripComments(code);
  for (const m of src.matchAll(PATH)) check(file, m[2] + m[3], bases, true);
  // `../course.html#lesson=${...}` : the part before the first placeholder
  for (const m of src.matchAll(/`(?:\$\{\w+\}\/)?((?:\.\.\/)?(?:pages\/)?[\w-]+\.html)[?#][^`]*`/g)) check(file, m[1], bases);
  for (const m of src.matchAll(/["'](?:href|src)=\\?["']((?:\.\.\/)?[\w/.-]+\.html)/g)) check(file, m[1], bases);
  for (const m of src.matchAll(API)) { checked++; if (!exists(`api/${m[1]}.js`)) errors.push(`${file}: no function for /api/${m[1]}`); }
}

for (const file of pages) {
  const html = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const dir = path.posix.dirname(file);
  const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1</script>');
  for (const m of markup.matchAll(/\s(?:href|src|poster)="([^"]*)"/g)) if (isLocal(m[1])) check(file, m[1], [dir]);
  for (const m of markup.matchAll(/content="0;\s*url=([^"]+)"/g)) if (isLocal(m[1])) check(file, m[1], [dir]);
  for (const m of html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) scanJs(file, m[1], [dir]);
}
for (const file of scripts) scanJs(file, fs.readFileSync(path.join(ROOT, file), 'utf8'), ['.', 'pages', ...(EXTRA_BASE[file] || [])]);
for (const file of styles) {
  const css = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) if (isLocal(m[1])) check(file, m[1], [path.posix.dirname(file)]);
}
if (!exists('index.html')) console.log('note: index.html does not exist yet');

console.log(`check-links: ${pages.length} pages, ${scripts.length} scripts, ${styles.length} styles, ${checked} paths`);
if (errors.length) { console.error(errors.map(e => '  ✗ ' + e).join('\n')); process.exit(1); }
console.log('all resolve');
