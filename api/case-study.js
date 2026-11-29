// מקרה בוחן לשיעור — a real, documented case study matched to ONE lesson.
//
// Hillel, 2026-11-29: "a feature based on each lesson: examine a case study
// tailored to the specific lesson with AI. Once you press the button the
// system searches for a case study related to the lesson and its topic."
//
// Two actions, one endpoint:
//   POST { action:'find', lessonKey, exclude?: string[] }
//     1. reads the lesson transcript (server side only, see api/_lib/kb.js)
//     2. asks Claude, with Anthropic's server-side web_search tool, to name
//        the lesson's core principle and find a REAL case (company / person /
//        brand) that demonstrates it or fails at it
//     3. returns { ok, case: { principle, title, subject, story, connection,
//        questions[], sources[] } }
//   POST { action:'feedback', lessonKey, caseData, answer }
//     reads the learner's analysis of the case and answers against the
//     lesson's principle. No web search, so it costs a fraction of 'find'.
//
// Truth rule: a case is only as good as its sources. The model is asked to
// list the URLs it used, and every URL is checked against the URLs the
// search tool actually returned in this call. A URL the model invented is
// dropped, and a case with zero verified sources is refused (422) rather
// than shown as fact.
//
// Auth: Supabase JWT. Guard: origin allowlist + 12 req/min/IP. Quota: a daily
// per-learner cap ('casestudy', CASESTUDY_DAILY_CAP, default 15) because each
// 'find' runs up to 5 web searches on Opus 5.5 on Hillel's key (~$0.20-0.35).

import { passesGuard, requireAuth } from './_lib/guard.js';
import { consume, CAPS } from './_lib/quota.js';
import { loadKb } from './_lib/kb.js';
import { callAI } from './_lib/providers.js';

const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || '';
// 2026-11-29, Hillel: quality over cost -> Opus 5.5 (the current Opus) with
// adaptive thinking. Thinking can't be disabled on it; depth is set by effort.
const MODEL = process.env.CASESTUDY_MODEL || 'claude-opus-5-5';
const EFFORT = process.env.CASESTUDY_EFFORT || 'high';
const MAX_SEARCHES = 5;
const LESSON_CHARS = 16000;       // transcript sample sent to the model
const FIND_TIMEOUT_MS = 170000;   // vercel.json maxDuration is 180s (was 90; raised for this search)
const MAX_CONTINUES = 2;          // pause_turn continuations of a long search turn
const MAX_EXCLUDE = 8;
const MAX_ANSWER_CHARS = 6000;

const LESSON_KEY_RE = /^(m[0-7]-\d{1,2}-\d{1,2}|s[0-6]-\d{1,2})$/;

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

// Long lessons (seminars reach 124k chars): take evenly spaced slices so the
// model sees the whole arc of the lesson, not only its opening minutes.
function sampleTranscript(text, budget) {
  const t = String(text || '');
  if (t.length <= budget) return t;
  const slices = 8;
  const size = Math.floor(budget / slices);
  const step = Math.floor((t.length - size) / (slices - 1));
  const out = [];
  for (let i = 0; i < slices; i++) out.push(t.slice(i * step, i * step + size));
  return out.join('\n[...]\n');
}

function cleanStr(v, max) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

function findSystem() {
  return [
    'אתה חוקר מקרי בוחן לקורס העסקי "עסק ללא מתחרים" של צביקה ותמר.',
    'תקבל תמלול של שיעור אחד. המשימה שלך:',
    '1. לזהות את העיקרון המרכזי והספציפי שהשיעור מלמד (לא נושא כללי כמו "שיווק", אלא הרעיון המדויק של השיעור הזה).',
    '2. לחפש ברשת, בכלי החיפוש, מקרה אמיתי ומתועד של חברה, מותג או אדם שמדגים את העיקרון הזה בפועל, בהצלחה או בכישלון.',
    '',
    'חוקים מחייבים:',
    '- המקרה חייב להיות אמיתי ולהופיע במקורות שמצאת בחיפוש. אסור להמציא מקרה, שם, מספר או ציטוט.',
    '- כל עובדה בסיפור (שנה, מספרים, מהלכים) חייבת להופיע במקורות. אם אין לך מספר מדויק, אל תכתוב מספר.',
    '- העדף מקרה מוכר פחות על פני הדוגמאות השחוקות (אפל, סטארבקס, טסלה), אלא אם הוא באמת המקרה המדויק לעיקרון.',
    '- מקרה ישראלי מתאים במיוחד אם יש כזה מתועד היטב.',
    '- אל תייחס דברים לרם: הוא לא מרצה בקורס. כשאתה מתייחס לשיעור, כתוב "בשיעור".',
    '',
    'פורמט התשובה: כתוב בעברית פשוטה וזורמת. בסוף הכל החזר בלוק JSON אחד בלבד, עטוף בתגיות <case> ו-</case>, במבנה:',
    '{"principle":"העיקרון של השיעור במשפט אחד","title":"כותרת קצרה למקרה","subject":"שם החברה או האדם, ושנה אם ידועה","story":"הסיפור, 3 עד 5 פסקאות קצרות, מופרדות ב-\\n\\n","connection":"איך המקרה מדגים את העיקרון של השיעור, 2 עד 3 משפטים","questions":["שאלה לניתוח 1","שאלה 2","שאלה 3"],"sources":[{"title":"שם המקור","url":"https://..."}]}',
    'ב-sources שים רק כתובות שהופיעו בתוצאות החיפוש שלך.',
  ].join('\n');
}

