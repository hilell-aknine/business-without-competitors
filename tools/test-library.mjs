#!/usr/bin/env node
// Browser checks of the library (index.html) on the local preview server.
// Nothing here touches the real project.
//
//   node tools/test-library.mjs [--shots <dir>]
//
// Needs, outside the repo: the preview server (LIBRARY_PREVIEW) and Playwright
// (PLAYWRIGHT_DIR, a folder with node_modules). PLAYWRIGHT_EXE picks a browser.

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PREVIEW = process.env.LIBRARY_PREVIEW || 'C:/AtomicBusiness/limitless-course/preview-library.mjs';
const PW = process.env.PLAYWRIGHT_DIR || 'C:/AtomicBusiness/jeff-qa-rig';
const { chromium } = createRequire(path.join(PW, 'x.js'))('playwright');
const at = process.argv.indexOf('--shots');
const SHOTS = at > 0 ? process.argv[at + 1] : null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

let pass = 0, fail = 0;
const ok = (cond, label) => { if (cond) pass++; else { fail++; console.log(`  FAIL  ${label}`); } };

let port = 5880;
const servers = [];
async function serve(...flags) {
  const p = port++;
  const s = spawn(process.execPath, [PREVIEW, '--port', String(p), ...flags], { env: { ...process.env, BNC_REPO: ROOT } });
  servers.push(s);
  await new Promise((res, rej) => { s.stdout.once('data', res); s.stderr.once('data', d => rej(new Error(String(d)))); });
  return `http://127.0.0.1:${p}`;
}

