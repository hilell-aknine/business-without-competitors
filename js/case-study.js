/* ==============================================================
   case-study.js — טאב "מקרה בוחן" בדף השיעור
   עסק ללא מתחרים · Vanilla JS, בלי פריימוורק, בלי שלב בנייה

   מה זה פותר (2026-11-29, בקשת הלל):
     "פיצ'ר שיהיה מבוסס על כל שיעור: לבחון מקרה בוחן מותאם לשיעור
      הספציפי עם AI. ברגע שלוחצים על הכפתור המערכת מחפשת מקרה בוחן
      שקשור לשיעור ולנושא הספציפי."

   זרימה:
     1. כפתור "מצא לי מקרה בוחן" → /api/case-study (action:find).
        השרת קורא את תמלול השיעור, מחפש ברשת מקרה אמיתי ומחזיר אותו
        עם מקורות שאומתו מול תוצאות החיפוש.
     2. הלומד קורא, עונה על שאלות הניתוח, ושולח → action:feedback.
     3. "מקרה אחר" מחפש שוב ומדלג על מקרים שכבר הוצגו.
   המקרה האחרון נשמר ב-localStorage לכל שיעור, כדי שחזרה לטאב לא
   תשרוף חיפוש נוסף מהמכסה היומית.

   ממשק: window.LessonCaseStudy.render(paneEl, lessonKey)
   נקרא מ-js/lesson-tabs.js בכניסה לטאב ובהחלפת שיעור כשהוא פתוח.
   ============================================================== */

