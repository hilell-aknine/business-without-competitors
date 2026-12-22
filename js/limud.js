/* limud.js: תרגול 10X of a module, shown in the main area of course.html.
   Video -> model -> checklist -> practice with the AI teacher, all from the one
   distilled model the server returns (api/limud.js). The model, checklist and
   practice are drawn by js/limud-core.js.

   window.bwcLimudModule
     has(moduleIdx)            is there a 10X practice for this module
     open(container, moduleIdx) shows it in the container
     close()                    takes it off the page (this also stops the video) */
(function () {
  'use strict';
  // YouTube ids of the 10X explainers. null = not made yet.
  var VIDEOS = { 0: '8oGJ93YeZ6M', 1: 'vtxVQsFT9_8', 2: 'Q8v-fqKVXLA' };
  var STORE_KEY = 'bwc_limud_v1_m';   // + module index. Learners' saved progress: do not rename.
  var pages = {};                     // moduleIdx -> { el, model, loading }, kept so an open chat survives closing
  var host = null, idx = -1;
  var esc = window.bwcLimud.esc;

  async function call(moduleIdx, payload) {
    var token = null;
    try { token = (await window.bwcSupabase.auth.getSession()).data.session.access_token; } catch (_) {}
    if (!token) return { status: 401, data: {} };
    var r = await fetch('/api/limud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify(Object.assign({ moduleIdx: moduleIdx }, payload))
    });
    return { status: r.status, data: await r.json().catch(function () { return {}; }) };
  }

  function lessonLink(key) {
    var p = /^m(\d)-(\d)-(\d)$/.exec(key), d;
    try { d = MODULES[p[1]].weeks[p[2]].days[p[3]]; } catch (_) { return ''; }
    return d ? '<a href="course.html?module=' + p[1] + '&week=' + p[2] + '&day=' + p[3] + '">לשיעור: ' + esc(d.title) + '</a>' : '';
  }

  function message(page, html) { page.el.innerHTML = '<section class="sbx-card sbx-gate">' + html + '</section>'; }

  async function load(i) {
    var page = pages[i];
    if (page.model || page.loading) return;
    if (window.bwcApi && !window.bwcApi.available) { message(page, window.bwcApi.unavailableHtml()); return; }
    page.loading = true;
    var r;
    try { r = await call(i, { action: 'model' }); } catch (_) { r = { status: 0, data: {} }; }
    page.loading = false;
    if (r.data.ok) { page.model = r.data.model; render(i); return; }
    message(page, r.status === 401
      ? '<p>השיטה והמורה פתוחים למי שמחובר.</p><button type="button" class="sbx-btn sbx-btn--main" data-a="login">התחברות / הרשמה</button>'
      : '<p>לא הצלחתי לטעון את המודל. כדאי לנסות שוב.</p><button type="button" class="sbx-btn sbx-btn--main" data-a="reload">נסה שוב</button>');
  }

  function videoHtml(i) {
    var id = VIDEOS[i];
    return '<div class="lmd-video">' + (id
      ? '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="סרטון לימוד 10X" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'
      : '<p><strong>הסרטון עוד לא מוכן.</strong><br>בינתיים אפשר לקרוא כאן את המודל ולתרגל עם המורה.</p>') + '</div>';
  }

  // Where the finished video differs from the course.
  function fixesHtml(i, model) {
    if (!VIDEOS[i] || !model.videoFixes) return '';
    return '<details class="lmd-step"><summary>דיוקים לסרטון לפי הקורס</summary><div class="lmd-step__body"><ul class="lmd-tr">' +
      model.videoFixes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>';
  }

  function render(i) {
    var page = pages[i];
    window.bwcLimud.mount({
      view: page.el, model: page.model, call: call.bind(null, i), storeKey: STORE_KEY + i,
      before: '<section class="sbx-card"><h2>1. הסרטון</h2>' + videoHtml(i) + fixesHtml(i, page.model) + '</section>',
      firstNumber: 2, exampleLink: function (e) { return lessonLink(e.lessonKey); }, noExample: 'אין דוגמה בתמלול.'
    });
  }

  function open(container, i) {
    host = container; idx = i;
    if (!pages[i]) {
      var el = document.createElement('div');
      el.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.a === 'login') window.openLoginModal && window.openLoginModal();
        else if (b.dataset.a === 'reload') load(i);
      });
      pages[i] = { el: el, model: null, loading: false };
      message(pages[i], '<p>טוען...</p>');
    }
    host.replaceChildren(pages[i].el);
    load(i);
  }

  function close() { if (host) host.replaceChildren(); idx = -1; }

  window.addEventListener('bwc:auth-change', function () { if (idx >= 0) load(idx); });
  window.bwcLimudModule = Object.freeze({ has: function (i) { return i in VIDEOS; }, open: open, close: close });
})();