const browser = await chromium.launch(process.env.PLAYWRIGHT_EXE ? { executablePath: process.env.PLAYWRIGHT_EXE } : {});
// At most 6 windows at once, and each outside file (fonts, icons) is fetched once.
let busy = 0; const waiting = []; const cdn = new Map();
async function newContext(options) {
  if (busy >= 6) await new Promise(res => waiting.push(res)); else busy++;
  const ctx = await browser.newContext(options);
  ctx.on('close', () => { const next = waiting.shift(); if (next) next(); else busy--; });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/, async r => {
    const u = r.request().url();
    if (!cdn.has(u)) cdn.set(u, (async () => { const x = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 Chrome/140' } }); return { status: x.status, body: Buffer.from(await x.arrayBuffer()), headers: { 'content-type': x.headers.get('content-type') || '', 'access-control-allow-origin': '*' } }; })());
    await cdn.get(u).then(x => r.fulfill(x), () => r.abort()).catch(() => {});
  });
  return ctx;
}
async function open(url, { width = 1366, theme = 'light', wait = '.shelf-book.is-active' } = {}) {
  const ctx = await newContext({ viewport: { width, height: 850 } });
  await ctx.addInitScript(t => localStorage.setItem('bwc-theme', t), theme);
  const page = await ctx.newPage();
  page.problems = [];
  page.on('console', m => { if (m.type() === 'error') page.problems.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => page.problems.push('pageerror ' + e.message));
  page.on('request', r => { if (/supabase\.co/.test(r.url())) page.problems.push('REAL PROJECT ' + r.url()); });
  await page.goto(url);
  if (wait) await page.waitForSelector(wait);
  return page;
}
const shot = (page, name) => SHOTS ? page.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }) : null;
const settle = (page) => page.waitForTimeout(1200);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
// Our own items; the books of MindSet stand on both sides of them.
const OWN = '.shelf-book:not([data-book^="ms-"])';
const titles = (page) => page.$$eval(OWN + ' .lib-cover__title', a => a.map(e => e.textContent).join('|'));
const active = (page) => page.getAttribute('.shelf-book.is-active', 'data-book');
const count = (page, sel) => page.locator(sel).count();
// How far the open book is from the middle of the shelf.
const off = (page) => page.evaluate(() => { const t = document.getElementById('shelfTrack').getBoundingClientRect(), r = document.querySelector('.shelf-book.is-active').getBoundingClientRect(); return Math.abs(Math.round(r.left + r.width / 2 - t.left - t.width / 2)); });
async function pick(page, id) {      // step by step, as a reader would
  for (let n = 0; n < 40 && await active(page) !== id; n++) {
    const [at, to] = await page.evaluate(id => { const b = [...document.querySelectorAll('.shelf-book')]; return [b.findIndex(e => e.classList.contains('is-active')), b.findIndex(e => e.dataset.book === id)]; }, id);
    await page.evaluate(d => document.getElementById(d > 0 ? 'shelfNext' : 'shelfPrev').click(), to - at);
    await page.waitForTimeout(450);
  }
  await page.waitForTimeout(500);
}
// What the panel under the shelf says of each of our items.
async function panels(page) {
  const ids = await page.$$eval(OWN, a => a.map(e => e.dataset.book)), out = {};
  for (const id of ids) { await pick(page, id); out[id] = { lock: await count(page, '#shelfInfo .fa-lock'), sw: await count(page, '#shelfInfo [data-switch]') }; }
  return Object.values(out);
}

async function looks(A) {
  const expect = { guest: 'עסק ללא מתחרים', user: 'עסק ללא מתחרים|הרגלים קטנים', admin: 'עסק ללא מתחרים|שיחת מכירה רגועה|Limitless|הרגלים קטנים' };
  await Promise.all([390, 1366].flatMap(width => ['light', 'dark'].flatMap(theme => Object.keys(expect).map(async role => {
    const p = await open(`${A}/?as=${role}`, { width, theme }), L = `${role} ${width} ${theme}`;
    await settle(p);
    ok(await titles(p) === expect[role], `${L}: the right cards (${await titles(p)})`);
    ok(!p.problems.length, `${L}: clean console ${p.problems.join(' ; ')}`);
    ok(!await overflow(p), `${L}: no sideways scroll`);
    ok(await p.isVisible('#libLogin') === (role === 'guest'), `${L}: login button only for a guest`);
    ok(await count(p, '#shelfInfo .shelf-go') === 1 && (await p.innerText('#shelfInfo .shelf-go') === 'להמשיך ללמוד') === (role !== 'guest'), `${L}: one button, continuing when signed in`);
    ok(await count(p, '.shelf-book[data-book^="ms-"]') === 22 && await count(p, '.shelf-book.is-active') === 1, `${L}: MindSet's books are there, one book is open`);
    ok(await off(p) <= 1 && !/^ms-/.test(await active(p)), `${L}: opens on one of ours, in the middle`);
    const ms = await p.getAttribute('[data-book="ms-grit"] .shelf-hit', 'href');
    ok(ms === (role === 'guest' ? '#login' : `https://mindset-omega.vercel.app/${role === 'admin' ? 'book' : 'preview'}/grit`), `${L}: MindSet address ${ms}`);   // a guest is sent to sign in, not out
    await shot(p, `${role}-${width}-${theme}`);
    if (theme === 'light') {
      const all = await panels(p);
      ok(all.filter(x => x.sw).length === (role === 'admin' ? 3 : 0), `${L}: the switch is only for the admin`);
      ok(all.filter(x => x.lock).length === (role === 'admin' ? 2 : 0), `${L}: lock on private items`);
    }
    await p.context().close();
  }))));
}

async function continueCard(A) {
  const a = await open(`${A}/?as=admin`);
  await settle(a);
  ok(/Limitless/.test(await a.innerText('#shelfInfo')), 'admin: the shelf opens on the last content');
  await a.click('#shelfInfo .shelf-go');
  await a.waitForSelector('#pcLessonTitle:not(:empty)');
  ok(/c=limitless#l=6$/.test(a.url()), 'the button opens the next lesson: ' + a.url());
  ok(await a.isVisible('#pcBadge'), 'a private course says so');
  ok(!await overflow(a), 'private-course: no sideways scroll');
  await shot(a, 'private-course-1366');
  await a.click('.pc-back');
  await a.waitForSelector('.shelf-book.is-active');
  ok(new URL(a.url()).pathname === '/index.html', 'the back link returns to the library');
  await pick(a, 'demo-habits');
  await a.click('.shelf-book.is-active .shelf-hit');
  await a.waitForSelector('#pcLessonTitle:not(:empty)');
  ok(!await a.isVisible('#pcBadge'), 'an open course has no private badge');
  await a.click('.pc-back');
  await a.waitForSelector('.shelf-book.is-active');
  await settle(a);
  ok(/הרגלים קטנים/.test(await a.innerText('#shelfInfo')), 'opening a content item makes it the last one touched');
  ok(!a.problems.length, 'continue flow: clean console ' + a.problems.join(' ; '));

  const u = await open(`${A}/?as=user`);
  await settle(u);
  const href = await u.getAttribute('#shelfInfo .shelf-go', 'href');
  ok(/^course\.html#lesson=m\d+-\d+-\d+&t=412$/.test(href), 'user: the main course keeps the minute: ' + href);
  await u.click('#shelfInfo .shelf-go');
  await u.waitForSelector('#videoSection.show');
  ok(/course\.html/.test(u.url()), 'course.html opens that lesson');
  await a.context().close(); await u.context().close();
}

async function visibilitySwitch(B) {
  const a = await open(`${B}/?as=admin`, { width: 390 });
  await settle(a);
  await pick(a, 'demo-sales');
  const btn = a.locator('#shelfInfo [data-switch="demo-sales"]');
  const user = async () => { const u = await open(`${B}/?as=user`); await settle(u); const t = await titles(u); await u.context().close(); return t; };
  await btn.click();
  ok(await a.isVisible('#libDialog') && /שיחת מכירה רגועה/.test(await a.innerText('#libDialog')), 'opening asks first, with the name');
  await shot(a, 'switch-confirm-390');
  await a.click('#libDialogNo');
  ok(!await a.isVisible('#libDialog') && !/שיחת מכירה/.test(await user()), 'cancel changes nothing');
  // the same with the keyboard only
  ok(await btn.evaluate(e => e === document.activeElement), 'cancel returns the focus to the button');
  await a.keyboard.press('Enter');
  ok(await a.locator('#libDialogNo').evaluate(e => e === document.activeElement), 'keyboard: the safe button has the focus');
  await a.keyboard.press('Escape');
  await a.waitForTimeout(100);
  ok(!await a.isVisible('#libDialog') && !/שיחת מכירה/.test(await user()), 'keyboard: Escape cancels');
  await btn.click(); await a.click('#libDialogYes');
  await a.waitForFunction(() => /פתוח עכשיו/.test(document.getElementById('libNote').textContent));
  ok(await count(a, '#shelfInfo .fa-lock') === 0 && await active(a) === 'demo-sales', 'after opening, the lock is gone and the book stays open');
  ok(await btn.evaluate(e => e === document.activeElement), 'after opening, the focus is back on the button');
  ok(/שיחת מכירה/.test(await user()), 'after opening, an ordinary user sees it');
  await btn.click();
  await a.waitForFunction(() => /שוב פרטי/.test(document.getElementById('libNote').textContent));
  ok(!/שיחת מכירה/.test(await user()), 'back to private hides it again');
  ok(!a.problems.length, 'switch: clean console ' + a.problems.join(' ; '));
  await a.context().close();
}

async function search(C) {
  await Promise.all([390, 1366].map(async width => {
    const p = await open(`${C}/?as=admin`, { width });
    await settle(p);
    ok(await p.isVisible('#libSearchBtn') && !await p.isVisible('#libTools') && await count(p, OWN) === 8, `${width}: 8 items of ours, the search closed`);
    ok(!await overflow(p), `${width}: 8 items, no sideways scroll`);
    await shot(p, `many-${width}`);
    await p.click('#libSearchBtn');
    await p.fill('#libSearch', 'קוויק');
    ok(await titles(p) === 'Limitless', 'search by author');
    await p.fill('#libSearch', 'אין דבר כזה');
    ok(await p.isVisible('.lib-empty'), 'an empty result says so');
    ok(!await p.isVisible('#libShelf'), 'and no empty shelf');
    await p.fill('#libSearch', 'טולה');
    ok(await count(p, '.shelf-book') === 1 && await active(p) === 'ms-power-of-now' && await off(p) <= 1, 'search finds a MindSet book, in the middle');
    await p.fill('#libSearch', '');
    const topics = await p.$$eval('[data-topic]', a => a.map(e => e.textContent));
    ok(topics[0] === 'הכול' && topics.at(-1) === 'עוד בספרייה', 'topics: all first, items without a topic last');
    await p.click('#libMenuBtn'); await p.click('[data-topic="כסף"]'); await p.waitForTimeout(500);
    ok(!await p.isVisible('#libMenu'), 'choosing a topic closes the menu');
    ok(await count(p, '.shelf-book[data-book^="ms-"]') === 3 && await off(p) <= 1 && await p.getAttribute('[data-topic="כסף"]', 'aria-pressed') === 'true', 'a topic shows only its books');
    await p.click('#libMenuBtn'); await p.click('[data-topic=""]'); await p.waitForTimeout(500);
    ok(await count(p, '.shelf-book') === 30, 'and back to all');
    ok(!p.problems.length, 'search: clean console ' + p.problems.join(' ; '));
    await p.context().close();
  }));
}

async function hands(A) {
  const p = await open(`${A}/?as=admin`); await settle(p);
  const box = await p.locator('#shelfTrack').boundingBox(), y = box.y + 180, before = p.url(), was = await active(p);
  const nth = async d => { const i = await p.$$eval('.shelf-book', a => a.findIndex(e => e.classList.contains('is-active'))); return p.locator('.shelf-hit').nth(i + d); };
  await (await nth(3)).click(); await p.waitForTimeout(1000);
  ok(await active(p) !== was && await off(p) <= 1 && p.url() === before, 'click on a closed book brings it out, and opens nothing');
  const a = await active(p);
  await p.mouse.move(500, y); await p.mouse.down(); await p.mouse.move(760, y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(1000);
  ok(await active(p) !== a && await off(p) <= 1 && p.url() === before, 'dragging moves the shelf, and opens nothing');
  await p.setViewportSize({ width: 900, height: 800 }); await p.waitForTimeout(400);
  ok(await off(p) <= 1, 'the open book stays in the middle when the window changes');
  ok(!p.problems.length, 'hands: clean console ' + p.problems.join(' ; '));
  await p.context().close();
}

async function links(A) {
  const old = ['?module=2&week=1&day=0', '?module=1&week=0&day=0&v=1', '?seminar=1&part=1', '#lesson=m0-1-0&tab=practice', '#lesson=m0-1-0&t=95&v=1', '?utm_source=x&module=3#tab=ai', '?lesson=m0-1-0', '?track=tamar-tuesday', '#tab=practice'];
  await Promise.all(old.flatMap(q => ['/', '/index.html'].map(async root => {
    const ctx = await newContext(); const p = await ctx.newPage();
    let first = null;
    p.on('framenavigated', f => { if (f === p.mainFrame() && /course\.html/.test(f.url()) && !first) first = f.url(); });
    await p.goto(A + root + q, { waitUntil: 'commit' }).catch(() => {});
    await p.waitForURL(/course\.html/, { timeout: 15000 }).catch(() => {});
    ok(first === `${A}/course.html${q}`, `${root}${q} -> ${first}`);
    if (root === '/' && q === old[0]) { await p.waitForSelector('#videoSection.show'); ok(true, 'the old link opens the lesson'); await p.goBack().catch(() => {}); ok(!/index|127\.0\.0\.1:\d+\/$/.test(p.url()) , 'the library does not stay in the history'); }
    await ctx.close();
  })));
  for (const q of ['', '?utm_source=mail', '?welcome=1', '#error=access_denied&error_code=otp_expired&error_description=x']) {
    const p = await open(`${A}/${q || '?as=guest'}`);
    ok(!/course\.html/.test(p.url()) && !p.problems.length, `stays in the library: ${q || '(plain)'} ${p.problems.join(' ; ')}`);
    await p.context().close();
  }
}

// The real supabase-js on the real index.html; the project itself is faked.
async function authHashes() {
  const user = { id: '00000000-0000-4000-8000-00000000000c', aud: 'authenticated', email: 'link@preview.local', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' };
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, exp, aud: 'authenticated', role: 'authenticated' })}.${b64({ x: 1 })}`;
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const run = async (hash) => {
    const ctx = await newContext(); const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await ctx.route('https://site.test/**', r => {
      const u = new URL(r.request().url()); const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : u.pathname);
      return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
    });
    await ctx.route('https://*.supabase.co/**', r => {
      const u = r.request().url(); const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      return r.fulfill({ status: 200, headers, contentType: 'application/json', body: /auth\/v1\/user/.test(u) ? JSON.stringify(user) : /is_admin/.test(u) ? 'false' : '[]' });
    });
    await page.goto('https://site.test/' + hash);
    await page.waitForSelector('.shelf-book.is-active', { timeout: 20000 });
    await page.waitForTimeout(800);
    const out = { url: page.url(), signedIn: await page.evaluate(() => !!window.bwcAuth.getUser()), guest: await page.isVisible('#libGuest'), errors };
    await ctx.close();
    return out;
  };
  const link = (type) => `#access_token=${token}&expires_at=${exp}&expires_in=3600&refresh_token=r&token_type=bearer&type=${type}`;
  const [signup, recovery, error] = await Promise.all([run(link('signup')), run(link('recovery')), run('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid')]);
  ok(signup.signedIn && !signup.guest && !/access_token/.test(signup.url) && !signup.errors.length, 'real library: a signup link signs in ' + JSON.stringify(signup));
  ok(recovery.signedIn && !/course\.html/.test(recovery.url) && !recovery.errors.length, 'real library: a recovery link signs in ' + JSON.stringify(recovery));
  ok(!error.signedIn && error.guest && !error.errors.length, 'real library: an expired link shows the library signed out ' + JSON.stringify(error));
}

async function before018(D) {
  const p = await open(`${D}/?as=admin`);
  await settle(p);
  ok(await count(p, OWN) === 4 && (await panels(p)).filter(x => x.lock).length === 3, 'before 018: every database item is shown as private');
  ok((await panels(p)).every(x => !x.sw), 'before 018: no switch');
  ok(!p.problems.length, 'before 018: clean console ' + p.problems.join(' ; '));
  await shot(p, 'before-018-1366');
  await p.context().close();
}

async function keyboardAndLogin(A) {
  const p = await open(`${A}/?as=guest`, { width: 390 });
  await settle(p);
  const seen = [];
  for (let i = 0; i < 20; i++) {
    await p.keyboard.press('Tab');
    const f = await p.evaluate(() => { const e = document.activeElement; return { id: e.id || e.className, ring: getComputedStyle(e).outlineStyle !== 'none' }; });
    seen.push(f);
    if (f.id === 'shelf-hit') break;
  }
  const own = seen.filter(f => /^(libLogin|shelf-hit)$/.test(f.id));
  ok(own.map(f => f.id).join() === 'shelf-hit' && own.every(f => f.ring) && seen.some(f => f.id === 'libMenuBtn' && f.ring), 'Tab reaches the menu and the open book, with a visible ring ' + JSON.stringify(seen));
  const was = await active(p);
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(500);
  const now = await p.evaluate(() => document.activeElement.closest('.shelf-book').dataset.book);
  ok(now !== was && now === await active(p) && await off(p) <= 1, 'arrow: the next book opens and has the focus');
  await p.click('#libLogin');
  await p.fill('#bwcAuthEmail', 'user@preview.local'); await p.fill('#bwcAuthPw', '123456');
  await p.click('.bwc-auth-submit');
  await p.waitForSelector('#libGuest', { state: 'hidden' });
  ok(/הרגלים/.test(await titles(p)) && !await p.isVisible('#libGuest'), 'login fills the library without a reload');
  await p.evaluate(() => window.bwcAuth.signOut());
  await p.waitForSelector('#libGuest:not([hidden])');
  ok(await titles(p) === 'עסק ללא מתחרים', 'logout empties it again');
  await p.context().close();
}

async function otherPages(A) {
  const pages = ['course.html', ...fs.readdirSync(path.join(ROOT, 'pages')).filter(f => f.endsWith('.html')).map(f => 'pages/' + f)];
  await Promise.all(pages.map(async u => {
    const p = await open(`${A}/${u}?as=admin`, { wait: null });
    await settle(p);
    const bad = p.problems.filter(t => !/Failed to load resource|youtube|Content Security Policy/i.test(t));
    ok(!bad.length, `${u} loads in the preview: ${bad.join(' ; ')}`);
    await p.context().close();
  }));
}

try {
  const [A, B, C, D] = await Promise.all([serve(), serve(), serve('--many'), serve('--before-018')]);
  const run = (name, f) => f().catch(e => ok(false, `${name}: ${e.message.split('\n').slice(0, 3).join(' ')}`));
  await Promise.all([
    run('looks', () => looks(A)), run('continue', () => continueCard(A)), run('switch', () => visibilitySwitch(B)), run('search', () => search(C)),
    run('links', () => links(A)), run('hands', () => hands(A)), run('auth', authHashes), run('before 018', () => before018(D)), run('keyboard', () => keyboardAndLogin(A)), run('pages', () => otherPages(A)),
  ]);
} finally {
  await browser.close();
  servers.forEach(s => s.kill());
}
console.log(`passed: ${pass} · failed: ${fail}\nRESULT: ${fail ? 'FAIL' : 'PASS'}`);
process.exit(fail ? 1 : 0);
