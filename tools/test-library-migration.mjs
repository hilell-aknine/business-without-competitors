#!/usr/bin/env node
// Runs migrations 012 + 015 + 018 on an in-memory Postgres (PGlite) and checks
// who can read, save and switch what. Nothing here touches a real database.
//
//   node tools/test-library-migration.mjs [dir-with-node_modules]
//
// PGlite is installed outside the repo, as in tools/test-game-migration.mjs.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIG = (n) => fs.readFileSync(path.join(ROOT, 'supabase', 'migrations', n), 'utf8');
const dir = process.argv[2] || process.env.PGLITE_DIR || path.join(os.tmpdir(), 'bnc-pglite');
const entry = path.join(dir, 'node_modules', '@electric-sql', 'pglite', 'dist', 'index.js');
if (!fs.existsSync(entry)) { console.error(`PGlite not found at ${entry}`); process.exit(2); }
const { PGlite } = await import(pathToFileURL(entry).href);

const STUB = `
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth, public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
-- Supabase default privileges: new tables and functions are open to both roles.
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO anon, authenticated;
CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, role text NOT NULL DEFAULT 'user');
`;
const ID = (n) => `${String(n).repeat(8)}-${String(n).repeat(4)}-${String(n).repeat(4)}-${String(n).repeat(4)}-${String(n).repeat(12)}`;
const USER = ID(1), USER2 = ID(2), ADMIN = ID(3), ADMIN_NO_GRANT = ID(4), GRANTED = ID(5);

let pass = 0, fail = 0;
const ok = (cond, label) => { if (cond) pass++; else { fail++; console.log(`  FAIL  ${label}`); } };

const db = new PGlite();
await db.exec(STUB);
await db.exec(MIG('012_is_admin_self_only.sql'));
await db.exec(MIG('015_private_courses.sql'));
for (const [u, role] of [[USER, 'user'], [USER2, 'user'], [ADMIN, 'admin'], [ADMIN_NO_GRANT, 'admin'], [GRANTED, 'user']]) {
  await db.query('INSERT INTO auth.users VALUES ($1)', [u]);
  await db.query('INSERT INTO public.profiles VALUES ($1, $2)', [u, role]);
}
for (const c of ['limitless', 'sr-2026', 'other']) {
  await db.query(`INSERT INTO public.private_courses (id, title, subtitle, structure) VALUES ($1, 'T ' || $1, 'S', '[{"ord":1}]')`, [c]);
  for (const o of [1, 2]) await db.query(`INSERT INTO public.private_course_lessons (course_id, ord, stage_ord, module_ord, title) VALUES ($1, $2, 1, 1, 'L')`, [c, o]);
  await db.query('INSERT INTO public.private_course_access (course_id, user_id) VALUES ($1, $2)', [c, ADMIN]);
}
await db.query(`INSERT INTO public.private_course_access (course_id, user_id) VALUES ('limitless', $1)`, [GRANTED]);
await db.query(`INSERT INTO public.private_course_progress (user_id, course_id, ord) VALUES ($1, 'limitless', 1)`, [ADMIN]);

const SNAP = `SELECT
  (SELECT json_agg(json_build_array(id, title, subtitle, structure, created_at) ORDER BY id) FROM public.private_courses)::text c,
  (SELECT json_agg(l ORDER BY course_id, ord) FROM public.private_course_lessons l)::text l,
  (SELECT json_agg(a ORDER BY course_id, user_id) FROM public.private_course_access a)::text a,
  (SELECT json_agg(p ORDER BY course_id, ord) FROM public.private_course_progress p)::text p`;
const snap = async () => JSON.stringify((await db.query(SNAP)).rows[0]);
const before = await snap();
await db.exec(MIG('018_library.sql'));
ok(before === await snap(), 'existing courses, lessons, grants and progress are unchanged');

async function as(role, uid, sql, params = []) {
  await db.exec(`RESET ROLE; SELECT set_config('request.jwt.claim.sub', '${uid || ''}', false); SET ROLE ${role};`);
  try { const r = await db.query(sql, params); return { rows: r.rows, n: r.rows.length, affected: r.affectedRows }; }
  catch (e) { return { error: e.message, code: e.code }; }
  finally { await db.exec('RESET ROLE;'); }
}
const A = 'authenticated';
const courses = async (u) => (await as(A, u, 'SELECT id FROM public.private_courses ORDER BY id')).rows.map(r => r.id).join();
const lessons = async (u, c) => (await as(A, u, 'SELECT ord FROM public.private_course_lessons WHERE course_id = $1', [c])).n;
const save = (u, c, o, owner = u) => as(A, u, 'INSERT INTO public.private_course_progress (user_id, course_id, ord) VALUES ($1, $2, $3) ON CONFLICT (user_id, course_id, ord) DO NOTHING', [owner, c, o]);
const set = (role, u, c, v) => as(role, u, 'SELECT public.set_course_visibility($1, $2) v', [c, v]);

