#!/usr/bin/env node
// Two learners on one device: nothing of the first may show for, or be saved
// to, the second, and all of it must be back when the first returns.
// Real pages in a real browser; the Supabase library is a small fake whose
// tables live in this process. Nothing reaches the real project.
//
//   node tools/test-account-switch.mjs
//
// Playwright sits outside the repo (PLAYWRIGHT_DIR, a folder with node_modules).
// PLAYWRIGHT_EXE picks a browser.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT_DIR || 'C:/AtomicBusiness/jeff-qa-rig', 'x.js'))('playwright');
let pass = 0, fail = 0;
const ok = (c, label, extra = '') => { if (c) pass++; else { fail++; console.log('  FAIL ', label, extra); } };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json' };
const server = http.createServer((q, s) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b';
const FAKE = `(function(){
 var cbs=[]; function sess(){var id=localStorage.getItem('fake_session');return id?{user:{id:id,email:'x@example.com'},access_token:'t'}:null}
 function q(t){var f={},op='select',val=null,one=false,o={};
  ['order','limit','gte','lte','neq','is','range','not','gt','lt','or','in'].forEach(function(k){o[k]=function(a,b){if(k==='in')f.__in=b;return o}});
  o.select=function(){return o}; o.eq=function(a,b){f[a]=b;return o};
  ['upsert','insert','update','delete'].forEach(function(k){o[k]=function(v){op=k;val=v;return o}});
  o.maybeSingle=o.single=function(){one=true;return o};
  o.then=function(a,b){return window.__db(t,op,f,val,(sess()||{user:{}}).user.id||null).then(function(d){return{data:one?(d[0]||null):d,error:null}}).then(a,b)};return o}
 window.supabase={createClient:function(){return{from:q,rpc:function(n){return Promise.resolve({data:n==='is_admin'?false:[],error:null})},
  channel:function(){var c={on:function(){return c},subscribe:function(){return c}};return c},removeChannel:function(){},
  auth:{getSession:function(){return Promise.resolve({data:{session:sess()},error:null})},getUser:function(){return Promise.resolve({data:{user:null},error:null})},
   onAuthStateChange:function(cb){cbs.push(cb);setTimeout(function(){cb('INITIAL_SESSION',sess())},0);return{data:{subscription:{unsubscribe:function(){}}}}},
   signInWithPassword:function(c){localStorage.setItem('fake_session',c.password);cbs.forEach(function(x){x('SIGNED_IN',sess())});return Promise.resolve({data:{user:sess().user},error:null})},
   signOut:function(){localStorage.removeItem('fake_session');cbs.forEach(function(x){x('SIGNED_OUT',null)});return Promise.resolve({error:null})}}}}};
 window.addEventListener('storage',function(e){if(e.key==='fake_session')cbs.forEach(function(x){x(e.newValue?'SIGNED_IN':'SIGNED_OUT',sess())})});
})();`;

const browser = await chromium.launch(process.env.PLAYWRIGHT_EXE ? { executablePath: process.env.PLAYWRIGHT_EXE } : {});
async function device() {
  const progress = { [A]: new Set(), [B]: new Set() }, resume = {}, wrong = [], errors = [];
  let online = true;
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
  await ctx.exposeFunction('__db', async (t, op, f, v, uid) => {
    if (!online) throw new Error('offline');
    const owner = f.user_id || (Array.isArray(v) ? v[0]?.user_id : v?.user_id);
    if (op !== 'select' && owner && owner !== uid) wrong.push([t, op, owner, uid]);
    if (t === 'course_progress') {
      if (op === 'upsert') v.forEach(r => progress[r.user_id].add(r.lesson_key));
      if (op === 'delete') (f.__in || []).forEach(k => progress[f.user_id].delete(k));
      if (op === 'select') return [...(progress[f.user_id] || [])].map(k => ({ lesson_key: k }));
    }
    if (t === 'learner_resume') { if (op === 'upsert') resume[v.user_id] = v; if (op === 'select') return resume[f.user_id] ? [resume[f.user_id]] : []; }
    return [];
  });
  await ctx.route(u => !u.href.startsWith(BASE), r => (/supabase-js/.test(r.request().url())
    ? r.fulfill({ contentType: 'text/javascript', body: FAKE }) : r.fulfill({ body: '' })));
  const open = async (url) => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto(BASE + url); await settle(p); return p; };
  return { ctx, progress, resume, wrong, errors, open, net: v => { online = v; } };
}
async function settle(p) { await p.waitForTimeout(500); await p.waitForFunction(() => window.bwcAuth && document.readyState === 'complete'); await p.waitForTimeout(500); }
const login = async (p, id) => { await p.evaluate(id => { window.bwcAuth.signIn('x@example.com', id); }, id); await settle(p); };
const logout = async (p) => { await p.evaluate(() => { window.bwcAuth.signOut(); }); await settle(p); };
const done = p => p.evaluate(() => JSON.parse(localStorage.getItem('bwc_completed') || '[]'));
const mark = (p, k) => p.evaluate(k => { window.bwcSync.markLesson(k, true); window.bwcResume.save(k, 100, null); localStorage.setItem('bwc_game_v1', '{"xp":7}'); }, k);
const ls = (p, k) => p.evaluate(k => localStorage.getItem(k), k);

