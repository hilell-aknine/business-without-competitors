/* limud-core.js: the practice part of לימוד 10X, shared by js/limud.js (a module, in course.html)
   and js/private-course.js (a practice lesson in a private course). It draws the
   model and its steps, the checklist, and the three practice paths with the AI
   teacher. Extracted from js/limud.js on 2026-12-22. Holds no course content.

   bwcLimud.mount({ view, model, call, storeKey, before, firstNumber, exampleLink, noExample, showProblem })
     view         an element this call owns (one mount per element)
     model        the public model ('model' action of api/limud.js)
     call         async (payload) -> { status, data }, the request to api/limud.js
     storeKey     localStorage key for checks, practised steps and chats
     before       optional HTML placed above the model
     firstNumber  number of the model's heading
     exampleLink  optional (sourceExample) -> HTML link; noExample: text for a step without one
     showProblem  also show the problem the model solves */
(function () {
  'use strict';
  var PATHS = {
    habit: { icon: '🔁', title: 'צימוד הרגלים', desc: 'מלבישים דבר אחד קטן מהמודל על הרגל שכבר יש לך.' },
    roleplay: { icon: '🎬', title: 'סימולציה', desc: 'המורה משחק דמות, אתה מיישם את המודל בשיחה ומקבל פידבק.' },
    investigate: { icon: '🔍', title: 'חקירה והתמרה', desc: 'מביאים מקום שאתה תקוע בו ועוברים עליו שלב אחר שלב.' }
  };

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

  function mount(opts) {
    var view = opts.view, model = opts.model, call = opts.call, KEY = opts.storeKey;
    var first = opts.firstNumber || 1;
    var chat = null, busy = false, store = {};
    try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
    store.checks = store.checks || {}; store.hits = store.hits || []; store.chats = store.chats || {};

    function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) {} }
    function $(s) { return view.querySelector(s); }

    function stepHtml(s) {
      var e = s.sourceExample;
      return '<details class="lmd-step"><summary><span class="lmd-n" data-n="' + s.n + '">' + s.n + '</span>' + esc(s.name) + '</summary><div class="lmd-step__body">' +
        '<p>' + esc(s.what) + '</p><p><strong>למה זה עובד:</strong> ' + esc(s.why) + '</p>' +
        (e ? '<div class="lmd-src"><strong>דוגמת מקור</strong><p>' + esc(e.text) + '</p>' + (opts.exampleLink ? opts.exampleLink(e) : '') + '</div>' : (opts.noExample ? '<p>' + opts.noExample + '</p>' : '')) +
        '<p><strong>אותו שלב בתחומים אחרים (דוגמאות להמחשה):</strong></p><ul class="lmd-tr">' +
        s.transfers.map(function (t) { return '<li><strong>' + esc(t.domain) + ':</strong> ' + esc(t.example) + '</li>'; }).join('') + '</ul>' +
        '<p><strong>הטעות הנפוצה:</strong> ' + esc(s.mistake) + '</p></div></details>';
    }

    function render() {
      view.innerHTML = (opts.before || '') +
        '<section class="sbx-card"><h2>' + first + '. המודל: ' + esc(model.modelName) + '</h2><p class="lmd-sum">' + esc(model.modelSummary) + '</p>' +
        (opts.showProblem && model.problem ? '<p class="lmd-sum"><strong>מה זה פותר:</strong> ' + esc(model.problem) + '</p>' : '') +
        model.steps.map(stepHtml).join('') + '</section>' +
        '<section class="sbx-card"><h2>' + (first + 1) + '. צ\'ק-ליסט</h2><p class="sbx-hint" id="lmdCount"></p><div class="lmd-bar"><i id="lmdBar"></i></div>' +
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
      $('#lmdPractice').innerHTML = '<h2>' + (first + 2) + '. תרגול עם המורה</h2><p class="sbx-hint">שלב נצבע אחרי שיישמת אותו בשיחה. באיזה נתיב ממשיכים?</p>' + hitsHtml() +
        '<div class="lmd-paths">' + Object.keys(PATHS).map(function (k) {
          return '<button type="button" class="lmd-path" data-path="' + k + '"><b>' + '<span class="lmd-ico">' + PATHS[k].icon + ' </span>' + PATHS[k].title + '</b><span>' + PATHS[k].desc + '</span></button>';
        }).join('') + '</div>';
      paintHits();
    }
    function chooseScenario() {
      $('#lmdPractice').innerHTML = '<h2><span class="lmd-ico">🎬 </span>מול מי מתאמנים?</h2><div class="lmd-paths">' + model.practice.roleplay.map(function (r) {
        return '<button type="button" class="lmd-path" data-sc="' + esc(r.id) + '"><b>' + esc(r.role) + '</b><span>' + esc(r.situation) + '</span></button>';
      }).join('') + '</div><div class="sbx-actions"><button type="button" class="sbx-btn" data-a="paths">חזרה לנתיבים</button></div>';
    }

    function startChat(path, scId, fresh) {
      var sc = path === 'roleplay' ? model.practice.roleplay.find(function (r) { return r.id === scId; }) : null;
      var id = path + (scId ? ':' + scId : '');
      if (fresh || !store.chats[id]) store.chats[id] = { msgs: [], done: false };
      chat = { path: path, sc: sc, s: store.chats[id] };
      $('#lmdPractice').innerHTML = '<h2>' + '<span class="lmd-ico">' + PATHS[path].icon + ' </span>' + PATHS[path].title + '</h2>' +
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
      if (b.dataset.a === 'paths') choosePath();
      else if (b.dataset.a === 'again') { startChat(chat.path, chat.sc && chat.sc.id, true); save(); }
      else if (b.dataset.a === 'send') send();
    });
    view.addEventListener('change', function (e) {
      if (e.target.dataset.c === undefined) return;
      store.checks[e.target.dataset.c] = e.target.checked; save(); paintChecks();
    });

    render();
  }

  window.bwcLimud = Object.freeze({ mount: mount, esc: esc });
})();