// ---- details
const rows = Object.fromEntries((await db.query('SELECT * FROM public.private_courses')).rows.map(r => [r.id, r]));
ok(Object.values(rows).every(r => r.visibility === 'private'), 'every existing course starts private');
ok(rows.limitless.kind === 'book' && rows.limitless.topic === 'למידה ומוח' && rows.limitless.author === "ג'ים קוויק", 'limitless details');
ok(rows['sr-2026'].kind === 'course' && rows['sr-2026'].topic === 'עסקים ומכירות', 'sr-2026 details');
ok(rows.other.topic === null, 'another course gets no details');
for (const [col, v] of [['kind', 'film'], ['visibility', 'all'], ['cover', 'https://x.y/z.png']]) {
  ok(await db.query(`UPDATE public.private_courses SET ${col} = $1 WHERE id = 'other'`, [v]).then(() => false, () => true), `${col} refuses ${v}`);
}

// ---- everything private
ok(await courses(USER) === '', 'private: an ordinary user sees no course');
ok(await courses(ADMIN_NO_GRANT) === '', 'private: an admin without a grant sees no course');
ok(await lessons(ADMIN_NO_GRANT, 'limitless') === 0, 'private: an admin without a grant sees no lesson');
ok(await courses(ADMIN) === 'limitless,other,sr-2026', 'private: the granted admin sees his courses');
ok(await courses(GRANTED) === 'limitless' && await lessons(GRANTED, 'limitless') === 2, 'private: a granted user sees that course only');
ok((await save(USER, 'limitless', 1)).code === '42501', 'private: an ordinary user cannot save progress');
ok(!(await save(GRANTED, 'limitless', 1)).error, 'private: a granted user can save progress');

// ---- who may switch
for (const [who, u] of [['user', USER], ['granted non-admin', GRANTED], ['admin without grant', ADMIN_NO_GRANT]]) {
  ok((await set(A, u, 'limitless', 'open')).code === '42501', `${who} cannot switch`);
}
const noCourse = await set(A, ADMIN, 'no-such-course', 'open'), noGrant = await set(A, ADMIN_NO_GRANT, 'limitless', 'open');
ok(noCourse.error === noGrant.error, 'the refusal does not tell whether a course exists');
ok(/permission denied/.test((await set('anon', '', 'limitless', 'open')).error || ''), 'anon cannot run the function');
ok(!!(await set(A, ADMIN, 'limitless', 'public')).error && !!(await set(A, ADMIN, 'limitless', null)).error, 'a bad value is refused');
ok(/permission denied/.test((await as(A, ADMIN, `UPDATE public.private_courses SET visibility = 'open'`)).error || ''), 'no direct update, not even for the admin');
ok(/permission denied/.test((await as(A, USER, 'INSERT INTO public.private_course_access VALUES ($1, $2)', ['limitless', USER])).error || ''), 'no user can grant himself access');
ok(await courses(USER) === '', 'still private after the refused attempts');

// ---- open
ok((await set(A, ADMIN, 'limitless', 'open')).rows?.[0].v === 'open', 'the granted admin opens a course');
for (const [who, u] of [['user', USER], ['admin without grant', ADMIN_NO_GRANT]]) {
  ok(await courses(u) === 'limitless', `open: ${who} sees only the open course`);
  ok(await lessons(u, 'limitless') === 2 && await lessons(u, 'sr-2026') === 0, `open: ${who} reads only the open lessons`);
}
for (const t of ['private_courses', 'private_course_lessons', 'private_course_progress', 'private_course_access']) {
  ok(/permission denied/.test((await as('anon', '', `SELECT * FROM public.${t}`)).error || ''), `open: anon still cannot read ${t}`);
}
ok(!(await save(USER, 'limitless', 1)).error && !(await save(USER2, 'limitless', 2)).error, 'open: users save own progress');
ok(!(await save(USER, 'limitless', 1)).error, 'open: saving twice is fine');
ok((await save(USER, 'limitless', 2, USER2)).code === '42501', 'open: a user cannot save for someone else');
ok((await save(USER, 'sr-2026', 1)).code === '42501', 'open: progress in a private course is still refused');
const mine = await as(A, USER, 'SELECT user_id, ord FROM public.private_course_progress');
ok(mine.n === 1 && mine.rows[0].user_id === USER, 'progress isolation: a user reads only his rows');
ok((await as(A, ADMIN, 'SELECT * FROM public.private_course_progress')).n === 1, 'progress isolation: also for the admin');
ok((await as(A, USER, 'DELETE FROM public.private_course_progress WHERE user_id = $1', [USER2])).affected === 0, 'a user cannot delete progress of another');
ok((await as(A, USER, 'SELECT * FROM public.private_course_access')).n === 0, 'open: grants stay hidden');