(function () {
  'use strict';

  var STORE = 'bwc_case_';
  var current = { pane: null, key: null, busy: false };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function paras(s) {
    return String(s || '').split(/\n{2,}|\n/).filter(function (p) { return p.trim(); })
      .map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
  }

  function load(key) {
    try { return JSON.parse(localStorage.getItem(STORE + key) || 'null'); } catch (e) { return null; }
  }
  function save(key, entry) {
    try { localStorage.setItem(STORE + key, JSON.stringify(entry)); } catch (e) { /* מכסה מלאה, לא קריטי */ }
  }

  function waitForClient(ms) {
    return new Promise(function (resolve) {
      var waited = 0;
      (function tick() {
        if (window.bwcSupabase) return resolve(window.bwcSupabase);
        if (waited >= ms) return resolve(null);
        waited += 100;
        setTimeout(tick, 100);
      })();
    });
  }

  async function authToken() {
    if (!(await waitForClient(8000))) return null;
    try {
      var r = await window.bwcSupabase.auth.getSession();
      return (r && r.data && r.data.session && r.data.session.access_token) || null;
    } catch (e) { return null; }
  }

  async function call(payload) {
    var token = await authToken();
    if (!token) return { status: 401, data: {} };
    var res = await fetch('/api/case-study', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify(payload)
    });
    var data = await res.json().catch(function () { return {}; });
    return { status: res.status, data: data };
  }

  function errorText(status, reason) {
    if (status === 401) return 'צריך להתחבר כדי להשתמש במקרה הבוחן.';
    if (status === 429 && reason === 'daily_cap') return 'הגעת למכסה היומית של מקרי בוחן. אפשר לחזור מחר.';
    if (status === 429) return 'יותר מדי בקשות ברצף. נסו שוב בעוד דקה.';
    if (reason === 'transcript_unavailable') return 'לשיעור הזה עוד אין תמלול, ולכן אין ממה לבנות מקרה בוחן.';
    if (reason === 'no_verified_source') return 'החיפוש לא מצא מקרה עם מקור שאפשר לאמת. נסו שוב, זה לרוב מצליח בניסיון השני.';
    return 'משהו השתבש בחיפוש. נסו שוב בעוד רגע.';
  }

  function blank(icon, title, text, extra) {
    return '<div class="lt-blank">' +
      '<div class="lt-blank__icon" aria-hidden="true"><i class="' + icon + '"></i></div>' +
      '<h3 class="lt-blank__title">' + title + '</h3>' +
      (text ? '<p class="lt-blank__text">' + text + '</p>' : '') +
      (extra || '') + '</div>';
  }

  function findBtn(label) {
    return '<button type="button" class="btn btn--gold cs__find" data-action="find">' +
      '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> <span>' + label + '</span></button>';
  }

  /* ---------- מצבים ---------- */

  function renderStart(pane) {
    pane.innerHTML = blank(
      'fa-solid fa-briefcase',
      'מקרה בוחן מהעולם האמיתי',
      'לחצו, והמערכת תזהה את העיקרון של השיעור הזה ותחפש ברשת חברה או אדם אמיתיים שהדגימו אותו, בהצלחה או בכישלון. אחר כך תנתחו את המקרה ותקבלו משוב.',
      findBtn('מצא לי מקרה בוחן') +
      '<p class="cs__error" role="alert" hidden></p>'
    );
  }

  function renderLoading(pane) {
    pane.innerHTML = '<div class="cs__loading" role="status">' +
      '<i class="fa-solid fa-circle-notch" aria-hidden="true"></i>' +
      '<span>מחפש וקורא מקורות כדי למצוא מקרה אמיתי שמתאים לשיעור… זה לוקח בערך דקה</span></div>';
  }

  function renderCase(pane, entry) {
    var c = entry.case;
    var qs = (c.questions || []).map(function (q, i) {
      return '<li>' + esc(q) + '</li>';
    }).join('');
    var src = (c.sources || []).map(function (s) {
      return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' +
        esc(s.title || s.url) + '</a></li>';
    }).join('');

    pane.innerHTML = '' +
      '<article class="cs">' +
        '<div class="cs__principle"><span class="cs__label">העיקרון של השיעור</span>' + esc(c.principle) + '</div>' +
        '<header class="cs__head">' +
          '<h3 class="cs__title">' + esc(c.title) + '</h3>' +
          (c.subject ? '<p class="cs__subject">' + esc(c.subject) + '</p>' : '') +
        '</header>' +
        '<div class="cs__story">' + paras(c.story) + '</div>' +
        (c.connection ? '<div class="cs__connection"><span class="cs__label">החיבור לשיעור</span>' + paras(c.connection) + '</div>' : '') +
        (src ? '<details class="cs__sources"><summary>מקורות (' + c.sources.length + ')</summary><ul>' + src + '</ul></details>' : '') +
        '<section class="cs__task">' +
          '<h4 class="cs__task-title">עכשיו תורכם לנתח</h4>' +
          (qs ? '<ol class="cs__questions">' + qs + '</ol>' : '') +
          '<label class="cs__answer-label" for="csAnswer">הניתוח שלכם</label>' +
          '<textarea id="csAnswer" class="cs__answer" rows="6" maxlength="6000" placeholder="כתבו כאן את התשובות שלכם…">' + esc(entry.answer || '') + '</textarea>' +
          '<div class="cs__actions">' +
            '<button type="button" class="btn btn--gold" data-action="feedback"><i class="fa-solid fa-comment-dots" aria-hidden="true"></i> <span>קבלו משוב</span></button>' +
            '<button type="button" class="btn btn--clear" data-action="find"><i class="fa-solid fa-rotate" aria-hidden="true"></i> <span>מקרה אחר</span></button>' +
          '</div>' +
          '<p class="cs__error" role="alert" hidden></p>' +
          '<div class="cs__feedback" aria-live="polite"' + (entry.feedback ? '' : ' hidden') + '>' +
            (entry.feedback ? paras(entry.feedback) : '') + '</div>' +
        '</section>' +
        '<p class="cs__note">המקרה נמצא בחיפוש ברשת ונכתב על ידי AI. כדאי לבדוק פרטים במקורות.</p>' +
      '</article>';

    var ta = pane.querySelector('.cs__answer');
    ta.addEventListener('input', function () {
      entry.answer = ta.value;
      save(current.key, entry);
    });
  }

  function showError(pane, msg) {
    var el = pane.querySelector('.cs__error');
    if (!el) { renderStart(pane); el = pane.querySelector('.cs__error'); }
    el.textContent = msg;
    el.hidden = false;
  }

  /* ---------- פעולות ---------- */

  async function find() {
    var pane = current.pane, key = current.key;
    if (current.busy || !key) return;
    current.busy = true;
    var prev = load(key);
    var seen = (prev && prev.seen) || [];
    renderLoading(pane);
    try {
      var r = await call({ action: 'find', lessonKey: key, exclude: seen });
      if (current.key !== key) return;  // הלומד עבר שיעור באמצע
      if (r.status !== 200 || !r.data.ok) {
        if (prev && prev.case) renderCase(pane, prev); else renderStart(pane);
        showError(pane, errorText(r.status, r.data.reason));
        return;
      }
      var label = r.data.case.subject || r.data.case.title;
      var entry = { case: r.data.case, seen: seen.concat([label]).slice(-8), answer: '', feedback: '' };
      save(key, entry);
      renderCase(pane, entry);
    } catch (e) {
      if (current.key === key) { renderStart(pane); showError(pane, errorText(0)); }
    } finally {
      current.busy = false;
    }
  }

  async function feedback(btn) {
    var pane = current.pane, key = current.key;
    var entry = load(key);
    var ta = pane.querySelector('.cs__answer');
    if (!entry || !ta) return;
    var answer = ta.value.trim();
    if (answer.length < 15) { showError(pane, 'כתבו קודם ניתוח, אפילו כמה משפטים.'); ta.focus(); return; }
    if (current.busy) return;
    current.busy = true;
    var label = btn.querySelector('span');
    btn.disabled = true; label.textContent = 'קורא את הניתוח…';
    pane.querySelector('.cs__error').hidden = true;
    try {
      var r = await call({ action: 'feedback', lessonKey: key, caseData: entry.case, answer: answer });
      if (current.key !== key) return;
      if (r.status !== 200 || !r.data.ok) { showError(pane, errorText(r.status, r.data.reason)); return; }
      entry.answer = answer; entry.feedback = r.data.feedback;
      save(key, entry);
      var box = pane.querySelector('.cs__feedback');
      box.innerHTML = paras(entry.feedback);
      box.hidden = false;
    } catch (e) {
      showError(pane, errorText(0));
    } finally {
      current.busy = false;
      btn.disabled = false; label.textContent = 'קבלו משוב';
    }
  }

  function wire(pane) {
    if (pane.__csWired) return;
    pane.__csWired = true;
    pane.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn || !pane.contains(btn)) return;
      if (btn.dataset.action === 'find') find();
      if (btn.dataset.action === 'feedback') feedback(btn);
    });
  }

  function render(pane, key) {
    if (!pane) return;
    wire(pane);
    if (window.bwcApi && !window.bwcApi.available) { pane.innerHTML = window.bwcApi.unavailableHtml(); return; }
    if (!key) {
      pane.innerHTML = blank('fa-solid fa-briefcase', 'בחרו שיעור', 'מקרה הבוחן נבנה מהשיעור שפתוח. בחרו שיעור מהתפריט בצד.');
      return;
    }
    if (current.key === key && current.pane === pane && current.busy) return;
    current.pane = pane; current.key = key;
    var entry = load(key);
    if (entry && entry.case) renderCase(pane, entry); else renderStart(pane);
  }

  window.LessonCaseStudy = { render: render };
})();