async function oneTab(url) {
  const d = await device(), p = await d.open(url);
  // Work before signing in goes to whoever signs in.
  await mark(p, 'm0-0-0'); await login(p, A); await p.waitForTimeout(900);
  ok(d.progress[A].has('m0-0-0'), `${url}: guest work is saved to the account that signs in`);
  await mark(p, 'm0-0-1'); await p.waitForTimeout(1000);
  await p.evaluate(() => localStorage.setItem('bwc-theme', 'dark'));
  d.net(false); await mark(p, 'm0-0-2');                 // never reached the server
  await logout(p); d.net(true);
  ok((await done(p)).length === 0 && !(await ls(p, 'bwc_resume_v1')) && !(await ls(p, 'bwc_game_v1')), `${url}: signed out, nothing of A shows`);
  await login(p, B); await p.waitForTimeout(900);
  ok((await done(p)).length === 0 && d.progress[B].size === 0 && !d.resume[B], `${url}: B starts empty, here and on the server`);
  ok(await ls(p, 'bwc-theme') === 'dark', `${url}: the theme stays with the device`);
  await mark(p, 'm1-0-0'); await p.waitForTimeout(1000);
  // Straight to A, as when a session is replaced without signing out.
  await login(p, A); await p.waitForTimeout(1000);
  const a = await done(p);
  ok(['m0-0-0', 'm0-0-1', 'm0-0-2'].every(k => a.includes(k)) && !a.includes('m1-0-0'), `${url}: A has everything back, nothing of B`, a);
  ok(d.progress[A].has('m0-0-2') && !d.progress[A].has('m1-0-0'), `${url}: A's unsent lesson reached A`);
  ok([...d.progress[B]].join() === 'm1-0-0', `${url}: B has only B's`, [...d.progress[B]]);
  ok(await ls(p, 'bwc_game_v1') === '{"xp":7}' && (await ls(p, 'bwc_resume_v1') || '').includes('m0-0-2'), `${url}: A's position and game are back`);
  let loads = 0; p.on('load', () => loads++); await p.reload(); await settle(p);
  ok(loads === 1, `${url}: an ordinary visit loads once`, loads);
  ok(!d.wrong.length && !d.errors.length, `${url}: no write for the wrong account, no page errors`, JSON.stringify([d.wrong, d.errors]).slice(0, 300));
  await d.ctx.close();
}
async function twoTabs() {
  const d = await device(), p = await d.open('course.html'); await login(p, A); await mark(p, 'm0-0-1'); await p.waitForTimeout(900);
  const t = await d.open('index.html');
  await logout(p); await settle(t);
  ok((await done(t)).length === 0, 'two tabs: signing out in one clears the other');
  await login(p, B); await settle(t); await mark(t, 'm2-0-0'); await t.waitForTimeout(1000);
  ok([...d.progress[B]].join() === 'm2-0-0' && [...d.progress[A]].join() === 'm0-0-1', 'two tabs: each account keeps its own');
  await login(p, A); await settle(t);
  ok((await done(t)).join() === 'm0-0-1' && !d.wrong.length, 'two tabs: back to A in both', await done(t));
  await d.ctx.close();
}
await Promise.all([oneTab('course.html'), oneTab('index.html'), twoTabs()]);
await browser.close(); server.close();
console.log(`passed: ${pass} · failed: ${fail}`);
process.exit(fail ? 1 : 0);
