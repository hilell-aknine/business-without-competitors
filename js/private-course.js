/* ==========================================================================
   private-course.js — the player for a private course (pages/private-course.html).

   Every byte of course content comes from the database (migration 015) and
   only for an account that holds a grant, or for any signed-in user once the
   course was opened from the library (migration 018). This file holds no content. With no
   grant the queries return zero rows and the page says "not found", the same
   answer it gives for a course id that does not exist.

   A visitor who is not signed in gets the FIRST lesson of an open course, from
   the database function guest_first_lesson (the tables stay closed to guests):
   no progress, no saved writing, no teacher, and a call to sign up. Anything
   else (private course, no function yet) is the sign-in screen.

   URL: ?c=<course id>#l=<lesson number>
   Progress: table private_course_progress (own rows) + a per-user local cache.

   Optional fields in a lesson's workbook (2026-12-22):
     today   string, one small action, shown first in the summary and workbook
     claims  [{claim, note}], disputed claims, collapsed under the summary
     kind: 'limud' + limud: a practice lesson. The model, checklist and practice
             (js/limud-core.js) replace the tabs. Teacher: api/limud.js.
   ========================================================================== */
(function () {
  'use strict';

  var TABS = [
    { id: 'summary', label: 'סיכום', icon: 'fa-align-right' },
    { id: 'points', label: 'נקודות מפתח', icon: 'fa-list-check' },
    { id: 'quiz', label: 'תרגול', icon: 'fa-circle-question' },
    { id: 'workbook', label: 'חוברת עבודה', icon: 'fa-pen-to-square' },
    { id: 'notes', label: 'ההערות שלי', icon: 'fa-note-sticky' },
    { id: 'coach', label: 'שאל את השיעור', icon: 'fa-robot' },
  ];

  // Books with their own page: css/books/<id>.css + js/books/<id>.js, loaded only
  // when that book is open. Without a skin the page looks as it always did.
  var SKINS = ('atomic-habits limitless deep-work psychology-of-money happy-chemicals next-five-moves mindset-book awaken-the-giant ' +
    'power-of-now actionable-gamification millionaire-next-door grit seven-habits thinking-fast-slow blue-ocean-strategy think-and-grow-rich ' +
    'design-for-how-people-learn resultant-intelligence rich-dad-poor-dad strengths-finder positive-intelligence indistractable three-second-rule frogs-into-princes using-your-brain influence ultimate-sales-machine offers contagious ai-from-inside').split(' ');
  var SKIN_V = '2';

  var state = {
    skin: null,         // window.bwcBook of the open book
    user: null,
    course: null,
    lessons: [],        // sorted by ord
    byOrd: {},
    done: {},           // ord -> true
    current: null,      // ord
    tab: 'summary',
    chat: {},           // ord -> [{role, content}]
    practice: {},       // ord -> the mounted element of a practice lesson
    loadedFor: null,
    guest: false,       // reading the one open lesson without an account
    total: 0,           // guest only: how many lessons the book has
  };

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function courseIdFromUrl() {
    var c = new URLSearchParams(location.search).get('c');
    return c && /^[a-z0-9-]{2,40}$/.test(c) ? c : null;
  }
  function ordFromHash() {
    var m = /(?:^#|&)l=(\d+)/.exec(location.hash || '');
    return m ? parseInt(m[1], 10) : null;
  }
  function cacheKey() { return 'bwc_pc_done_v1:' + (state.user ? state.user.id : '') + ':' + (state.course ? state.course.id : ''); }

  /* ------------------------------------------------------------- states */
  function showState(html) {
    $('pcCourse').hidden = true;
    var el = $('pcState');
    el.hidden = false;
    el.innerHTML = html;
  }
  function showLogin() {
    showState(
      '<i class="fa-solid fa-lock" aria-hidden="true"></i>' +
      '<span>הדף הזה זמין רק אחרי התחברות.</span>' +
      '<button type="button" class="pc-btn pc-btn--primary" id="pcLogin">התחברות</button>'
    );
    var b = $('pcLogin');
    if (b) b.addEventListener('click', function () {
      if (window.bwcAuthModal && typeof window.bwcAuthModal.open === 'function') window.bwcAuthModal.open();
    });
  }
  // "coming soon": the card is readable, the lessons are closed in the database (migration 022)
  function showSoon(title) {
    document.title = 'בקרוב · הספרייה';
    showState('<i class="fa-solid fa-lock" aria-hidden="true"></i><span id="pcSoon"></span>' +
      '<a class="pc-btn" href="../index.html">חזרה לספרייה</a>');
    $('pcSoon').textContent = (title ? '״' + title + '״ ' : 'הקורס ') + 'ייפתח בקרוב. השיעורים והסרטונים בהכנה.';
  }
  function showNotFound() {
    document.title = 'לא נמצא · הספרייה';
    showState(
      '<i class="fa-solid fa-circle-info" aria-hidden="true"></i>' +
      '<span>הקורס לא נמצא, או שאין לחשבון הזה גישה אליו.</span>' +
      '<a class="pc-btn" href="../index.html">חזרה לספרייה</a>'
    );
  }

  /* --------------------------------------------------------------- guest */
  var GUEST = 'guest';  // state.loadedFor of a visitor, never a user id
  function setGuest(on) {
    state.guest = on;
    var actions = document.querySelector('.pc-lesson__actions');
    var search = document.querySelector('.pc-search');
    [actions, search, $('pcPct'), $('pcBar')].forEach(function (el) { if (el) el.hidden = on; });
  }
  function loadGuest() {
    if (state.loadedFor === GUEST) return;
    state.loadedFor = GUEST;
    state.course = null; state.lessons = []; state.byOrd = {}; state.done = {}; state.chat = {}; state.practice = {};
    state.current = null; state.tab = 'summary';
    var wanted = courseIdFromUrl();
    if (!wanted) { showLogin(); return; }
    showState('<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>טוען…</span>');
    var fail = function () { if (state.loadedFor === GUEST) showLogin(); };
    window.bwcSupabase.rpc('guest_first_lesson', { p_course_id: wanted }).then(function (res) {
      if (state.loadedFor !== GUEST) return;
      var d = res && !res.error && res.data;
      if (!d || !d.course || !d.lesson) {
        return window.bwcSupabase.rpc('guest_open_shelf').then(function (r) {
          if (state.loadedFor !== GUEST) return;
          var row = r && !r.error && Array.isArray(r.data) && r.data.find(function (c) { return c.id === wanted; });
          if (row && row.soon) showSoon(row.title); else showLogin();
        });
      }
      var l = d.lesson;
      state.course = d.course;
      state.course.structure = [{ ord: l.stage_ord, title: l.stage_title || 'שלב ' + l.stage_ord,
        modules: [{ ord: l.module_ord, title: l.module_title || 'יחידה ' + l.module_ord, lessons: [l.ord] }] }];
      state.lessons = [l];
      state.byOrd[l.ord] = l;
      state.total = d.course.lesson_count || 1;
      setGuest(true);
      start();
    }).catch(fail);
  }
  function lessonsLeft() { return Math.max(0, state.total - 1); }
  function moreText() { var n = lessonsLeft(); return n === 1 ? 'עוד שיעור אחד' : 'עוד ' + n + ' שיעורים'; }
  function joinHtml() {
    if (!lessonsLeft()) return '';
    return '<aside class="pc-join" aria-labelledby="pcJoinTitle">' +
      '<h3 class="pc-join__title" id="pcJoinTitle">זה היה השיעור הראשון. ממשיכים?</h3>' +
      '<p>בספר הזה מחכים ' + moreText() + '. ההרשמה בחינם, ואחריה אפשר להמשיך לקרוא, לסמן התקדמות ולכתוב בחוברת העבודה.</p>' +
      '<div class="pc-join__row"><button type="button" class="pc-join__go" data-join="signup">להרשמה בחינם</button>' +
      '<button type="button" class="pc-join__in" data-join="login">יש לי כבר חשבון</button></div></aside>';
  }
  function join(mode) { if (window.bwcAuthModal) window.bwcAuthModal.open(mode); }

  /* --------------------------------------------------------------- load */
  function load(user) {
    state.user = user || null;
    if (!user) { loadGuest(); return; }
    if (state.loadedFor === user.id) return;
    state.loadedFor = user.id;
    if (state.guest) { setGuest(false); state.current = null; }
    state.practice = {};
    showState('<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i><span>טוען…</span>');

    var sb = window.bwcSupabase;
    var wanted = courseIdFromUrl();
    var q = sb.from('private_courses').select('*'); // visibility exists only after migration 018
    q = wanted ? q.eq('id', wanted) : q.order('created_at').limit(1);
    q.then(function (res) {
      if (state.loadedFor !== user.id) return;
      var course = res && !res.error && res.data && res.data[0];
      if (!course) { showNotFound(); return; }
      state.course = course;
      return Promise.all([
        sb.from('private_course_lessons')
          .select('ord,stage_ord,module_ord,title,video_type,video_id,video_hash,content_status,summary,key_points,practice_questions,workbook')
          .eq('course_id', course.id).order('ord'),
        sb.from('private_course_progress').select('ord').eq('course_id', course.id),
        sb.from('private_course_notes').select('ord,body,updated_at').eq('course_id', course.id).then(function (x) { return x; }, function () { return null; }),
        sb.from('private_course_last').select('course_id,ord,at').eq('course_id', course.id).then(function (x) { return x; }, function () { return null; }),
      ]).then(function (r) {
        if (state.loadedFor !== user.id) return;
        var lessons = r[0] && !r[0].error ? (r[0].data || []) : [];
        if (!lessons.length) { if (course.soon) showSoon(course.title); else showNotFound(); return; }
        state.lessons = lessons;
        state.byOrd = {};
        lessons.forEach(function (l) { state.byOrd[l.ord] = l; });
        state.done = readLocalDone();
        if (r[1] && !r[1].error && Array.isArray(r[1].data)) {
          r[1].data.forEach(function (p) { state.done[p.ord] = true; });
          writeLocalDone();
        }
        if (r[3] && !r[3].error && Array.isArray(r[3].data)) mergeLast(r[3].data);
        if (r[2] && !r[2].error && Array.isArray(r[2].data)) mergeNotes(r[2].data);
        start();
      });
    }).catch(function (e) {
      console.warn('[private-course] load failed', e);
      showNotFound();
    });
  }

  function readLocalDone() {
    try {
      var raw = JSON.parse(localStorage.getItem(cacheKey()) || '[]');
      var out = {};
      (Array.isArray(raw) ? raw : []).forEach(function (n) { out[n] = true; });
      return out;
    } catch (_) { return {}; }
  }
  function writeLocalDone() {
    try { localStorage.setItem(cacheKey(), JSON.stringify(Object.keys(state.done).map(Number))); } catch (_) { /* private mode */ }
  }

  // For "ממשיכים מכאן" in the library (js/library-home.js).
  function noteOpened(ord) {
    if (state.guest) return; // nothing is kept for a visitor
    try {
      var key = 'bwc_pc_last_v1:' + state.user.id;
      var all = JSON.parse(localStorage.getItem(key) || '{}') || {};
      all[state.course.id] = { ord: ord, at: new Date().toISOString() };
      localStorage.setItem(key, JSON.stringify(all));
    } catch (_) { /* private mode */ }
    // and in the account, so another device continues from the same lesson (migration 020)
    try {
      window.bwcSupabase.from('private_course_last')
        .upsert({ user_id: state.user.id, course_id: state.course.id, ord: ord, at: new Date().toISOString() }, { onConflict: 'user_id,course_id' })
        .then(function () {}, function () {});
    } catch (_) { /* offline or before the migration: the device copy still works */ }
  }
  // The account's copy wins over this device's when it is newer.
  function mergeLast(rows) {
    try {
      var key = 'bwc_pc_last_v1:' + state.user.id, all = JSON.parse(localStorage.getItem(key) || '{}') || {};
      (rows || []).forEach(function (r) {
        var mine = all[r.course_id];
        if (!mine || new Date(r.at) > new Date(mine.at)) all[r.course_id] = { ord: r.ord, at: r.at };
      });
      localStorage.setItem(key, JSON.stringify(all));
    } catch (_) { /* private mode */ }
  }

  /* ---------------------------------------------------------------- skin
     A skin is drawing only, never content. js/books/<id>.js sets
       window.bwcBook = { art(host, s), mark(host, st, i, s), write(host, on) }
     s = { total, done: [bool], now: index of the first open lesson or -1,
           current: index on screen, moved: index that just changed or -1 }
     st = 'no' | 'now' | 'done'. Every function is optional. */
  function loadSkin(id) {
    state.skin = null;
    if (SKINS.indexOf(id) === -1) return Promise.resolve();
    window.bwcBook = null;
    var get = function (tag, set) {
      return new Promise(function (ok) {
        var el = document.createElement(tag);
        el.onload = function () { ok(true); }; el.onerror = function () { ok(false); };
        set(el); document.head.appendChild(el);
      });
    };
    var files = Promise.all([
      get('link', function (el) { el.rel = 'stylesheet'; el.href = '../css/books/' + id + '.css?v=' + SKIN_V; }),
      get('script', function (el) { el.src = '../js/books/' + id + '.js?v=' + SKIN_V; }),
    ]);
    var late = new Promise(function (ok) { setTimeout(function () { ok([false]); }, 6000); });
    return Promise.race([files, late]).then(function (r) {
      if (r.indexOf(false) !== -1 || !window.bwcBook) return; // plain page
      state.skin = window.bwcBook;
      document.documentElement.setAttribute('data-skin', id);
    });
  }
  function skinCall(name, args) {
    if (!state.skin || typeof state.skin[name] !== 'function') return;
    try { state.skin[name].apply(state.skin, args); } catch (e) { console.warn('[private-course] skin', name, e); }
  }
  function skinState(moved) {
    if (state.guest) { // the whole book, nothing done yet
      var none = []; for (var i = 0; i < state.total; i++) none.push(false);
      return { total: state.total, done: none, now: 0, current: 0, moved: -1 };
    }
    var done = state.lessons.map(function (l) { return !!state.done[l.ord]; });
    return { total: done.length, done: done, now: done.indexOf(false), current: state.lessons.indexOf(state.byOrd[state.current]), moved: moved == null ? -1 : moved };
  }
  function drawArt(moved) {
    if (state.skin) { $('pcArt').hidden = false; skinCall('art', [$('pcArt'), skinState(moved)]); }
  }
  function drawMarks() {
    if (!state.skin) return;
    var s = skinState();
    document.querySelectorAll('#pcToc .pc-mark').forEach(function (el) { skinCall('mark', [el, el.dataset.state, Number(el.dataset.i), s]); });
  }

  function start() {
    var c = state.course;
    var user = state.loadedFor;
    loadSkin(c.id).then(function () { if (state.loadedFor === user && state.course === c) show(); });
  }

  /* -------------------------------------------------------------- render */
  function show() {
    var c = state.course;
    document.documentElement.setAttribute('data-course', c.id);
    document.title = c.title + ' · הספרייה';
    $('pcBadge').hidden = c.visibility === 'open';
    $('pcTitle').textContent = c.title;
    $('pcSub').textContent = c.subtitle || '';
    $('pcState').hidden = true;
    $('pcCourse').hidden = false;
    var first = state.guest ? state.lessons[0].ord : ordFromHash();
    if (!first || !state.byOrd[first]) {
      // the book's own place: the last lesson opened on this device if it is not done,
      // else the first one not done after it, else the first one not done at all
      var from = -1;
      try {
        var was = (JSON.parse(localStorage.getItem('bwc_pc_last_v1:' + state.user.id) || '{}') || {})[c.id];
        if (was) from = state.lessons.findIndex(function (l) { return l.ord === was.ord; });
      } catch (_) { /* private mode */ }
      var next = state.lessons.find(function (l, i) { return i >= from && !state.done[l.ord]; }) ||
        state.lessons.find(function (l) { return !state.done[l.ord]; });
      first = (next || state.lessons[0]).ord;
    }
    renderToc('');
    select(first, false);
    renderProgress();
    if (state.skin && window.ResizeObserver && !state.sized) {
      state.sized = true;
      var w = 0;
      new ResizeObserver(function () {
        var n = $('pcArt').clientWidth;
        if (n && n !== w) { if (w) { drawArt(); drawMarks(); } w = n; }
      }).observe($('pcArt'));
    }
    if (state.skin && document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawArt(); });
  }

  function renderProgress(moved) {
    if (state.guest) {
      $('pcCount').textContent = 'שיעור 1 מתוך ' + state.total + ', פתוח בלי הרשמה';
      drawArt(moved);
      return;
    }
    var total = state.lessons.length;
    var done = state.lessons.filter(function (l) { return state.done[l.ord]; }).length;
    var pct = total ? Math.round(done / total * 100) : 0;
    var ready = state.lessons.filter(function (l) { return l.content_status === 'ready'; }).length;
    $('pcCount').textContent = state.skin ? 'הושלמו ' + done + ' מתוך ' + total : done + ' מתוך ' + total + ' שיעורים הושלמו · ' + ready + ' עם חומר לימוד מלא';
    $('pcPct').textContent = pct + '%';
    $('pcFill').style.inlineSize = pct + '%';
    $('pcBar').setAttribute('aria-valuenow', String(pct));
    drawArt(moved);
  }

  function stageList() {
    var s = Array.isArray(state.course.structure) ? state.course.structure : [];
    if (s.length) return s;
    // Fallback: derive stages/modules from the lessons themselves.
    var map = {};
    state.lessons.forEach(function (l) {
      var st = map[l.stage_ord] || (map[l.stage_ord] = { ord: l.stage_ord, title: 'שלב ' + l.stage_ord, modules: {} });
      var m = st.modules[l.module_ord] || (st.modules[l.module_ord] = { ord: l.module_ord, title: 'יחידה ' + l.module_ord, lessons: [] });
      m.lessons.push(l.ord);
    });
    return Object.keys(map).map(function (k) {
      var st = map[k];
      st.modules = Object.keys(st.modules).map(function (mk) { return st.modules[mk]; });
      return st;
    });
  }

  function renderToc(filter) {
    var q = String(filter || '').trim().toLowerCase();
    var cur = state.byOrd[state.current];
    var html = stageList().map(function (st) {
      var stageLessons = [];
      var modsHtml = (st.modules || []).map(function (m) {
        var items = (m.lessons || []).map(function (n) { return state.byOrd[n]; }).filter(Boolean);
        items.forEach(function (l) { stageLessons.push(l); });
        var shown = items.filter(function (l) {
          return !q || l.title.toLowerCase().indexOf(q) !== -1 || String(m.title).toLowerCase().indexOf(q) !== -1 || String(st.title).toLowerCase().indexOf(q) !== -1;
        });
        if (!shown.length) return '';
        return '<div class="pc-mod">' + (state.skin && st.modules.length === 1 ? '' : '<div class="pc-mod__title">' + esc(m.title) + '</div>') +
          shown.map(lessonBtn).join('') + '</div>';
      }).join('');
      if (!modsHtml) return '';
      var doneN = stageLessons.filter(function (l) { return state.done[l.ord]; }).length;
      var open = !!q || (state.skin && state.lessons.length <= 12) || (cur && cur.stage_ord === st.ord);
      return '<details class="pc-stage"' + (open ? ' open' : '') + ' data-stage="' + st.ord + '">' +
        '<summary><span class="pc-stage__num" aria-hidden="true">' + st.ord + '</span>' +
        '<span class="pc-stage__title">' + esc(st.title) + '</span>' +
        (state.guest ? '' : '<span class="pc-stage__count">' + doneN + '/' + stageLessons.length + '</span>') + '</summary>' +
        modsHtml + '</details>';
    }).join('');
    $('pcToc').innerHTML = html || '<p class="pc-empty">לא נמצאו שיעורים תואמים</p>';
    drawMarks();
  }

  function lessonBtn(l) {
    var active = l.ord === state.current;
    var done = !!state.done[l.ord];
    var icon = done ? 'fa-circle-check' : isPractice(l) ? 'fa-dumbbell' : (bunnyRef(l) || l.video_type === 'youtube' || l.video_type === 'vimeo' ? 'fa-circle-play' : 'fa-file-lines');
    return '<button type="button" class="pc-les' + (active ? ' is-active' : '') + (done ? ' is-done' : '') + '" data-ord="' + l.ord + '"' +
      (active ? ' aria-current="true"' : '') + '>' +
      (state.skin ? skinMark(l, done) : '<i class="fa-solid ' + icon + '" aria-hidden="true"></i>') +
      '<span class="pc-les__title">' + esc(l.title) + '</span>' +
      (done ? '<span class="pc-sr">, הושלם</span>' : '') +
      (l.content_status !== 'ready' ? '<span class="pc-tag">בהכנה</span>' : '') +
      '</button>';
  }

  function skinMark(l, done) {
    var i = state.lessons.indexOf(l);
    return '<span class="pc-mark" aria-hidden="true" data-i="' + i + '" data-state="' + (done ? 'done' : i === skinState().now ? 'now' : 'no') + '"></span>';
  }

  function crumbs(l) {
    var st = stageList().find(function (s) { return s.ord === l.stage_ord; });
    var m = st && (st.modules || []).find(function (x) { return x.ord === l.module_ord; });
    return (state.skin && st && st.modules.length === 1 ? [st.title] : [st && st.title, m && m.title]).filter(Boolean).map(esc).join(' <span aria-hidden="true">›</span> ');
  }

  function isPractice(l) {
    var w = l.workbook;
    return !!(w && w.kind === 'limud' && w.limud && Array.isArray(w.limud.steps) && window.bwcLimud);
  }
  // A lesson built without a video (a book chapter, a practice) needs no empty video box.
  function hideVideo(l) {
    var some = function (a) { return Array.isArray(a) && a.length > 0; };
    return l.video_type === 'none' && !bunnyRef(l) && !!(l.summary || some(l.key_points) || some(l.practice_questions) || isPractice(l));
  }

  // A book chapter whose film is not made yet says so in one quiet line instead of an empty box.
  function videoSoon(l) {
    return hideVideo(l) && !isPractice(l) && !!state.course && state.course.kind === 'book';
  }

  // A film kept on Bunny is marked in video_hash ("bunny:<library>/<video>"); the YouTube id stays as the spare copy.
  function bunnyRef(l) {
    var m = /^bunny:(\d+)\/([0-9a-f-]{36})$/.exec((l && l.video_hash) || '');
    return m ? m[1] + '/' + m[2] : '';
  }

  function videoHtml(l, auto) {
    if (bunnyRef(l)) {
      return '<iframe data-bunny src="https://iframe.mediadelivery.net/embed/' + bunnyRef(l) + '?autoplay=' + (auto ? 'true' : 'false') + '&preload=false&playsinline=true" title="' + esc(l.title) + '" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    }
    if (l.video_type === 'youtube' && l.video_id) {
      return '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(l.video_id) + '?rel=0&modestbranding=1&playsinline=1&enablejsapi=1' + (auto ? '&autoplay=1' : '') + '&origin=' + encodeURIComponent(location.origin) + '" title="' + esc(l.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    }
    if (l.video_type === 'vimeo' && l.video_id) {
      var src = 'https://player.vimeo.com/video/' + encodeURIComponent(l.video_id) + '?dnt=1' + (l.video_hash ? '&h=' + encodeURIComponent(l.video_hash) : '');
      return '<iframe src="' + src + '" title="' + esc(l.title) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    }
    var msg = l.video_type === 'unavailable'
      ? 'הסרטון של השיעור הזה זמין רק בפלטפורמה המקורית ולא ניתן להטמעה כאן.'
      : 'לשיעור הזה אין סרטון.';
    return '<div class="pc-video__none"><i class="fa-solid fa-video-slash" aria-hidden="true"></i><span>' + msg + '</span></div>';
  }

  /* A film that played to its end marks the lesson done and goes on to the next one. */
  var ytPlayer = null;
  // an ended event counts only for the account and lesson it was started for
  function onEnd(frame) {
    var who = state.user && state.user.id, ord = state.current;
    return function () { if (frame.isConnected && state.user && state.user.id === who && state.current === ord) advance(); };
  }
  // Seconds that really played go to the account every 20 seconds (migration 023). Jumps do not count.
  function tracker(frame) {
    var ord = state.current, course = state.course.id, who = state.user && state.user.id, last = null, played = 0, at = 0, dur = 0;
    function flush() {
      if (!who || played < 1 || !state.user || state.user.id !== who) return;
      var n = Math.min(60, Math.round(played)); played -= n;
      window.bwcSupabase.rpc('watch_ping', { p_course: course, p_ord: ord, p_played: n, p_at: Math.round(at), p_duration: Math.round(dur) }).then(function (r) { if (r && r.error && r.error.message !== 'not_signed_in') played += n; }, function () { played += n; });
    }
    return { flush: flush, tick: function (d) {
      if (!d || !frame.isConnected) return;
      var step = last === null ? 0 : d.seconds - last;
      last = at = d.seconds; dur = d.duration || dur;
      if (step > 0 && step < 3) played += step;
      if (played >= 20) flush();
    } };
  }
  function feedbackHtml() {
    return '<form class="pc-join" id="pcFeedback" novalidate><h3 class="pc-join__title">איך היה השיעור?</h3>' +
      '<fieldset><legend>ציון</legend>' + [1, 2, 3, 4, 5].map(function (n) { return '<label><input type="radio" name="r" value="' + n + '"><span>' + n + '</span></label>'; }).join('') + '<small>1 חלש, 5 מצוין</small></fieldset>' +
      '<fieldset><legend>עשית את התרגיל של השיעור?</legend><label><input type="radio" name="did" value="1"><span>כן</span></label><label><input type="radio" name="did" value="0"><span>עוד לא</span></label></fieldset>' +
      '<fieldset><legend>היית משלם על קורסים כאלה?</legend><label><input type="radio" name="pay" value="1"><span>כן</span></label><label><input type="radio" name="pay" value="0"><span>לא</span></label></fieldset>' +
      '<label class="pc-fb__text">מה עבד ומה חסר?<textarea name="t" rows="3" maxlength="2000"></textarea></label>' +
      '<div class="pc-join__row"><button type="submit" class="pc-join__go">לשלוח</button><span role="status"></span></div></form>';
  }
  function sendFeedback(form) {
    var st = form.querySelector('[role=status]'), r = form.querySelector('[name=r]:checked'), pay = form.querySelector('[name=pay]:checked'), did = form.querySelector('[name=did]:checked'), b = form.querySelector('button');
    if (!r) { st.textContent = 'צריך לבחור ציון.'; return; }
    b.disabled = true; st.textContent = 'שולח…';
    window.bwcSupabase.rpc('send_feedback', { p_course: state.course.id, p_ord: state.current, p_rating: +r.value, p_would_pay: pay ? pay.value === '1' : null, p_did_exercise: did ? did.value === '1' : null, p_body: form.querySelector('textarea').value }).then(function (x) {
      if (x && x.error) throw x.error;
      form.innerHTML = '<p role="status">תודה, זה עוזר לנו לשפר.</p>';
    }).catch(function () { b.disabled = false; st.textContent = 'לא נשלח. נסה שוב.'; });
  }
  function watchBunny(frame) {
    if (!window.playerjs) return; // loaded by the page before this script
    var p = new window.playerjs.Player(frame), ended = onEnd(frame);
    var w = state.watch = tracker(frame);
    p.on('ready', function () {
      p.on('ended', function () { w.flush(); ended(); });
      p.on('timeupdate', w.tick);
      p.on('pause', w.flush);
    });
  }
  function watchVideo() {
    ytPlayer = null;
    var bunny = $('pcVideo').querySelector('iframe[data-bunny]');
    if (bunny) { watchBunny(bunny); return; }
    var frame = $('pcVideo').querySelector('iframe[src*="enablejsapi=1"]');
    if (!frame) return;
    var tries = 0;
    (function attach() {
      if (!frame.isConnected) return;
      if (!(window.YT && window.YT.Player)) {
        if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
          var s = document.createElement('script');
          s.src = 'https://www.youtube.com/iframe_api';
          document.head.appendChild(s);
        }
        if (++tries < 50) setTimeout(attach, 300);
        return;
      }
      var ended = null;
      var p = new window.YT.Player(frame, { events: {
        onReady: function () { if (frame.isConnected) ytPlayer = p; },
        onStateChange: function (e) { if (e.data === 0 && ended) { var go = ended; ended = null; go(); } else if (e.data === 1) ended = onEnd(frame); }
      } });
    })();
  }
  function advance() {
    if (state.guest) return;
    var next = state.lessons[state.lessons.indexOf(state.byOrd[state.current]) + 1];
    if (!state.done[state.current]) toggleDone();
    if (next) select(next.ord, false, true);
  }

  function select(ord, scroll, auto) {
    var l = state.byOrd[ord];
    if (!l) return;
    if (state.watch) { state.watch.flush(); state.watch = null; }
    state.current = ord;
    // a visitor's address is left alone, so signing in opens the account's own place
    if (!state.guest) { try { history.replaceState(null, '', location.pathname + location.search + '#l=' + ord); } catch (_) { /* file:// */ } }
    noteOpened(ord);
    var soon = videoSoon(l);
    $('pcVideo').hidden = hideVideo(l) && !soon;
    $('pcVideo').classList.toggle('pc-video--soon', soon);
    // going on by itself keeps the same player, so sound and full screen carry over
    var keep = !!(auto && ytPlayer && l.video_type === 'youtube' && l.video_id && !bunnyRef(l));
    if (keep) { ytPlayer.loadVideoById(l.video_id); ytPlayer.getIframe().title = l.title; }
    else $('pcVideo').innerHTML = soon ? '<p class="pc-video__soon"><i class="fa-solid fa-clapperboard" aria-hidden="true"></i><span>הסרטון של השיעור יעלה בקרוב</span></p>'
      : $('pcVideo').hidden ? '' : videoHtml(l, auto);
    if (!keep) watchVideo();
    // a visitor's line under the bar already says which lesson this is
    $('pcCrumbs').innerHTML = (state.guest ? '' : '<span class="pc-pos">שיעור ' + (state.lessons.indexOf(l) + 1) + ' מתוך ' + state.lessons.length + '</span> ') + crumbs(l);
    $('pcLessonTitle').textContent = l.title;
    // the line borrows the lesson title's ink, so it reads on any book's background
    $('pcVideo').style.color = '';
    if (soon) {
      var root = document.documentElement;
      root.classList.add('pc-still'); // a colour still in transition would be copied half way
      try { $('pcVideo').style.color = getComputedStyle($('pcLessonTitle')).color; } catch (_) { /* keep the default */ }
      root.classList.remove('pc-still');
    }
    var idx = state.lessons.indexOf(l);
    $('pcPrev').disabled = idx <= 0;
    $('pcNext').disabled = idx >= state.lessons.length - 1;
    renderDone();
    renderTabs();
    renderToc($('pcSearch').value);
    if (scroll) $('pcLesson').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderDone() {
    var d = !!state.done[state.current];
    var b = $('pcDone');
    b.innerHTML = d
      ? '<i class="fa-solid fa-circle-check" aria-hidden="true"></i> הושלם'
      : '<i class="fa-regular fa-circle" aria-hidden="true"></i> סמן כהושלם';
    b.setAttribute('aria-pressed', d ? 'true' : 'false');
    b.classList.toggle('is-done', d);
  }

  function renderTabs() {
    var practice = isPractice(state.byOrd[state.current]);
    $('pcTabs').hidden = practice;
    $('pcPanel').setAttribute('role', practice ? 'region' : 'tabpanel');
    if (practice) { $('pcPanel').setAttribute('aria-label', 'תרגול'); renderPractice(); return; }
    $('pcPanel').removeAttribute('aria-label');
    var tabs = state.guest ? TABS.filter(function (t) { return t.id !== 'coach' && t.id !== 'notes'; }) : TABS; // the teacher and the notes need an account
    $('pcTabs').innerHTML = tabs.map(function (t) {
      var sel = t.id === state.tab;
      return '<button type="button" role="tab" class="pc-tab' + (sel ? ' is-active' : '') + '" data-tab="' + t.id + '" aria-selected="' + sel + '">' +
        '<i class="fa-solid ' + t.icon + '" aria-hidden="true"></i><span>' + t.label + '</span></button>';
    }).join('');
    renderPanel();
  }

  function pendingNote() {
    return '<div class="pc-pending"><i class="fa-solid fa-hourglass-half" aria-hidden="true"></i>' +
      '<span>חומר הלימוד לשיעור הזה עוד לא הוכן. הכותרת והסרטון (אם יש) זמינים, הסיכום והתרגול יתווספו כשהתמלול יעובד.</span></div>';
  }

  // The element is kept per lesson, so an open exercise (and an answer still on
  // its way) survives a visit to another lesson.
  function renderPractice() {
    var ord = state.current;
    var p = $('pcPanel');
    p.innerHTML = '';
    if (state.practice[ord]) { p.appendChild(state.practice[ord]); return; }
    var view = state.practice[ord] = document.createElement('div');
    view.className = 'pc-limud';
    p.appendChild(view);
    var courseId = state.course.id;
    window.bwcLimud.mount({
      view: view, model: state.byOrd[ord].workbook.limud, showProblem: true, noExample: 'אין לשלב הזה דוגמה מהספר.',
      storeKey: 'bwc_pc_limud_v1:' + state.user.id + ':' + courseId + ':' + ord,
      exampleLink: function (e) {
        var src = state.byOrd[e.lessonOrd];
        return src ? '<a href="#l=' + src.ord + '">לשיעור: ' + esc(src.title) + '</a>' : '';
      },
      call: function (payload) {
        return window.bwcSupabase.auth.getSession().then(function (s) {
          var token = s && s.data && s.data.session && s.data.session.access_token;
          if (!token) return { status: 401, data: {} };
          return fetch('/api/limud', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
            body: JSON.stringify(Object.assign({ courseId: courseId, ord: ord }, payload)),
          }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, data: j }; });
          });
        });
      },
    });
  }

  function todayHtml(w) {
    return w && w.today
      ? '<section class="pc-today"><h3 class="pc-today__title"><i class="fa-solid fa-shoe-prints" aria-hidden="true"></i> הצעד להיום</h3><p>' + esc(w.today) + '</p></section>'
      : '';
  }
  function claimsHtml(w) {
    var list = w && Array.isArray(w.claims) ? w.claims.filter(function (c) { return c && c.claim; }) : [];
    return list.length
      ? '<details class="pc-claims"><summary>כדאי לדעת: טענות שנויות במחלוקת</summary><ul>' + list.map(function (c) {
          return '<li><strong>' + esc(c.claim) + '</strong>' + (c.note ? '<span>' + esc(c.note) + '</span>' : '') + '</li>';
        }).join('') + '</ul></details>'
      : '';
  }
  // Paragraphs only for lessons in the newer format; older summaries stay one block.
  function summaryHtml(l) {
    var w = l.workbook;
    var parts = w && (w.today || w.claims) ? l.summary.split(/\n\s*\n/) : [l.summary];
    return parts.map(function (t) { return '<p class="pc-text">' + esc(t) + '</p>'; }).join('');
  }

  function renderPanel() {
    renderTab();
    if (state.guest) { $('pcPanel').insertAdjacentHTML('beforeend', joinHtml()); return; }
    if (state.tab === 'summary' && bunnyRef(state.byOrd[state.current])) $('pcPanel').insertAdjacentHTML('beforeend', feedbackHtml());
    var i = state.lessons.indexOf(state.byOrd[state.current]);
    if ((state.tab === 'summary' || state.tab === 'workbook') && i < state.lessons.length - 1) {
      $('pcPanel').insertAdjacentHTML('beforeend', '<div class="pc-end"><button type="button" class="pc-btn pc-btn--primary" data-next>' +
        'לשיעור הבא <i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button></div>');
    }
  }
  function renderTab() {
    var l = state.byOrd[state.current];
    var p = $('pcPanel');
    var ready = l.content_status === 'ready';
    if (state.tab === 'summary') {
      p.innerHTML = todayHtml(l.workbook) + (ready && l.summary ? summaryHtml(l) : pendingNote());
    } else if (state.tab === 'points') {
      var pts = Array.isArray(l.key_points) ? l.key_points : [];
      p.innerHTML = pts.length ? '<ol class="pc-points">' + pts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : pendingNote();
    } else if (state.tab === 'quiz') {
      renderQuiz(p, l);
    } else if (state.tab === 'workbook') {
      var w = l.workbook;
      if (!w) { p.innerHTML = pendingNote(); return; }
      if (state.guest) { // the questions to read; writing and printing come with an account
        var list = function (title, items, tag, cls) {
          return Array.isArray(items) && items.length ? '<h3 class="pc-h3">' + title + '</h3><' + tag + ' class="pc-points' + cls + '">' +
            items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</' + tag + '>' : '';
        };
        p.innerHTML = todayHtml(w) + (w.intro ? '<p class="pc-text">' + esc(w.intro) + '</p>' : '') +
          list('תרגילים', w.exercises, 'ol', '') + list('שאלות לרפלקציה', w.reflection, 'ul', ' pc-points--q');
        return;
      }
      p.innerHTML = todayHtml(w) +
        (w.intro ? '<p class="pc-text">' + esc(w.intro) + '</p>' : '') +
        workHtml(l, 'תרגילים', w.exercises, 'e', 'ol', '') +
        workHtml(l, 'שאלות לרפלקציה', w.reflection, 'r', 'ul', ' pc-points--q');
      bindWork(p, l);
      var pb = document.createElement('button');
      pb.type = 'button'; pb.className = 'pc-btn pc-print-btn';
      pb.innerHTML = '<i class="fa-solid fa-print" aria-hidden="true"></i> להדפיס את חוברת העבודה של כל הספר';
      pb.addEventListener('click', printWorkbook);
      p.appendChild(pb);
    } else if (state.tab === 'notes') {
      renderNotes(p, l);
    } else if (state.tab === 'coach') {
      renderCoach(p, l);
    }
  }

  /* ----------------------------------------------------------- workbook
     What the learner writes stays on this device, under this account. The
     prompt is kept beside the answer, so an answer never moves to another
     question when a lesson is edited. */
  function workKey(l) { return 'bwc_pc_work_v1:' + state.user.id + ':' + state.course.id + ':' + l.ord; }
  function readWork(l) {
    try { return JSON.parse(localStorage.getItem(workKey(l)) || '{}') || {}; } catch (_) { return {}; }
  }
  function workHtml(l, title, list, kind, tag, cls) {
    if (!Array.isArray(list) || !list.length) return '';
    var saved = readWork(l);
    return '<h3 class="pc-h3">' + title + '</h3><' + tag + ' class="pc-points' + cls + '">' + list.map(function (x, i) {
      var v = saved[x] || '';
      return '<li><span id="pcW' + kind + i + '">' + esc(x) + '</span><textarea class="pc-write" rows="2" dir="auto" data-w="' + kind + i +
        '" aria-labelledby="pcW' + kind + i + '" placeholder="לכתוב כאן">' + esc(v) + '</textarea>' +
        (state.skin ? '<span class="pc-wmark" aria-hidden="true" data-on="' + (v ? 1 : 0) + '"></span>' : '') + '</li>';
    }).join('') + '</' + tag + '>';
  }
  /* The whole book's workbook as one printable document (the browser's print
     dialog also saves it as a PDF). Built here from the lessons already loaded,
     so no book text sits in a file. What the learner wrote on this device is
     printed in place; an empty answer gets ruled lines to write on. */
  function printWorkbook() {
    var old = $('pcPrint'); if (old) old.remove();
    var lines = function (n) { var h = ''; while (n--) h += '<span class="pp-line"></span>'; return h; };
    var part = function (title, list, saved, n) {
      if (!Array.isArray(list) || !list.length) return '';
      return '<h3>' + title + '</h3><ol>' + list.map(function (x) {
        var v = (saved[x] || '').trim();
        return '<li><p>' + esc(x) + '</p>' + (v ? '<div class="pp-ans" dir="auto">' + esc(v) + '</div>' : lines(n)) + '</li>';
      }).join('') + '</ol>';
    };
    var n = 0, body = state.lessons.map(function (l) {
      var w = l.workbook;
      if (!w || isPractice(l) || !(w.today || (w.exercises || []).length || (w.reflection || []).length)) return '';
      var saved = readWork(l); n++;
      return '<section class="pp-lesson"><p class="pp-n">שיעור ' + n + '</p><h2>' + esc(l.title) + '</h2>' +
        (w.today ? '<p class="pp-today"><b>הצעד להיום:</b> ' + esc(w.today) + '</p>' : '') +
        (w.intro ? '<p class="pp-intro">' + esc(w.intro) + '</p>' : '') +
        part('תרגילים', w.exercises, saved, 5) + part('שאלות לרפלקציה', w.reflection, saved, 3) + '</section>';
    }).join('');
    if (!body) return;
    var d = document.createElement('div');
    d.id = 'pcPrint'; d.setAttribute('dir', 'rtl'); d.setAttribute('lang', 'he');
    d.innerHTML = '<section class="pp-cover"><p class="pp-kicker">חוברת עבודה</p><h1>' + esc(state.course.title) + '</h1>' +
      (state.course.author ? '<p class="pp-author">' + esc(state.course.author) + '</p>' : '') +
      (state.course.subtitle ? '<p class="pp-sub">' + esc(state.course.subtitle) + '</p>' : '') +
      '<p class="pp-count">' + n + ' שיעורים</p><p class="pp-name">שם: <span class="pp-line"></span></p></section>' + body;
    document.body.appendChild(d);
    document.documentElement.classList.add('pc-printing');
    var done = function () { document.documentElement.classList.remove('pc-printing'); d.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); }, 60);
  }
  window.bwcPrintWorkbook = printWorkbook;
  function grow(ta) { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 2) + 'px'; }
  function bindWork(p, l) {
    var boxes = p.querySelectorAll('.pc-write');
    if (!boxes.length) return;
    var note = document.createElement('p');
    note.className = 'pc-saved'; note.setAttribute('role', 'status');
    note.textContent = 'מה שכותבים נשמר לבד במכשיר הזה.';
    p.appendChild(note);
    boxes.forEach(function (ta) {
      var q = $('pcW' + ta.dataset.w).textContent;
      var mark = ta.nextElementSibling;
      var paint = function (on) { if (mark) { mark.dataset.on = on ? 1 : 0; skinCall('write', [mark, on]); } };
      grow(ta);
      paint(!!ta.value.trim());
      ta.addEventListener('input', function () {
        grow(ta);
        var all = readWork(l); // Read again: another tab may have written meanwhile.
        if (ta.value.trim()) all[q] = ta.value; else delete all[q];
        try {
          if (Object.keys(all).length) localStorage.setItem(workKey(l), JSON.stringify(all)); else localStorage.removeItem(workKey(l));
          note.textContent = 'נשמר במכשיר הזה.'; note.classList.remove('is-bad');
          paint(!!ta.value.trim());
        } catch (_) { paint(false); note.textContent = 'לא הצלחנו לשמור במכשיר. כדאי להעתיק את הטקסט למקום אחר.'; note.classList.add('is-bad'); }
      });
    });
  }

  /* -------------------------------------------------------------- notes
     One free page per lesson. Saved on this device at every key, and in the
     account a moment later (migration 021), so the phone and the computer show
     the same page. "dirty" = written here and not yet in the account. When both
     sides were written meanwhile, both texts are kept, nothing is overwritten. */
  var NOTE_MAX = 20000, noteTimer = null;
  function notesKey() { return 'bwc_pc_notes_v1:' + state.user.id + ':' + state.course.id; }
  function readNotes() { try { return JSON.parse(localStorage.getItem(notesKey()) || '{}') || {}; } catch (_) { return {}; } }
  function writeNotes(all) { try { localStorage.setItem(notesKey(), JSON.stringify(all)); return true; } catch (_) { return false; } }
  function mergeNotes(rows) {
    var all = readNotes();
    rows.forEach(function (r) {
      var mine = all[r.ord];
      if (!mine || !mine.dirty) { all[r.ord] = { body: r.body, at: r.updated_at }; return; }
      joinNote(mine, r);
    });
    writeNotes(all);
    Object.keys(all).forEach(function (o) { if (all[o].dirty) sendNote(Number(o)); });
  }
  // Written here and, since then, also on another device: keep both.
  function joinNote(mine, r) {
    var seen = mine.base && new Date(mine.base).getTime() === new Date(r.updated_at).getTime();
    if (!seen && r.body && mine.body.indexOf(r.body) < 0) mine.body = (r.body + '\n\n' + mine.body).slice(0, NOTE_MAX);
    mine.base = r.updated_at;
  }
  // Resolves to true when the account has exactly what this device has.
  function sendNote(ord) {
    var key = notesKey(), uid = state.user.id, cid = state.course.id, n = readNotes()[ord], at;
    if (!n || !n.dirty) return Promise.resolve(true);
    var table = function () { return window.bwcSupabase.from('private_course_notes'); };
    return Promise.resolve(table().select('ord,body,updated_at').eq('course_id', cid).eq('ord', ord)).then(function (res) {
      if (!res || res.error) return { error: true };
      if (!state.user || notesKey() !== key) return { error: true };
      var all = readNotes(), was = all[ord].body;
      n = all[ord];
      if (res.data && res.data[0]) joinNote(n, res.data[0]);
      if (n.body !== was) { var ta = $('pcNote'); if (ta && state.current === ord) { ta.value = n.body; grow(ta); } }
      writeNotes(all); n = { body: n.body }; at = new Date().toISOString();
      return table().upsert({ user_id: uid, course_id: cid, ord: ord, body: n.body, updated_at: at }, { onConflict: 'user_id,course_id,ord' });
    }).then(function (res) {
        if (!res || res.error) return false;
        if (!state.user || notesKey() !== key) return true;
        var all = readNotes(), now = all[ord];
        if (!now || now.body !== n.body) { if (now) { now.base = at; writeNotes(all); } return false; }
        all[ord] = { body: n.body, at: at }; writeNotes(all);
        return true;
      }).catch(function () { return false; });
  }
  function renderNotes(p, l) {
    var mine = readNotes()[l.ord] || { body: '' };
    p.innerHTML = '<label class="pc-h3 pc-notes__label" for="pcNote">ההערות שלי לשיעור הזה</label>' +
      '<p class="pc-notes__hint">מה פגש אותך כאן? איפה זה קורה אצלך? ומה לא התחבר? אפשר לכתוב חופשי, רק מי שכתב רואה את זה.</p>' +
      '<textarea class="pc-write pc-notes" id="pcNote" rows="7" dir="auto" maxlength="' + NOTE_MAX + '" placeholder="לכתוב כאן">' + esc(mine.body) + '</textarea>' +
      '<p class="pc-saved" id="pcNoteState" role="status"></p><div id="pcNoteAll"></div>';
    var ta = $('pcNote'), st = $('pcNoteState');
    var say = function (t, bad) { st.textContent = t; st.classList.toggle('is-bad', !!bad); };
    var send = function () {
      sendNote(l.ord).then(function (ok) {
        if (!ta.isConnected) return;
        if (ok) say('נשמר בחשבון.'); else say('נשמר במכשיר הזה. יישמר גם בחשבון כשיהיה חיבור.');
      });
    };
    grow(ta);
    say(mine.dirty ? 'נשמר במכשיר הזה. יישמר גם בחשבון כשיהיה חיבור.' : 'מה שכותבים נשמר לבד, ומופיע גם במכשירים האחרים שלך.');
    ta.addEventListener('input', function () {
      grow(ta);
      var all = readNotes(), old = all[l.ord] || {};
      all[l.ord] = { body: ta.value, dirty: true, base: old.dirty ? old.base : old.at };
      if (!writeNotes(all)) { say('לא הצלחנו לשמור במכשיר. כדאי להעתיק את הטקסט למקום אחר.', true); return; }
      say('שומר…');
      clearTimeout(noteTimer); noteTimer = setTimeout(send, 900);
    });
    ta.addEventListener('blur', function () { if ((readNotes()[l.ord] || {}).dirty) { clearTimeout(noteTimer); send(); } });
    var all = readNotes();
    var rest = state.lessons.filter(function (x) { return x.ord !== l.ord && all[x.ord] && all[x.ord].body.trim(); });
    if (rest.length) {
      $('pcNoteAll').innerHTML = '<h3 class="pc-h3">מה כתבתי בשיעורים אחרים</h3><ul class="pc-notes__list">' + rest.map(function (x) {
        return '<li><a href="#l=' + x.ord + '">' + esc(x.title) + '</a><p dir="auto">' + esc(all[x.ord].body.trim()) + '</p></li>';
      }).join('') + '</ul>';
    }
  }

  function renderQuiz(p, l) {
    var qs = Array.isArray(l.practice_questions) ? l.practice_questions : [];
    if (!qs.length) { p.innerHTML = pendingNote(); return; }
    p.innerHTML = qs.map(function (q, qi) {
      return '<div class="pc-q" role="group" aria-labelledby="pcQ' + qi + '" data-q="' + qi + '"><p class="pc-q__t" id="pcQ' + qi + '">' + (qi + 1) + '. ' + esc(q.q) + '</p>' +
        (q.options || []).map(function (o, oi) {
          return '<button type="button" class="pc-opt" data-q="' + qi + '" data-o="' + oi + '">' + esc(o) + '</button>';
        }).join('') +
        '<div class="pc-q__explain" hidden></div></div>';
    }).join('') + '<div class="pc-q__score" id="pcScore" role="status"></div>';
  }

  function answer(qi, oi) {
    var l = state.byOrd[state.current];
    var q = l.practice_questions[qi];
    var fs = $('pcPanel').querySelector('.pc-q[data-q="' + qi + '"]');
    if (!fs || fs.classList.contains('is-answered')) return;
    fs.classList.add('is-answered');
    var right = oi === q.correct;
    fs.classList.add(right ? 'is-right' : 'is-wrong');
    Array.prototype.forEach.call(fs.querySelectorAll('.pc-opt'), function (b) {
      var o = Number(b.getAttribute('data-o'));
      b.disabled = true;
      var tag = '';
      if (o === q.correct) { b.classList.add('is-correct'); tag = right ? '✓ בחרת נכון' : '✓ התשובה הנכונה'; }
      else if (o === oi) { b.classList.add('is-chosen-wrong'); tag = '✕ הבחירה שלך'; }
      if (tag) b.insertAdjacentHTML('beforeend', '<span class="pc-opt__tag">' + tag + '</span>');
    });
    var ex = fs.querySelector('.pc-q__explain');
    ex.hidden = false;
    ex.innerHTML = '<strong>' + (right ? 'נכון.' : 'לא בדיוק.') + '</strong> ' + esc(q.explain || '');
    var all = $('pcPanel').querySelectorAll('.pc-q');
    var answered = $('pcPanel').querySelectorAll('.pc-q.is-answered');
    if (all.length === answered.length) {
      var r = $('pcPanel').querySelectorAll('.pc-q.is-right').length;
      $('pcScore').textContent = r + ' מתוך ' + all.length + ' נכונות';
    }
  }

  /* --------------------------------------------------------------- coach */
  function renderCoach(p, l) {
    if (window.bwcApi && !window.bwcApi.available) { p.innerHTML = window.bwcApi.unavailableHtml(); return; }
    if (l.content_status !== 'ready') { p.innerHTML = pendingNote(); return; }
    var msgs = state.chat[l.ord] || [];
    p.innerHTML =
      '<div class="pc-chat" id="pcChat">' +
        (msgs.length ? msgs.map(msgHtml).join('') : '<p class="pc-chat__hint">שאל שאלה על השיעור. התשובות מבוססות רק על חומר השיעור הזה.</p>') +
      '</div>' +
      '<div class="pc-chat__form">' +
        '<textarea id="pcAsk" rows="2" placeholder="מה תרצה להבין לעומק?" aria-label="שאלה לשיעור"></textarea>' +
        '<button type="button" class="pc-btn pc-btn--primary" id="pcSend"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i> שלח</button>' +
      '</div>';
    var ta = $('pcAsk');
    if (window.bwcComposer) window.bwcComposer.enhance(ta, { onSend: send, draftKey: 'bwc_pc_draft_' + l.ord });
    $('pcSend').addEventListener('click', send);
  }
  function msgHtml(m) {
    return '<div class="pc-msg pc-msg--' + (m.role === 'user' ? 'user' : 'ai') + (m.error ? ' pc-msg--error' : '') + '">' + esc(m.content) + '</div>';
  }

  var sending = false;
  function send() {
    if (sending) return;
    var ta = $('pcAsk');
    var question = ta ? ta.value.trim() : '';
    if (!question) return;
    var l = state.byOrd[state.current];
    var ord = l.ord;
    var list = state.chat[ord] || (state.chat[ord] = []);
    var history = list.filter(function (m) { return !m.error; }).map(function (m) { return { role: m.role, content: m.content }; });
    list.push({ role: 'user', content: question });
    ta.value = '';
    if (ta._bwcComposer) { ta._bwcComposer.clearDraft(); ta._bwcComposer.grow(); }
    sending = true;
    redrawChat(true);
    window.bwcSupabase.auth.getSession().then(function (s) {
      var token = s && s.data && s.data.session && s.data.session.access_token;
      return fetch('/api/private-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ courseId: state.course.id, ord: ord, question: question, history: history }),
      });
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false }; }).then(function (j) { return { status: r.status, j: j }; });
    }).then(function (res) {
      if (res.j && res.j.ok) list.push({ role: 'assistant', content: res.j.answer });
      else list.push({ role: 'assistant', error: true, content: res.status === 429 ? 'יותר מדי שאלות בדקה האחרונה. נסה שוב עוד רגע.' : 'לא הצלחתי לענות כרגע. נסה שוב.' });
    }).catch(function () {
      list.push({ role: 'assistant', error: true, content: 'אין חיבור לשרת כרגע. נסה שוב.' });
    }).then(function () {
      sending = false;
      if (state.current === ord && state.tab === 'coach') redrawChat(false);
    });
  }
  function redrawChat(waiting) {
    var box = $('pcChat');
    if (!box) return;
    var msgs = state.chat[state.current] || [];
    box.innerHTML = msgs.map(msgHtml).join('') +
      (waiting ? '<div class="pc-msg pc-msg--ai pc-msg--wait"><i class="fa-solid fa-ellipsis fa-fade" aria-hidden="true"></i> חושב…</div>' : '');
    box.scrollTop = box.scrollHeight;
    var b = $('pcSend');
    if (b) b.disabled = !!waiting;
  }

  /* ------------------------------------------------------------ progress */
  function toggleDone() {
    var ord = state.current;
    var sb = window.bwcSupabase;
    var was = !!state.done[ord];
    if (was) delete state.done[ord]; else state.done[ord] = true;
    writeLocalDone();
    renderDone(); renderProgress(state.lessons.indexOf(state.byOrd[ord])); renderToc($('pcSearch').value);
    /* a screen reader hears the result, since the drawing and the bar change silently */
    var say = $('pcSay'), n = state.lessons.filter(function (l) { return state.done[l.ord]; }).length;
    if (say) say.textContent = (was ? 'הסימון הוסר. ' : 'השיעור הושלם. ') + n + ' מתוך ' + state.lessons.length + ' שיעורים הושלמו.';
    var op = was
      ? sb.from('private_course_progress').delete().eq('course_id', state.course.id).eq('ord', ord)
      : sb.from('private_course_progress').upsert({ user_id: state.user.id, course_id: state.course.id, ord: ord }, { onConflict: 'user_id,course_id,ord', ignoreDuplicates: true });
    op.then(function (r) { if (r && r.error) console.warn('[private-course] progress not saved', r.error.message); });
  }

  /* -------------------------------------------------------------- wiring */
  function wire() {
    $('pcToc').addEventListener('click', function (e) {
      var b = e.target.closest('.pc-les');
      if (b) select(Number(b.getAttribute('data-ord')), window.matchMedia('(max-width: 960px)').matches);
    });
    document.addEventListener('submit', function (e) { if (e.target.id === 'pcFeedback') { e.preventDefault(); sendFeedback(e.target); } });
    $('pcTabs').addEventListener('click', function (e) {
      var b = e.target.closest('.pc-tab');
      if (!b) return;
      state.tab = b.getAttribute('data-tab');
      renderTabs();
    });
    $('pcPanel').addEventListener('click', function (e) {
      var j = e.target.closest('[data-join]');
      if (j) { join(j.getAttribute('data-join')); return; }
      if (e.target.closest('[data-next]')) { step(1); return; }
      var b = e.target.closest('.pc-opt');
      if (b) answer(Number(b.getAttribute('data-q')), Number(b.getAttribute('data-o')));
      var link = e.target.closest('.lmd-src a'); // from a practice step to its chapter, at the top
      if (link) { e.preventDefault(); select(Number(link.hash.slice(3)), true); }
    });
    $('pcDone').addEventListener('click', toggleDone);
    $('pcPrev').addEventListener('click', function () { step(-1); });
    $('pcNext').addEventListener('click', function () { step(1); });
    $('pcSearch').addEventListener('input', function (e) { renderToc(e.target.value); });
    window.addEventListener('hashchange', function () {
      var o = ordFromHash();
      if (o && o !== state.current && state.byOrd[o]) select(o, false);
    });
  }
  function step(d) {
    var i = state.lessons.indexOf(state.byOrd[state.current]) + d;
    if (i >= 0 && i < state.lessons.length) select(state.lessons[i].ord, true);
  }

  function boot() {
    wire();
    if (!window.bwcAuth || !window.bwcSupabase) { showNotFound(); return; }
    window.bwcAuth.ready().then(function () { load(window.bwcAuth.getUser()); });
    window.bwcAuth.onChange(load);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