// ---- and back
ok((await set(A, ADMIN, 'limitless', 'private')).rows?.[0].v === 'private', 'the admin makes it private again');
ok(await courses(USER) === '' && await lessons(USER, 'limitless') === 0, 'closed: gone for the user');
ok((await save(USER, 'limitless', 2)).code === '42501', 'closed: no more saving');
ok(await courses(GRANTED) === 'limitless', 'closed: a granted user keeps it');
ok((await as(A, USER, 'SELECT * FROM public.private_course_progress')).n === 1, 'closed: saved progress is kept');

// ---- second run
await set(A, ADMIN, 'limitless', 'open');
await db.exec(`UPDATE public.private_courses SET topic = 'X' WHERE id = 'limitless'`);
const again = await db.exec(MIG('018_library.sql')).then(() => null, e => e);
const l2 = (await db.query(`SELECT topic, visibility FROM public.private_courses WHERE id = 'limitless'`)).rows[0];
ok(!again && l2.topic === 'X' && l2.visibility === 'open', `018 can run twice and keeps later edits ${again ? again.message : ''}`);
ok(MIG('018_library.sql').split('\n').filter(l => l.trim().startsWith('--')).every(l => /^[\x00-\x7f]*$/.test(l)), 'comments are ASCII-only');

// ---- 019: no course opens while the teacher's text is readable
const M19 = MIG('019_lock_open_switch.sql');
await db.exec(M19); await db.exec(M19);
const run = (sql) => db.query(sql).then(() => 'ok', e => e.code);
const text = (id, v) => run(`UPDATE public.private_course_lessons SET tutor_grounding = '${v}' WHERE course_id = '${id}'`);
await set(A, ADMIN, 'limitless', 'private');
ok(await text('limitless', 'plain') === 'ok', '019: plain text is fine in a private course');
ok((await set(A, ADMIN, 'limitless', 'open')).code === '55000', '019: the switch refuses to open it');
ok(await run(`UPDATE public.private_courses SET visibility = 'open' WHERE id = 'limitless'`) === '55000', '019: so does a direct update');
await text('limitless', 'enc1:AAAA');
ok((await set(A, ADMIN, 'limitless', 'open')).rows?.[0].v === 'open', '019: encrypted, it opens');
ok(await text('limitless', 'plain') === '55000', '019: an open course takes no plain text');
ok(await text('limitless', '') === 'ok', '019: empty text is fine');
ok((await set(A, ADMIN, 'limitless', 'private')).rows?.[0].v === 'private', '019: closing always works');

// ---- 022: "coming soon" keeps the card and closes the lessons
const M22 = MIG('022_course_soon.sql');
await db.exec(M22); await db.exec(M22);
await set(A, ADMIN, 'limitless', 'open');
const guest = async (sql) => (await as('anon', '', sql));
const soon = (v) => db.query(`UPDATE public.private_courses SET soon = ${v} WHERE id = 'limitless'`);
ok(await lessons(USER, 'limitless') === 2, '022: an open course that is not locked reads as before');
ok((await guest(`SELECT public.guest_first_lesson('limitless') j`)).rows[0].j?.lesson?.ord === 1, '022: a visitor still gets its first lesson');
await soon(true);
ok((await courses(USER)).includes('limitless'), '022: a locked course keeps its card');
ok(await lessons(USER, 'limitless') === 0, '022: its lessons are closed to a learner');
ok(await lessons(GRANTED, 'limitless') === 2 && await lessons(ADMIN, 'limitless') === 2, '022: a personal grant still reads them');
ok((await guest(`SELECT public.guest_first_lesson('limitless') j`)).rows[0].j === null, '022: a visitor gets no lesson');
const shelfRow = (await guest(`SELECT * FROM public.guest_open_shelf() WHERE id = 'limitless'`)).rows?.[0];
ok(shelfRow?.soon === true && shelfRow.hook === null, '022: the visitor shelf says it is locked and gives no lesson text');
ok(!!(await guest('SELECT * FROM public.private_course_lessons')).error, '022: the lessons table stays closed to visitors');
ok(!!(await as(A, ADMIN, `UPDATE public.private_courses SET soon = false`)).error, '022: nobody unlocks from the browser');
await soon(false);
ok(await lessons(USER, 'limitless') === 2, '022: unlocked, it reads again');

await db.close();
console.log(`passed: ${pass} · failed: ${fail}\nRESULT: ${fail ? 'FAIL' : 'PASS'}`);
process.exit(fail ? 1 : 0);
