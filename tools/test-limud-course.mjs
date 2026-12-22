#!/usr/bin/env node
// Tests for api/limud.js: the private-course branch ({ courseId, ord }) and the
// unchanged module path. No network and no AI call: fetch and the encrypted
// knowledge files are mocked. All text here is invented for the test.
//
//   node tools/test-limud-course.mjs

import fs from 'node:fs';

process.env.ANTHROPIC_API_KEY = 'test-key';
for (const k of ['GEMINI_API_KEY', 'GROQ_API_KEY', 'OPENROUTER_API_KEY', 'QUOTA_MODE', 'LIMUD_MODEL', 'SUPABASE_URL']) delete process.env[k];

let pass = 0, fail = 0;
const ok = (c, label) => { if (c) pass++; else { fail++; console.log('  FAIL  ' + label); } };

const model = {
  key: 'x', modelName: 'מודל בדיקה', modelSummary: 'תקציר', problem: 'בעיה', notes: ['סוד-הערה'],
  steps: [1, 2].map(n => ({ n, name: 'צעד ' + n, what: 'עושים', why: 'כי', mistake: 'טעות', transfers: [], sourceExample: n === 1 ? { text: 'דוגמה' } : null })),
  checklist: [{ q: 'האם?', step: 1 }],
  practice: {
    habit: { question: 'איזה הרגל?', ideas: [{ habit: 'סוד-רעיון', addon: 'ב', step: 1 }] },
    roleplay: [{ id: 'a', role: 'דנה, בודקת', situation: 'מצב', firstLine: 'שלום', steps: [1], success: 'סוד-הצלחה' }],
    investigate: { question: 'איפה תקוע?', perStep: [{ step: 1, q: 'סוד-שאלה' }] },
  },
};

// The module models are encrypted; hand the loader a plain synthetic one.
const real = { exists: fs.existsSync, read: fs.readFileSync };
const isKb = p => /limud-m[0-2]\.json$/.test(String(p));
fs.existsSync = p => isKb(p) || real.exists(p);
fs.readFileSync = (p, ...a) => (isKb(p) ? JSON.stringify(model) : real.read(p, ...a));

let calls = [], rows = [], remaining = 7, dbDown = false;
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
globalThis.fetch = async (url, o = {}) => {
  url = String(url);
  calls.push({ url, auth: o.headers?.Authorization, body: o.body && JSON.parse(o.body) });
  if (url.includes('/auth/v1/user')) return o.headers.Authorization === 'Bearer bad' ? json({}, 401) : json({ id: 'u1' });
  if (url.includes('/rpc/')) return json(remaining);
  if (url.includes('/private_course_lessons')) { if (dbDown) throw new Error('down'); return json(rows); }
  if (url.startsWith('https://api.anthropic.com/')) return json({ content: [{ type: 'text', text: 'יפה מאוד\n[[שלבים: 1,9]]' }], stop_reason: 'end_turn' });
  throw new Error('unexpected request ' + url);
};
const { default: handler } = await import('../api/limud.js');

