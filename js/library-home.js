/* ==========================================================================
   library-home.js: the library, the site's first screen (index.html).

   What is on the shelves:
     * "עסק ללא מתחרים", built in, open to everyone, player: course.html
     * rows of private_courses, player: pages/private-course.html. The database
       decides which rows this account gets (migrations 015 and 018), this file
       only draws them.

   Works before migration 018 too: a missing column reads as undefined, so the
   item is private, sits on the last shelf and has no private/open switch.

   Progress: the built-in course from BwcProgress + bwcResume (kept in sync by
   sync-localstorage.js and resume.js), the others from private_course_progress.
   ========================================================================== */
(function () {
  'use strict';

  var KINDS = { book: 'ספר', course: 'קורס', podcast: 'פודקאסט' };
  var OTHER = 'עוד בספרייה';
  var MANY = 6;                       // search and filter appear above this

  var user = null;
  var loadedFor;                      // user id the data belongs to
  var rows = [];                      // private_courses
  var progress = {};                  // course id -> {done: {ord: true}, at}
  var canSwitch = {};                 // course id -> true
  var courseAt = '';                  // last completed lesson of the built-in course
  var next = null;                    // what the continue card shows
  var shown = {};                     // element id -> html on screen

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function put(id, html) {            // redraw only on change, so focus survives
    if (shown[id] === html) return;
    shown[id] = html;
    $(id).innerHTML = html;
  }
  function time(at) { var t = Date.parse(at || ''); return isNaN(t) ? 0 : t; }

  /* --------------------------------------------------------------- items */
  function mainLessons() {
    var out = [];
    (window.MODULES || []).forEach(function (m, mi) {
      (m.weeks || []).forEach(function (w, wi) {
        (w.days || []).forEach(function (d, di) { if (d && d.videoId) out.push({ key: 'm' + mi + '-' + wi + '-' + di, title: d.title }); });
      });
    });
    (window.SEMINARS || []).forEach(function (s, si) {
      (s.parts || []).forEach(function (p, pi) { if (p && p.videoId) out.push({ key: 's' + si + '-' + pi, title: s.title + ', ' + p.title }); });
    });
    return out;
  }

  function mainItem() {
    var done = {};
    if (user && window.BwcProgress) window.BwcProgress.getCompletedKeys().forEach(function (k) { done[k] = true; });
    var rec = user && window.bwcResume ? window.bwcResume.get() : null;
    return {
      id: '', title: 'עסק ללא מתחרים', author: '', kind: 'course', topic: 'עסקים ומכירות', cover: 'peak',
      open: true, href: 'course.html', lessons: mainLessons(), done: done,
      last: rec && { key: rec.key, seconds: rec.seconds, variant: rec.variant },
      at: Math.max(time(rec && rec.at), time(courseAt)),
    };
  }

  function lessonOrds(row) {
    var out = [];
    (Array.isArray(row.structure) ? row.structure : []).forEach(function (st) {
      (st.modules || []).forEach(function (m) { (m.lessons || []).forEach(function (n) { out.push(n); }); });
    });
    return out.sort(function (a, b) { return a - b; });
  }

  // private-course.js notes the last lesson opened on this device.
  function lastOpened(id) {
    try {
      var all = JSON.parse(localStorage.getItem('bwc_pc_last_v1:' + user.id) || '{}');
      return all && all[id] || null;
    } catch (_) { return null; }
  }

  function rowItem(row) {
    var p = progress[row.id] || { done: {}, at: '' };
    var last = lastOpened(row.id);
    return {
      id: row.id, title: row.title, author: row.author || '', kind: KINDS[row.kind] ? row.kind : 'course',
      topic: row.topic || OTHER, cover: row.cover, open: row.visibility === 'open',
      href: 'pages/private-course.html?c=' + encodeURIComponent(row.id),
      lessons: lessonOrds(row).map(function (n) { return { key: n }; }), done: p.done,
      last: last && { key: last.ord }, at: Math.max(time(last && last.at), time(p.at)),
    };
  }

  function items() {
    var list = rows.slice().sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); }).map(rowItem);
    list.unshift(mainItem());
    list.forEach(function (it, i) {
      it.tone = i % 4;
      it.total = it.lessons.length;
      it.doneN = it.lessons.filter(function (l) { return it.done[l.key]; }).length;
      it.status = it.total && it.doneN >= it.total ? 'done' : it.doneN ? 'mid' : 'new';
    });
    return list;
  }

  /* -------------------------------------------------------------- covers
     Drawn here, one colour (currentColor), no files. A row may name one in
     private_courses.cover; otherwise it follows the kind and the topic. */
  var ART = {
    peak: '<path d="M10 100 60 28l50 72z"/><path d="M60 28v72" opacity=".5"/>',
    steps: '<path d="M12 100V80h24V62h24V44h24V26h24v74z"/>',
    rings: '<circle cx="60" cy="64" r="8"/><circle cx="60" cy="64" r="20"/><circle cx="60" cy="64" r="32"/><circle cx="60" cy="64" r="44"/>',
    waves: '<path d="M16 54v20M28 42v44M40 30v68M52 48v32M64 22v84M76 40v48M88 52v24M100 34v60"/>',
    path: '<path d="M10 98c40 0 10-36 48-36s10-36 52-36"/><circle cx="110" cy="26" r="6"/>',
    sun: '<circle cx="60" cy="66" r="18"/><path d="M60 34V22M60 110V98M28 66H16M104 66H92M37 43l-8-8M91 97l-8-8M83 43l8-8M29 97l8-8"/>',
  };
  function artName(it) {
    if (ART[it.cover]) return it.cover;
    if (it.kind === 'podcast') return 'waves';
    if (/עסק|מכיר|שיווק|כסף/.test(it.topic)) return 'steps';
    if (/למיד|מוח|זיכרון/.test(it.topic)) return 'rings';
    return it.title.length % 2 ? 'path' : 'sun';
  }
  function art(it) {
    return '<svg class="lib-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + ART[artName(it)] + '</svg>';
  }

  /* -------------------------------------------------------------- render */
  function progressText(it) {
    var kind = KINDS[it.kind];
    if (!it.total) return kind;
    if (it.status === 'done') return kind + ' · הושלם';
    if (it.status === 'mid') return kind + ' · ' + it.doneN + ' מתוך ' + it.total;
    return kind + ' · ' + it.total + ' שיעורים';
  }

  function card(it) {
    var pct = it.total ? it.doneN / it.total * 100 : 0;
    var menuId = 'libMenu-' + it.id;
    return '<li class="lib-item">' +
      '<a class="lib-link" href="' + esc(it.href) + '">' +
        '<span class="lib-stand"><span class="lib-cover lib-cover--' + it.tone + '" data-course="' + esc(it.id || 'main') + '">' +
          '<span class="lib-cover__title' + (it.title.length > 26 ? ' is-long' : '') + '">' + esc(it.title) + '</span>' +
          (it.author ? '<span class="lib-cover__author">' + esc(it.author) + '</span>' : '') +
          art(it) +
        '</span></span>' +
        '<span class="lib-meta">' +
          (it.open ? '' : '<i class="fa-solid fa-lock" aria-hidden="true"></i><span class="lib-sr">פרטי. </span>') +
          esc(progressText(it)) + '</span>' +
        (pct ? '<span class="lib-bar" aria-hidden="true"><span style="inline-size:' + pct.toFixed(1) + '%"></span></span>' : '') +
      '</a>' +
      (canSwitch[it.id]
        ? '<button type="button" class="lib-more" data-more aria-expanded="false" aria-controls="' + esc(menuId) + '" aria-label="אפשרויות: ' + esc(it.title) + '"><i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i></button>' +
          '<div class="lib-menu" id="' + esc(menuId) + '" hidden><button type="button" data-switch="' + esc(it.id) + '">' + (it.open ? 'להחזיר לפרטי' : 'לפתוח לכולם') + '</button></div>'
        : '') +
    '</li>';
  }

  function renderShelves(list) {
    var q = $('libSearch').value.trim().toLowerCase();
    var status = $('libStatus').value;
    var many = list.length > MANY;
    $('libTools').hidden = !many;
    if (many) list = list.filter(function (it) {
      return (!status || it.status === status) &&
        (!q || [it.title, it.author, it.topic, KINDS[it.kind]].join(' ').toLowerCase().indexOf(q) !== -1);
    });
    var topics = [];
    list.forEach(function (it) { if (topics.indexOf(it.topic) === -1) topics.push(it.topic); });
    topics.sort(function (a, b) { return (a === OTHER) - (b === OTHER); });
    put('libShelves', topics.map(function (t) {
      return '<section class="lib-shelf"><h2>' + esc(t) + '</h2><ul>' +
        list.filter(function (it) { return it.topic === t; }).map(card).join('') + '</ul></section>';
    }).join('') || '<p class="lib-empty">לא נמצא כאן כלום. אפשר לנסות מילה אחרת.</p>');
  }

  // The lesson to open: the last one opened if it is not done, else the first
  // one not done after it, else the first one not done at all.
  function nextLesson(it) {
    var open = it.lessons.filter(function (l) { return !it.done[l.key]; });
    if (!open.length) return null;
    var from = it.last ? it.lessons.findIndex(function (l) { return l.key === it.last.key; }) : -1;
    return it.lessons.find(function (l, i) { return i >= from && !it.done[l.key]; }) || open[0];
  }

  function renderNext(list) {
    var it = user && list.filter(function (x) { return x.at && nextLesson(x); }).sort(function (a, b) { return b.at - a.at; })[0];
    var box = $('libNext');
    if (!it) { next = null; box.hidden = true; return; }
    var l = nextLesson(it);
    var sig = it.id + '|' + l.key;
    if (!next || next.sig !== sig) {
      next = { sig: sig, title: l.title || '', today: '' };
      if (it.id) loadLesson(it.id, l.key, next);
    }
    var href = it.href;
    if (it.id) href += '#l=' + l.key;
    else {
      href += '#lesson=' + l.key;
      if (it.last && it.last.key === l.key) { // same minute, same teacher
        if (it.last.seconds) href += '&t=' + it.last.seconds;
        if (it.last.variant) href += '&v=' + it.last.variant;
      }
    }
    put('libNext', '<div class="lib-next"><span class="lib-cover lib-cover--mini lib-cover--' + it.tone + '" data-course="' + esc(it.id || 'main') + '" aria-hidden="true">' + art(it) + '</span>' +
      '<div class="lib-next__text"><p class="lib-next__from">ממשיכים מכאן · ' + esc(it.title) + '</p>' +
      '<h2>' + esc(next.title || 'השיעור הבא') + '</h2>' +
      (next.today ? '<p class="lib-next__today"><b>הצעד להיום:</b> ' + esc(next.today) + '</p>' : '') + '</div>' +
      '<a class="lib-btn" href="' + esc(href) + '">להמשיך</a></div>');
    box.hidden = false;
  }

  function loadLesson(courseId, ord, target) {
    window.bwcSupabase.from('private_course_lessons').select('title,workbook').eq('course_id', courseId).eq('ord', ord).limit(1).then(function (r) {
      var l = r && !r.error && r.data && r.data[0];
      if (!l || next !== target) return;
      target.title = l.title;
      target.today = l.workbook && typeof l.workbook.today === 'string' ? l.workbook.today : '';
      render();
    }, function () { /* the card stays with its general text */ });
  }

  function render() {
    var list = items();
    $('libGuest').hidden = !!user;
    renderNext(list);
    renderShelves(list);
    $('libShelves').setAttribute('aria-busy', 'false');
  }

  /* ---------------------------------------------------------------- load */
  function note(text) { $('libNote').textContent = text || ''; }

  function load(u) {
    var id = u ? u.id : null;
    if (loadedFor === id) return;
    loadedFor = id;
    user = u || null;
    rows = []; progress = {}; canSwitch = {}; courseAt = ''; next = null;
    note('');
    if (!user) { render(); return; }

    var sb = window.bwcSupabase;
    var ask = function (q) { return q.then(function (r) { return r || { error: true }; }, function () { return { error: true }; }); };
    Promise.all([
      ask(sb.from('private_courses').select('*').order('created_at')),
      ask(sb.from('private_course_progress').select('course_id,ord,completed_at').eq('user_id', id)),
      ask(sb.from('private_course_access').select('course_id').eq('user_id', id)),
      ask(sb.rpc('is_admin', { uid: id })),
      ask(sb.from('course_progress').select('completed_at').eq('user_id', id).order('completed_at', { ascending: false }).limit(1)),
    ]).then(function (r) {
      if (loadedFor !== id) return;
      rows = r[0].data || [];
      (r[1].data || []).forEach(function (p) {
        var c = progress[p.course_id] || (progress[p.course_id] = { done: {}, at: '' });
        c.done[p.ord] = true;
        if (time(p.completed_at) > time(c.at)) c.at = p.completed_at;
      });
      // The switch needs an admin, a grant, and migration 018 in place.
      if (r[3].data === true) (r[2].data || []).forEach(function (a) {
        if (rows.some(function (c) { return c.id === a.course_id && c.visibility; })) canSwitch[a.course_id] = true;
      });
      courseAt = r[4].data && r[4].data[0] ? r[4].data[0].completed_at : '';
      if (r[0].error) note('חלק מהספרייה לא נטען. כדאי לרענן את הדף.');
      render();
    });
  }

  /* -------------------------------------------------------------- switch */
  function closeMenus(focusBack) {
    var b = document.querySelector('[data-more][aria-expanded="true"]');
    if (!b) return;
    b.setAttribute('aria-expanded', 'false');
    b.nextElementSibling.hidden = true;
    if (focusBack) b.focus();
  }

  var pending = null;
  function moreButton(id) {
    return document.querySelector('[aria-controls="' + (window.CSS && CSS.escape ? CSS.escape('libMenu-' + id) : 'libMenu-' + id) + '"]');
  }
  function askSwitch(id) {
    var row = rows.find(function (c) { return c.id === id; });
    if (!row) return;
    if (row.visibility === 'open') { setVisibility(row, 'private'); return; }
    pending = row;
    $('libDialogText').textContent = '״' + row.title + '״ ייפתח לכל מי שנרשם לאתר, כולל כל השיעורים. אפשר להחזיר לפרטי בכל רגע.';
    $('libDialog').showModal();
  }
  function setVisibility(row, value) {
    var plain = false;
    window.bwcSupabase.rpc('set_course_visibility', { p_course_id: row.id, p_visibility: value }).then(function (r) {
      plain = !!(r && r.error && r.error.code === '55000');
      if (!r || r.error) throw new Error('refused');
      row.visibility = value;
      note(value === 'open' ? '״' + row.title + '״ פתוח עכשיו לכל מי שנרשם.' : '״' + row.title + '״ שוב פרטי.');
      render();
    }).catch(function () { note(plain ? 'אי אפשר לפתוח עדיין: חומר הרקע של המורה בקורס הזה לא מוצפן.' : 'השינוי לא נשמר. כדאי לנסות שוב.'); })
      .then(function () { var b = moreButton(row.id); if (b) b.focus(); });
  }

  /* -------------------------------------------------------------- wiring */
  function boot() {
    $('libSearch').addEventListener('input', render);
    $('libStatus').addEventListener('change', render);
    $('libLogin').addEventListener('click', function () { if (window.bwcAuthModal) window.bwcAuthModal.open('login'); });
    document.addEventListener('click', function (e) {
      var more = e.target.closest('[data-more]');
      var sw = e.target.closest('[data-switch]');
      var wasOpen = more && more.getAttribute('aria-expanded') === 'true';
      closeMenus();
      if (more && !wasOpen) {
        more.setAttribute('aria-expanded', 'true');
        more.nextElementSibling.hidden = false;
      }
      if (sw) askSwitch(sw.getAttribute('data-switch'));
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(true); });
    var dialog = $('libDialog');
    $('libDialogYes').addEventListener('click', function () { var row = pending; dialog.close(); if (row) setVisibility(row, 'open'); });
    $('libDialogNo').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () { var b = pending && moreButton(pending.id); pending = null; if (b) b.focus(); });

    ['bwc:sync-done', 'bwc:resume-ready'].forEach(function (ev) {
      window.addEventListener(ev, function () { if ($('libShelves').getAttribute('aria-busy') === 'false') render(); });
    });
    // Back from a lesson with the browser's back button: read everything again.
    window.addEventListener('pageshow', function (e) { if (e.persisted) { loadedFor = undefined; load(user); } });

    if (!window.bwcAuth) { load(null); return; }
    window.bwcAuth.ready().then(function () {
      load(window.bwcAuth.getUser());
      window.bwcAuth.onChange(load);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
