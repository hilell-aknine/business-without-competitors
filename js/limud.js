/* limud.js: לימוד 10X למודול. Video -> model -> checklist -> practice with the
   AI teacher, all from the one distilled model the server returns (api/limud.js).
   The model, checklist and practice are drawn by js/limud-core.js. */
(function () {
  'use strict';
  // YouTube ids of the 10X explainers. null = not made yet.
  var VIDEOS = { 0: 'NtUQxDmxbsQ', 1: 'vtxVQsFT9_8', 2: 'Q8v-fqKVXLA' };
  var idx = Number(new URLSearchParams(location.search).get('m'));
  if (!(idx in VIDEOS)) idx = 0;
  var view = document.getElementById('lmdView');
  var model = null, loading = false;
  var esc = window.bwcLimud.esc;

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

  function render() {
    window.bwcLimud.mount({
      view: view, model: model, call: call, storeKey: 'bwc_limud_v1_m' + idx,
      before: '<section class="sbx-card"><h2>1. הסרטון</h2>' + videoHtml() + fixesHtml() + '</section>',
      firstNumber: 2, exampleLink: function (e) { return lessonLink(e.lessonKey); }, noExample: 'אין דוגמה בתמלול.'
    });
  }

  view.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'login') window.openLoginModal && window.openLoginModal();
    else if (b.dataset.a === 'reload') load();
  });

  document.getElementById('lmdTitle').textContent = MODULES[idx].title;
  document.getElementById('lmdMods').innerHTML = Object.keys(VIDEOS).map(function (i) {
    return '<a class="sbx-pill" href="limud.html?m=' + i + '"' + (Number(i) === idx ? ' aria-current="page"' : '') + '>' + esc(MODULES[i].title) + '</a>';
  }).join('');
  window.addEventListener('bwc:auth-change', load);
  message('<p>טוען...</p>');
  load();
})();
