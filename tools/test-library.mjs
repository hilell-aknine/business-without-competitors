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
async function open(url, { width = 1366, theme = 'light', wait = '.lib-item' } = {}) {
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
const titles = (page) => page.$$eval('.lib-cover__title', a => a.map(e => e.textContent).join('|'));

async function looks(A) {
  const expect = { guest: 'עסק ללא מתחרים', user: 'עסק ללא מתחרים|הרגלים קטנים', admin: 'עסק ללא מתחרים|שיחת מכירה רגועה|Limitless|הרגלים קטנים' };
  await Promise.all([390, 1366].flatMap(width => ['light', 'dark'].flatMap(theme => Object.keys(expect).map(async role => {
    const p = await open(`${A}/?as=${role}`, { width, theme }), L = `${role} ${width} ${theme}`;
    await settle(p);
    ok(await titles(p) === expect[role], `${L}: the right cards (${await titles(p)})`);
    ok(!p.problems.length, `${L}: clean console ${p.problems.join(' ; ')}`);
    ok(!await overflow(p), `${L}: no sideways scroll`);
    ok(await p.isVisible('#libLogin') === (role === 'guest'), `${L}: login button only for a guest`);
    ok(await p.isVisible('#libNext') === (role !== 'guest'), `${L}: continue card only when signed in`);
    ok(await p.locator('[data-more]').count() === (role === 'admin' ? 3 : 0), `${L}: the switch is only for the admin`);
    ok(await p.locator('.lib-meta .fa-lock').count() === (role === 'admin' ? 2 : 0), `${L}: lock on private cards`);
    ok(!await p.isVisible('#libTools'), `${L}: no search with few items`);
    await shot(p, `${role}-${width}-${theme}`);
    await p.context().close();
  }))));
}

async function continueCard(A) {
  const a = await open(`${A}/?as=admin`);
  await settle(a);
  ok(/Limitless/.test(await a.innerText('#libNext')) && /הצעד להיום/.test(await a.innerText('#libNext')), 'admin: continues the last content, with the step for today');
  await a.click('#libNext .lib-btn');
  await a.waitForSelector('#pcLessonTitle:not(:empty)');
  ok(/c=limitless#l=6$/.test(a.url()), 'the button opens the next lesson: ' + a.url());
  ok(await a.isVisible('#pcBadge'), 'a private course says so');
  ok(!await overflow(a), 'private-course: no sideways scroll');
  await shot(a, 'private-course-1366');
  await a.click('.pc-back');
  await a.waitForSelector('.lib-item');
  ok(new URL(a.url()).pathname === '/index.html', 'the back link returns to the library');
  await a.click('.lib-link[href*="demo-habits"]');
  await a.waitForSelector('#pcLessonTitle:not(:empty)');
  ok(!await a.isVisible('#pcBadge'), 'an open course has no private badge');
  await a.click('.pc-back');
  await a.waitForSelector('.lib-next');
  await settle(a);
  ok(/הרגלים קטנים/.test(await a.innerText('#libNext')), 'opening a content item makes it the last one touched');
  ok(!a.problems.length, 'continue flow: clean console ' + a.problems.join(' ; '));

  const u = await open(`${A}/?as=user`);
  await settle(u);
  const href = await u.getAttribute('#libNext .lib-btn', 'href');
  const lesson = await u.innerText('#libNext h2');
  ok(/^course\.html#lesson=m\d+-\d+-\d+&t=412$/.test(href), 'user: the main course keeps the minute: ' + href);
  await u.click('#libNext .lib-btn');
  await u.waitForSelector('#videoSection.show');
  ok((await u.innerText('body')).includes(lesson), 'course.html opens that lesson');
  await a.context().close(); await u.context().close();
}

async function visibilitySwitch(B) {
  const a = await open(`${B}/?as=admin`, { width: 390 });
  await settle(a);
  const btn = a.locator('[aria-controls="libMenu-demo-sales"]');
  const user = async () => { const u = await open(`${B}/?as=user`); await settle(u); const t = await titles(u); await u.context().close(); return t; };
  await btn.click();
  await a.waitForTimeout(150);
  await shot(a, 'switch-menu-390');
  await a.click('#libMenu-demo-sales button');
  ok(await a.isVisible('#libDialog') && /שיחת מכירה רגועה/.test(await a.innerText('#libDialog')), 'opening asks first, with the name');
  await shot(a, 'switch-confirm-390');
  await a.click('#libDialogNo');
  ok(!await a.isVisible('#libDialog') && !/שיחת מכירה/.test(await user()), 'cancel changes nothing');
  // the same with the keyboard only
  ok(await btn.evaluate(e => e === document.activeElement), 'cancel returns the focus to the card button');
  await a.keyboard.press('Enter');
  ok(await btn.getAttribute('aria-expanded') === 'true', 'keyboard: Enter opens the menu');
  await a.keyboard.press('Escape');
  ok(await btn.getAttribute('aria-expanded') === 'false', 'keyboard: Escape closes the menu');
  await a.keyboard.press('Enter'); await a.keyboard.press('Tab'); await a.keyboard.press('Enter');
  ok(await a.locator('#libDialogNo').evaluate(e => e === document.activeElement), 'keyboard: the safe button has the focus');
  await a.keyboard.press('Escape');
  await a.waitForTimeout(100);
  ok(!await a.isVisible('#libDialog') && !/שיחת מכירה/.test(await user()), 'keyboard: Escape cancels');
  await btn.click(); await a.click('#libMenu-demo-sales button'); await a.click('#libDialogYes');
  await a.waitForFunction(() => /פתוח עכשיו/.test(document.getElementById('libNote').textContent));
  ok(await a.locator('.lib-meta .fa-lock').count() === 1, 'after opening, the lock is gone');
  ok(await btn.evaluate(e => e === document.activeElement), 'after opening, the focus is back on the card');
  ok(/שיחת מכירה/.test(await user()), 'after opening, an ordinary user sees it');
  await btn.click(); await a.click('#libMenu-demo-sales button');
  await a.waitForFunction(() => /שוב פרטי/.test(document.getElementById('libNote').textContent));
  ok(!/שיחת מכירה/.test(await user()), 'back to private hides it again');
  ok(!a.problems.length, 'switch: clean console ' + a.problems.join(' ; '));
  await a.context().close();
}

async function search(C) {
  await Promise.all([390, 1366].map(async width => {
    const p = await open(`${C}/?as=admin`, { width });
    await settle(p);
    ok(await p.isVisible('#libTools') && await p.locator('.lib-item').count() === 8, `${width}: 8 items bring the search`);
    ok(!await overflow(p), `${width}: 8 items, no sideways scroll`);
    await shot(p, `many-${width}`);
    await p.fill('#libSearch', 'קוויק');
    ok(await titles(p) === 'Limitless', 'search by author');
    await p.fill('#libSearch', 'אין דבר כזה');
    ok(await p.isVisible('.lib-empty'), 'an empty result says so');
    await p.fill('#libSearch', '');
    await p.selectOption('#libStatus', 'done');
    ok(await titles(p) === 'לישון טוב', 'filter: finished');
    await p.selectOption('#libStatus', 'mid');
    ok(await titles(p) === 'עסק ללא מתחרים|Limitless', 'filter: in the middle');
    await p.selectOption('#libStatus', '');
    ok((await p.$$eval('.lib-shelf h2', a => a.map(e => e.textContent))).pop() === 'עוד בספרייה', 'items without a topic are on the last shelf');
    ok(!p.problems.length, 'search: clean console ' + p.problems.join(' ; '));
    await p.context().close();
  }));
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
    await page.waitForSelector('.lib-item', { timeout: 20000 });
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
  ok(await p.locator('.lib-item').count() === 4 && await p.locator('.lib-meta .fa-lock').count() === 3, 'before 018: every database item is shown as private');
  ok(await p.locator('[data-more]').count() === 0, 'before 018: no switch');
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
    if (f.id === 'lib-link') break;
  }
  const own = seen.filter(f => /^lib/.test(f.id));
  ok(own.map(f => f.id).join() === 'libLogin,lib-link' && own.every(f => f.ring), 'Tab reaches the login button and the card, with a visible ring ' + JSON.stringify(own));
  await p.click('#libLogin');
  await p.fill('#bwcAuthEmail', 'user@preview.local'); await p.fill('#bwcAuthPw', '123456');
  await p.click('.bwc-auth-submit');
  await p.waitForSelector('#libNext:not([hidden])');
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
    run('links', () => links(A)), run('auth', authHashes), run('before 018', () => before018(D)), run('keyboard', () => keyboardAndLogin(A)), run('pages', () => otherPages(A)),
  ]);
} finally {
  await browser.close();
  servers.forEach(s => s.kill());
}
console.log(`passed: ${pass} · failed: ${fail}\nRESULT: ${fail ? 'FAIL' : 'PASS'}`);
process.exit(fail ? 1 : 0);
