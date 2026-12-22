/* limud.js: לימוד 10X למודול. Video -> model -> checklist -> practice with the
   AI teacher, all from the one distilled model the server returns (api/limud.js). */
(function () {
  'use strict';
  // YouTube ids of the 10X explainers. null = not made yet.
  var VIDEOS = { 0: 'NtUQxDmxbsQ', 1: 'vtxVQsFT9_8', 2: 'Q8v-fqKVXLA' };
  var PATHS = {
    habit: { icon: '🔁', title: 'צימוד הרגלים', desc: 'מלבישים דבר אחד קטן מהמודל על הרגל שכבר יש לך.' },
    roleplay: { icon: '🎬', title: 'סימולציה', desc: 'המורה משחק דמות, אתה מיישם את המודל בשיחה ומקבל פידבק.' },
    investigate: { icon: '🔍', title: 'חקירה והתמרה', desc: 'מביאים מקום שאתה תקוע בו ועוברים עליו שלב אחר שלב.' }
  };
  var idx = Number(new URLSearchParams(location.search).get('m'));
  if (!(idx in VIDEOS)) idx = 0;
  var view = document.getElementById('lmdView');
  var model = null, chat = null, busy = false, loading = false;
  var KEY = 'bwc_limud_v1_m' + idx;
  var store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
  store.checks = store.checks || {}; store.hits = store.hits || []; store.chats = store.chats || {};

  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function md(s) {
    return esc(s).split(/\n+/).map(function (l) {
      return '<p>' + l.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>') + '</p>';
    }).join('');
  }
  function $(s) { return view.querySelector(s); }

  async function call(payload) {
    var token = null;
    try { token = (await window.bwcSupabase.auth.getSession()).data.session.access_token; } catch (_) {}
    if (!token) return { status: 401, data: {} };
    var r = await fetch('/api/limud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(Object.assign({ moduleIdx: idx }, payload))
    });
    return { status: r.status, data: await r.json().catch(function () { return {}; }) };
  }

  function lessonLink(key) {
    var p = /^m(\d)-(\d)-(\d)$/.exec(key), d;
    try { d = MODULES[p[1]].weeks[p[2]].days[p[3]]; } catch (_) { return ''; }
    return d ? '<a href="../index.html?module=' + p[1] + '&week=' + p[2] + '&day=' + p[3] + '">לשיעור: ' + esc(d.title) + '</a>' : '';
  }

  function message(html) { view.innerHTML = '<section class="sbx-card sbx-gate">' + html + '</section>'; }

  async function load() {
    if (model || loading) return;
    if (window.bwcApi && !window.bwcApi.available) { message(window.bwcApi.unavailableHtml()); return; }
    loading = true;
    var r;
    try { r = await call({ action: 'model' }); } catch (_) { r = { status: 0, data: {} }; }
    loading = false;
    if (r.data.ok) { model = r.data.model; render(); return; }
    message(r.status === 401
      ? '<p>השיטה והמורה פתוחים למי שמחובר.</p><button type="button" class="sbx-btn sbx-btn--main" data-a="login">התחברות / הרשמה</button>'
      : '<p>לא הצלחתי לטעון את המודל. כדאי לנסות שוב.</p><button type="button" class="sbx-btn sbx-btn--main" data-a="reload">נסה שוב</button>');
  }

  function videoHtml() {
    var id = VIDEOS[idx];
    return '<div class="lmd-video">' + (id
      ? '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="סרטון לימוד 10X" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'
      : '<p><strong>הסרטון עוד לא מוכן.</strong><br>בינתיים אפשר לקרוא כאן את המודל ולתרגל עם המורה.</p>') + '</div>';
  }

  // Where the finished video differs from the course.
  function fixesHtml() {
    if (!VIDEOS[idx] || !model.videoFixes) return '';
    return '<details class="lmd-step"><summary>דיוקים לסרטון לפי הקורס</summary><div class="lmd-step__body"><ul class="lmd-tr">' +
      model.videoFixes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>';
  }

  function stepHtml(s) {
    var e = s.sourceExample;
    return '<details class="lmd-step"><summary><span class="lmd-n" data-n="' + s.n + '">' + s.n + '</span>' + esc(s.name) + '</summary><div class="lmd-step__body">' +
      '<p>' + esc(s.what) + '</p><p><strong>למה זה עובד:</strong> ' + esc(s.why) + '</p>' +
      (e ? '<div class="lmd-src"><strong>דוגמת מקור</strong><p>' + esc(e.text) + '</p>' + lessonLink(e.lessonKey) + '</div>' : '<p>אין דוגמה בתמלול.</p>') +
      '<p><strong>אותו שלב בתחומים אחרים (דוגמאות להמחשה):</strong></p><ul class="lmd-tr">' +
      s.transfers.map(function (t) { return '<li><strong>' + esc(t.domain) + ':</strong> ' + esc(t.example) + '</li>'; }).join('') + '</ul>' +
      '<p><strong>הטעות הנפוצה:</strong> ' + esc(s.mistake) + '</p></div></details>';
  }

  function render() {
    view.innerHTML =
      '<section class="sbx-card"><h2>1. הסרטון</h2>' + videoHtml() + fixesHtml() + '</section>' +
      '<section class="sbx-card"><h2>2. המודל: ' + esc(model.modelName) + '</h2><p class="lmd-sum">' + esc(model.modelSummary) + '</p>' + model.steps.map(stepHtml).join('') + '</section>' +
      '<section class="sbx-card"><h2>3. צ\'ק-ליסט</h2><p class="sbx-hint" id="lmdCount"></p><div class="lmd-bar"><i id="lmdBar"></i></div>' +
      model.checklist.map(function (c, i) {
        return '<label class="lmd-check"><input type="checkbox" data-c="' + i + '"' + (store.checks[i] ? ' checked' : '') + '><span>' + esc(c.q) + '</span></label>';
      }).join('') + '</section>' +
      '<section class="sbx-card" id="lmdPractice"></section>';
    paintChecks(); choosePath();
  }

  function paintChecks() {
    var t = model.checklist.length;
    var n = model.checklist.filter(function (_, i) { return store.checks[i]; }).length;
    $('#lmdCount').textContent = n + ' מתוך ' + t + ' סומנו';
    $('#lmdBar').style.inlineSize = (100 * n / t) + '%';
  }
  function paintHits() {
    view.querySelectorAll('[data-n]').forEach(function (el) {
      el.classList.toggle('is-hit', store.hits.indexOf(Number(el.dataset.n)) >= 0);
    });
  }
  function hitsHtml() {
    return '<ul class="lmd-hits" aria-label="שלבי המודל">' + model.steps.map(function (s) {
      return '<li data-n="' + s.n + '">' + s.n + '. ' + esc(s.name) + '</li>';
    }).join('') + '</ul>';
  }

  function choosePath() {
    chat = null;
    $('#lmdPractice').innerHTML = '<h2>4. תרגול עם המורה</h2><p class="sbx-hint">שלב נצבע אחרי שיישמת אותו בשיחה. באיזה נתיב ממשיכים?</p>' + hitsHtml() +
      '<div class="lmd-paths">' + Object.keys(PATHS).map(function (k) {
        return '<button type="button" class="lmd-path" data-path="' + k + '"><b>' + PATHS[k].icon + ' ' + PATHS[k].title + '</b><span>' + PATHS[k].desc + '</span></button>';
      }).join('') + '</div>';
    paintHits();
  }
  function chooseScenario() {
    $('#lmdPractice').innerHTML = '<h2>🎬 מול מי מתאמנים?</h2><div class="lmd-paths">' + model.practice.roleplay.map(function (r) {
      return '<button type="button" class="lmd-path" data-sc="' + esc(r.id) + '"><b>' + esc(r.role) + '</b><span>' + esc(r.situation) + '</span></button>';
    }).join('') + '</div><div class="sbx-actions"><button type="button" class="sbx-btn" data-a="paths">חזרה לנתיבים</button></div>';
  }

  function startChat(path, scId, fresh) {
    var sc = path === 'roleplay' ? model.practice.roleplay.find(function (r) { return r.id === scId; }) : null;
    var id = path + (scId ? ':' + scId : '');
    if (fresh || !store.chats[id]) store.chats[id] = { msgs: [], done: false };
    chat = { path: path, sc: sc, s: store.chats[id] };
    $('#lmdPractice').innerHTML = '<h2>' + PATHS[path].icon + ' ' + PATHS[path].title + '</h2>' +
      (sc ? '<p class="sbx-what">' + esc(sc.situation) + '</p>' : '') + hitsHtml() +
      '<div class="sbx-log" id="lmdLog" role="log" aria-live="polite" tabindex="0"></div>' +
      '<div class="sbx-inputrow" id="lmdRow"><textarea id="lmdTa" rows="2" maxlength="4000" aria-label="התשובה שלך" placeholder="התשובה שלך..."></textarea><button type="button" class="sbx-btn sbx-btn--main" data-a="send">שלח</button></div>' +
      '<div class="sbx-actions"><button type="button" class="sbx-btn" data-a="paths">לנתיב אחר</button><button type="button" class="sbx-btn" data-a="again">להתחיל מחדש</button></div>';
    chat.composer = window.bwcComposer ? window.bwcComposer.enhance($('#lmdTa'), { max: 4000, onSend: send, draftKey: KEY + '_' + id }) : null;
    paintHits(); paintLog();
  }

  function paintLog(msgs, extra) {
    var open = chat.sc ? '**' + chat.sc.role.split(/[,.(]/)[0].trim() + ':** ' + chat.sc.firstLine : model.practice[chat.path].question;
    var log = $('#lmdLog');
    log.innerHTML = '<div class="sbx-msg sbx-msg--ai">' + md(open) + '</div>' + (msgs || chat.s.msgs).map(function (m) {
      return m.role === 'user' ? '<div class="sbx-msg sbx-msg--me">' + esc(m.content) + '</div>' : '<div class="sbx-msg sbx-msg--ai">' + md(m.content) + '</div>';
    }).join('') + (extra || '') + (chat.s.done ? '<p class="sbx-done">התרגיל הושלם. אפשר לבחור נתיב אחר או להתחיל מחדש.</p>' : '');
    $('#lmdRow').hidden = !!chat.s.done;
    log.scrollTop = log.scrollHeight;
  }

  async function send() {
    var ta = $('#lmdTa'), text = ta ? ta.value.trim() : '';
    if (busy || !chat || !text) return;
    busy = true; ta.disabled = true;
    var me = chat;
    // Only an answered turn is stored, so a failed one can simply be sent again.
    var pending = me.s.msgs.concat([{ role: 'user', content: text }]);
    paintLog(pending, '<div class="sbx-typing"><span></span><span></span><span></span><span class="sbx-sr">המורה כותב</span></div>');
    var r;
    try { r = await call({ action: 'chat', path: me.path, scenario: me.sc && me.sc.id, history: pending }); } catch (_) { r = { status: 0, data: {} }; }
    busy = false;
    if (r.data.ok) {
      me.s.msgs = pending.concat([{ role: 'assistant', content: r.data.reply }]);
      me.s.done = r.data.done;
      r.data.steps.forEach(function (n) { if (store.hits.indexOf(n) < 0) store.hits.push(n); });
      save(); paintHits();
      if (me.composer && me.composer.clearDraft) me.composer.clearDraft();
    }
    if (chat !== me) return; // moved to another path meanwhile
    ta.disabled = false;
    if (r.data.ok) { ta.value = ''; paintLog(); ta.focus(); return; }
    paintLog(null, '<p class="sbx-error" role="alert">' + (
      r.status === 401 ? 'צריך להתחבר מחדש כדי להמשיך.'
        : r.data.reason === 'daily_cap' ? 'הגעת למכסת התרגול של היום. ממשיכים מחר.'
          : r.status === 429 ? 'יותר מדי הודעות ברצף. נסה שוב בעוד דקה.'
            : 'המורה לא ענה. מה שכתבת נשאר בתיבה, אפשר לשלוח שוב.') + '</p>');
  }

  view.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (busy && (b.dataset.a === 'again' || b.dataset.a === 'paths')) return;
    if (b.dataset.path === 'roleplay') return chooseScenario();
    if (b.dataset.path) return startChat(b.dataset.path);
    if (b.dataset.sc) return startChat('roleplay', b.dataset.sc);
    if (b.dataset.a === 'login') window.openLoginModal && window.openLoginModal();
    else if (b.dataset.a === 'reload') load();
    else if (b.dataset.a === 'paths') choosePath();
    else if (b.dataset.a === 'again') { startChat(chat.path, chat.sc && chat.sc.id, true); save(); }
    else if (b.dataset.a === 'send') send();
  });
  view.addEventListener('change', function (e) {
    if (e.target.dataset.c === undefined) return;
    store.checks[e.target.dataset.c] = e.target.checked; save(); paintChecks();
  });

  document.getElementById('lmdTitle').textContent = MODULES[idx].title;
  document.getElementById('lmdMods').innerHTML = Object.keys(VIDEOS).map(function (i) {
    return '<a class="sbx-pill" href="limud.html?m=' + i + '"' + (Number(i) === idx ? ' aria-current="page"' : '') + '>' + esc(MODULES[i].title) + '</a>';
  }).join('');
  window.addEventListener('bwc:auth-change', load);
  message('<p>טוען...</p>');
  load();
})();