let ip = 0;
async function post(body, token = 'jwt-1', headers = {}) {
  calls = [];
  const res = { code: 0, body: null, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await handler({ method: 'POST', headers: { origin: 'http://localhost', 'x-forwarded-for': '10.0.0.' + (++ip), ...(token ? { authorization: 'Bearer ' + token } : {}), ...headers }, body }, res);
  return res;
}
const hit = part => calls.find(c => c.url.includes(part));
const ai = () => hit('api.anthropic.com');
const prompt = () => ai().body.system.map(s => s.text).join('\n');
const history = [{ role: 'user', content: 'התשובה שלי' }];
const course = { courseId: 'test-course', ord: 5 };
const chat = { action: 'chat', path: 'habit', history };
const grounding = JSON.stringify(model);
let r;

r = await post({ ...course, ...chat }, null);
ok(r.code === 401 && r.body.reason === 'auth_required' && !calls.length, 'no token: 401, nothing is read');
r = await post({ ...course, ...chat }, 'bad');
ok(r.code === 401 && !hit('private_course_lessons') && !ai(), 'invalid token: 401');
r = await post({ ...course, ...chat }, 'jwt-1', { origin: 'https://evil.example' });
ok(r.code === 403 && !calls.length, 'guard: foreign origin 403');

rows = [];
r = await post({ ...course, ...chat });
ok(r.code === 404 && r.body.reason === 'not_found' && !ai() && !hit('/rpc/'), 'no row (no grant): 404, no AI, no quota used');

rows = [{ tutor_grounding: grounding }];
for (const ord of [0, -1, 1.5, '5', '5&select=*', null, undefined, 10001]) {
  r = await post({ courseId: 'test-course', ord, ...chat });
  ok(r.code === 400 && r.body.reason === 'bad_lesson' && !hit('private_course_lessons'), `bad ord ${ord}: 400`);
}
for (const courseId of ['', 'A', 'x&ord=eq.1', '../a', 7, null, 'a'.repeat(41)]) {
  r = await post({ courseId, ord: 5, moduleIdx: 0, ...chat });
  ok(r.code === 400 && !hit('private_course_lessons') && !ai(), `bad courseId ${courseId}: 400, no fall through to a module`);
}
for (const g of ['טקסט רגיל של שיעור', null, '{}', '{"modelName":"x","steps":[]}', 'null']) {
  rows = [{ tutor_grounding: g }];
  r = await post({ ...course, ...chat });
  ok(r.code === 404 && r.body.reason === 'no_model' && !ai(), `not a practice lesson (${g}): 404`);
}
dbDown = true;
r = await post({ ...course, ...chat });
ok(r.code === 503 && r.body.reason === 'lesson_unavailable', 'database unreachable: 503');
dbDown = false;

rows = [{ tutor_grounding: grounding }];
r = await post({ ...course, ...chat }, 'jwt-2');
ok(r.code === 200 && r.body.reply === 'יפה מאוד' && r.body.steps.join() === '1' && r.body.done === false && r.body.turn === 1 && r.body.limit === 6 && r.body.remaining === 7, 'valid chat: reply, steps, turn');
const q = hit('private_course_lessons');
ok(q.auth === 'Bearer jwt-2' && q.url.includes('course_id=eq.test-course&ord=eq.5&select=tutor_grounding'), "the lesson is read with the caller's token");
ok(hit('/rpc/sandbox_consume').body.p_kind === 'sandbox', 'the shared daily cap is counted');
ok(!/סרטון|צפה|מרצים|מהקורס/.test(prompt()) && prompt().includes('מתוך ספר') && prompt().includes('דוגמת מקור מהספר'), 'book wording, no video or course wording');
r = await post({ ...course, action: 'chat', path: 'roleplay', scenario: 'a', history });
ok(r.code === 200 && prompt().includes('סוד-הצלחה'), 'roleplay: the teacher sees the full model');
r = await post({ ...course, action: 'chat', path: 'investigate', history });
ok(r.code === 200 && prompt().includes('סוד-שאלה'), 'investigate works');
r = await post({ ...course, action: 'chat', path: 'roleplay', scenario: 'zz', history });
ok(r.code === 400 && r.body.reason === 'bad_scenario' && !ai(), 'unknown scenario: 400');
r = await post({ ...course, action: 'chat', path: 'habit', history: [] });
ok(r.code === 400 && r.body.reason === 'bad_history' && !ai(), 'empty history: 400');
r = await post({ ...course, action: 'model' });
ok(r.code === 200 && r.body.model.steps.length === 2 && !JSON.stringify(r.body).includes('סוד-'), 'public model carries no notes, success or hints');
remaining = -1;
r = await post({ ...course, ...chat });
ok(r.code === 429 && r.body.reason === 'daily_cap' && !ai(), 'daily cap reached: 429, no AI');
remaining = 7;

r = await post({ moduleIdx: 1, ...chat });
ok(r.code === 200 && r.body.reply === 'יפה מאוד' && !hit('private_course_lessons'), 'module path: works, never reads course tables');
ok(prompt().includes('הלומד צפה עכשיו בסרטון שמלמד את המודל שלמעלה, ועכשיו מתרגלים') && prompt().includes('ואל תייחס למרצים או לקורס דברים שלא כתובים שם.') && prompt().includes('דוגמת מקור מהקורס'), 'module path: original wording');
r = await post({ moduleIdx: 1, action: 'model' });
ok(r.code === 200 && !JSON.stringify(r.body).includes('סוד-'), 'module path: public model');
r = await post({ moduleIdx: 3, ...chat });
ok(r.code === 404 && r.body.reason === 'no_model', 'unknown module: 404 no_model');

// The teacher's text as it is stored now: encrypted, tied to its lesson.
process.env.KB_SECRET = 'ab'.repeat(32);
const { encryptGrounding, decryptGrounding } = await import('../api/_lib/grounding.js');
const sealed = encryptGrounding(grounding, 'test-course', 5);
ok(sealed.startsWith('enc1:') && !sealed.includes('modelName') && encryptGrounding(sealed, 'test-course', 5) === sealed, 'encrypted once, and nothing of the text shows');
const refuses = (v, c, o) => { try { decryptGrounding(v, c, o); return false; } catch { return true; } };
ok(decryptGrounding(sealed, 'test-course', 5) === grounding && refuses(sealed, 'test-course', 6) && refuses(sealed, 'other', 5) && refuses(sealed.slice(0, -8), 'test-course', 5), 'opens only at its own course and lesson');
ok(decryptGrounding(null, 'a', 1) === null && decryptGrounding('טקסט', 'a', 1) === 'טקסט', 'empty and plain text pass through');
rows = [{ tutor_grounding: sealed }];
r = await post({ ...course, ...chat });
ok(r.code === 200 && prompt().includes('מודל בדיקה'), 'encrypted lesson: the teacher answers from it');
r = await post({ ...course, action: 'model' });
ok(r.code === 200 && !JSON.stringify(r.body).includes('סוד-') && !JSON.stringify(r.body).includes('enc1:'), 'encrypted lesson: public model only');
const { default: coach } = await import('../api/private-coach.js');
async function ask(row) {
  calls = []; rows = [row];
  const res = { code: 0, body: null, setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await coach({ method: 'POST', headers: { origin: 'http://localhost', 'x-forwarded-for': '10.0.1.' + (++ip), authorization: 'Bearer jwt-1' }, body: { ...course, question: 'שאלה?' } }, res);
  return res;
}
r = await ask({ title: 'שיעור', summary: 'ס', key_points: [], tutor_grounding: encryptGrounding('רקע סודי', 'test-course', 5) });
ok(r.code === 200 && JSON.stringify(ai().body).includes('רקע סודי'), 'private coach: reads the encrypted text');
r = await ask({ title: 'שיעור', summary: 'ס', key_points: [], tutor_grounding: encryptGrounding('רקע סודי', 'test-course', 6) });
ok(r.code === 503 && !ai(), 'private coach: text of another lesson is refused, no AI');
rows = [{ tutor_grounding: sealed }]; process.env.KB_SECRET = 'cd'.repeat(32);
r = await post({ ...course, ...chat });
ok(r.code === 503 && !ai(), 'wrong key: 503, no AI');

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
