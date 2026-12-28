/* library-members.js - pages/admin-members.html: who joined, how to reach them, what they watched, what they said.
   Everything is read with the admin's own account; the database refuses anyone else. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, sb = window.bwcSupabase, people = [], turn = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function day(s) { return s ? new Date(s).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit' }) : ''; }
  function nice(p) { return /^9725\d{8}$/.test(p) ? '0' + p.slice(3, 5) + '-' + p.slice(5) : '+' + p; }
  async function all(table, cols, order) {
    var out = [], from = 0;
    for (;;) {
      var r = await sb.from(table).select(cols).order(order).range(from, from + 999);
      if (r.error) throw r.error;
      out = out.concat(r.data);
      if (r.data.length < 1000) return out;
      from += 1000;
    }
  }
  async function load(mine_) {
    var r = await Promise.all([
      all('profiles', 'id,full_name,email,phone,phone_verified_at,wa_ok,role,created_at', 'id'), all('lesson_watch', '*', 'first_at'),
      all('member_days', '*', 'user_id'), all('member_feedback', '*', 'id'), all('private_courses', 'id,title', 'id')]);
    if (mine_ !== turn) return false; // signed out meanwhile
    var title = {}; r[4].forEach(function (c) { title[c.id] = c.title; });
    people = r[0].filter(function (p) { return p.role !== 'admin'; }).map(function (p) {
      var mine = function (x) { return x.user_id === p.id; };
      var w = r[1].filter(mine).sort(function (a, b) { return a.last_at < b.last_at ? 1 : -1; });
      return { p: p, w: w, days: r[2].filter(mine).length, f: r[3].filter(mine).reverse(),
        min: Math.round(w.reduce(function (s, x) { return s + x.watched; }, 0) / 60),
        done: w.filter(function (x) { return x.duration && x.furthest >= .9 * x.duration && x.watched >= .5 * x.duration; }).length };
    }).sort(function (a, b) { return a.p.created_at < b.p.created_at ? 1 : -1; });
    people.title = title;
    var n = function (fn) { return people.filter(fn).length; };
    $('stats').innerHTML = [[people.length, 'נרשמו'], [n(function (x) { return x.w.length; }), 'התחילו שיעור'], [n(function (x) { return x.done; }), 'סיימו שיעור'],
      [n(function (x) { return x.days > 1; }), 'חזרו ביום אחר'], [n(function (x) { return x.f.some(function (f) { return f.would_pay; }); }), 'היו משלמים'],
      [n(function (x) { return x.f.some(function (f) { return f.did_exercise; }); }), 'עשו תרגיל']]
      .map(function (s) { return '<div><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join('');
    draw();
    return true;
  }
  function draw() {
    var q = $('q').value.trim().toLowerCase(), k = $('show').value;
    var qd = q.replace(/\D/g, '').replace(/^0/, '');
    var list = people.filter(function (x) {
      if (k === 'new' && x.w.length || k === 'started' && !x.w.length || k === 'back' && x.days < 2 || k === 'said' && !x.f.length) return false;
      return !q || ((x.p.full_name || '') + ' ' + x.p.email).toLowerCase().indexOf(q) >= 0 || (qd.length > 2 && (x.p.phone || '').indexOf(qd) >= 0);
    });
    $('list').innerHTML = list.map(function (x) {
      var p = x.p, last = x.w[0];
      return '<details><summary><b>' + esc(p.full_name || p.email) + '</b><span>' + (p.phone ? '<bdi dir="ltr">' + esc(nice(p.phone)) + '</bdi>' : 'עוד לא מילא טלפון') +
        '</span><span>' + (last ? x.min + ' דקות, ' + x.done + ' שיעורים עד הסוף' : 'עוד לא התחיל') + '</span><span>נרשם ' + day(p.created_at) + '</span></summary><div class="in">' +
        '<p><bdi dir="ltr">' + esc(p.email) + '</bdi>' + (p.phone ? ' · <a href="https://wa.me/' + esc(p.phone) + '" target="_blank" rel="noopener">לכתוב בוואטסאפ</a>' : '') +
        ' · ' + (p.wa_ok ? 'אישר הודעות' : '<strong>לא אישר הודעות</strong>') + ' · ' + (p.phone_verified_at ? 'מספר מאומת' : 'מספר לא מאומת') + ' · ימים פעילים: ' + x.days + '</p>' +
        x.f.map(function (f) { return '<blockquote>' + (f.rating ? 'ציון ' + f.rating + ' מתוך 5. ' : '') + (f.would_pay === true ? 'היה משלם. ' : f.would_pay === false ? 'לא היה משלם. ' : '') + (f.did_exercise === true ? 'עשה את התרגיל. ' : f.did_exercise === false ? 'לא עשה את התרגיל. ' : '') + esc(f.body || '') +
          '<small>' + (f.source === 'bot' ? 'בוואטסאפ' : esc((people.title[f.course_id] || '') + ', שיעור ' + f.ord)) + ', ' + day(f.created_at) + '</small></blockquote>'; }).join('') +
        (x.w.length ? '<ul>' + x.w.map(function (w) { return '<li>' + esc(people.title[w.course_id] || w.course_id) + ', שיעור ' + w.ord + ': הגיע ל-' + (w.duration ? Math.min(100, Math.round(100 * w.furthest / w.duration)) : 0) + '%, ' + day(w.last_at) + '</li>'; }).join('') + '</ul>' : '') + '</div></details>';
    }).join('') || '<p>אין כאן אף אחד כרגע.</p>';
  }
  function gate(user) {
    var t = ++turn; people = []; $('list').innerHTML = $('stats').innerHTML = '';
    $('dash').hidden = true; $('msg').hidden = false;
    $('msg').textContent = 'המסך הזה פתוח רק לחשבון המנהל.';
    if (!user) return;
    sb.rpc('is_admin', { uid: user.id }).then(function (r) {
      if (t !== turn || !r || r.error || r.data !== true) return;
      $('msg').textContent = 'טוען…';
      return load(t).then(function (ok) { if (!ok) return; $('msg').hidden = true; $('dash').hidden = false; });
    }).catch(function (e) { if (t !== turn) return; console.error('[members]', e); $('msg').textContent = 'הנתונים לא נטענו. נסה לרענן.'; });
  }
  $('q').addEventListener('input', draw); $('show').addEventListener('change', draw);
  window.bwcAuth.ready().then(function () { window.bwcAuth.onChange(gate); });
})();