// One Anthropic call with the server-side web_search tool. Returns the final
// text and every URL the search tool returned, for verification.
async function searchCase(lessonTitle, transcript, exclude) {
  const user = [
    `השיעור: "${lessonTitle}"`,
    exclude.length ? `אל תחזיר אף אחד מהמקרים האלה, הלומד כבר ראה אותם: ${exclude.join(' | ')}` : '',
    '',
    'תמלול השיעור:',
    transcript,
  ].filter(Boolean).join('\n');

  const deadline = Date.now() + FIND_TIMEOUT_MS;
  const messages = [{ role: 'user', content: user }];
  const blocks = [];
  let data = null;
  // A server-tool turn can come back as pause_turn: send the assistant content
  // back unchanged and the API resumes where it stopped.
  for (let round = 0; round <= MAX_CONTINUES; round++) {
    const left = deadline - Date.now();
    if (left < 15000) break;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), left);
    let res;
    try {
      res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: ctl.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_KEY,
          'anthropic-version': '2023-06-01',
          // If a safety classifier declines, the API retries on a fallback model.
          'anthropic-beta': 'server-side-fallback-2026-07-01',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 16000,
          output_config: { effort: EFFORT },
          fallbacks: 'default',
          system: findSystem(),
          messages,
          tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: MAX_SEARCHES }],
        }),
      });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      console.error(`[case-study] anthropic ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return null;
    }
    data = await res.json();
    const content = Array.isArray(data?.content) ? data.content : [];
    blocks.push(...content);
    if (data.stop_reason === 'refusal') {
      console.error('[case-study] refusal', JSON.stringify(data.stop_details || {}));
      return null;
    }
    if (data.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content });
  }
  if (!data) return null;
  const seen = new Set();
  for (const b of blocks) {
    if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) {
      for (const r of b.content) if (r && r.url) seen.add(r.url);
    }
    if (b.type === 'text' && Array.isArray(b.citations)) {
      for (const c of b.citations) if (c && c.url) seen.add(c.url);
    }
  }
  const text = blocks.filter(b => b.type === 'text').map(b => b.text).join('');
  console.log(`[case-study] model=${data?.model || MODEL} effort=${EFFORT} stop=${data?.stop_reason} searches=${data?.usage?.server_tool_use?.web_search_requests ?? '?'} in=${data?.usage?.input_tokens} out=${data?.usage?.output_tokens} urls=${seen.size}`);
  return { text, seen };
}

function parseCase(text, seen) {
  const m = /<case>([\s\S]*?)<\/case>/.exec(text || '');
  if (!m) return null;
  let raw;
  try { raw = JSON.parse(m[1].trim()); } catch { return null; }
  const norm = (u) => String(u || '').replace(/[#?].*$/, '').replace(/\/$/, '');
  const seenNorm = new Set([...seen].map(norm));
  const sources = (Array.isArray(raw.sources) ? raw.sources : [])
    .map(s => ({ title: cleanStr(s && s.title, 160), url: cleanStr(s && s.url, 600) }))
    .filter(s => /^https?:\/\//.test(s.url) && (seen.has(s.url) || seenNorm.has(norm(s.url))))
    .filter((s, i, arr) => arr.findIndex(o => o.url === s.url) === i)
    .slice(0, 5);
  const c = {
    principle: cleanStr(raw.principle, 400),
    title: cleanStr(raw.title, 160),
    subject: cleanStr(raw.subject, 160),
    story: cleanStr(raw.story, 5000),
    connection: cleanStr(raw.connection, 1200),
    questions: (Array.isArray(raw.questions) ? raw.questions : []).map(q => cleanStr(q, 400)).filter(Boolean).slice(0, 4),
    sources,
  };
  if (!c.title || !c.story) return null;
  return c;
}

async function doFind(res, lessonKey, lesson, body) {
  if (!ANTHROPIC_KEY) {
    res.status(503).json({ ok: false, reason: 'search_unavailable' });
    return;
  }
  const exclude = (Array.isArray(body.exclude) ? body.exclude : [])
    .map(e => cleanStr(e, 120)).filter(Boolean).slice(0, MAX_EXCLUDE);
  const out = await searchCase(lesson.title || lessonKey, sampleTranscript(lesson.text, LESSON_CHARS), exclude)
    .catch(err => { console.error('[case-study] find failed', err.message); return null; });
  if (!out || !out.text) {
    res.status(503).json({ ok: false, reason: 'search_failed' });
    return;
  }
  const c = parseCase(out.text, out.seen);
  if (!c) {
    res.status(502).json({ ok: false, reason: 'bad_model_output' });
    return;
  }
  if (!c.sources.length) {
    // No verifiable source: don't present an unchecked story as a real case.
    res.status(422).json({ ok: false, reason: 'no_verified_source' });
    return;
  }
  res.status(200).json({ ok: true, case: c });
}

async function doFeedback(res, lessonKey, lesson, body) {
  const cd = body.caseData && typeof body.caseData === 'object' ? body.caseData : {};
  const answer = cleanStr(body.answer, MAX_ANSWER_CHARS);
  if (!answer) {
    res.status(400).json({ ok: false, reason: 'bad_answer' });
    return;
  }
  const questions = (Array.isArray(cd.questions) ? cd.questions : []).map(q => cleanStr(q, 400)).filter(Boolean).slice(0, 4);
  const system = [
    'אתה מנחה בקורס "עסק ללא מתחרים". הלומד קרא מקרה בוחן אמיתי וכתב ניתוח שלו.',
    'תן לו משוב קצר, חם וענייני בעברית פשוטה, בשלושה חלקים:',
    '1. מה הוא תפס נכון, עם ציטוט קצר מהניתוח שלו.',
    '2. מה הוא פספס, בהשוואה לעיקרון של השיעור כפי שמופיע בתמלול.',
    '3. שאלה אחת שמחברת את המקרה לעסק שלו עצמו.',
    'נשען רק על התמלול ועל המקרה שלמטה. אל תוסיף עובדות חדשות על המקרה. אל תייחס דברים לרם, כתוב "בשיעור".',
    'עד 220 מילים. בלי כותרות markdown.',
    '',
    `השיעור: "${lesson.title || lessonKey}"`,
    `העיקרון: ${cleanStr(cd.principle, 400)}`,
    `המקרה: ${cleanStr(cd.title, 160)} (${cleanStr(cd.subject, 160)})`,
    cleanStr(cd.story, 5000),
    `החיבור לשיעור: ${cleanStr(cd.connection, 1200)}`,
    questions.length ? `שאלות הניתוח: ${questions.join(' / ')}` : '',
    '',
    'קטע מתמלול השיעור:',
    sampleTranscript(lesson.text, 9000),
  ].filter(Boolean).join('\n');
  const result = await callAI(system, answer, { model: MODEL, maxTokens: 4000, budgetMs: 80000 });
  if (!result || !result.text) {
    res.status(503).json({ ok: false, reason: 'all_providers_failed' });
    return;
  }
  res.status(200).json({ ok: true, feedback: result.text.trim() });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, reason: 'method_not_allowed' });
    return;
  }
  if (!passesGuard(req, res)) return;
  const userId = await requireAuth(req, res);
  if (!userId) return;

  const body = await readJsonBody(req);
  const { lessonKey } = body;
  const action = body.action === 'feedback' ? 'feedback' : 'find';
  if (!lessonKey || !LESSON_KEY_RE.test(lessonKey)) {
    res.status(400).json({ ok: false, reason: 'bad_lesson_key' });
    return;
  }
  const lesson = loadKb(lessonKey);
  if (!lesson || !String(lesson.text || '').trim()) {
    res.status(404).json({ ok: false, reason: 'transcript_unavailable' });
    return;
  }

  const quota = await consume(req, userId, 'casestudy');
  if (!quota.ok) {
    res.status(429).json({ ok: false, reason: 'daily_cap', cap: CAPS.casestudy });
    return;
  }

  if (action === 'feedback') return doFeedback(res, lessonKey, lesson, body);
  return doFind(res, lessonKey, lesson, body);
}
