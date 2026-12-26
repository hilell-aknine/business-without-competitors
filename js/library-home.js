/* ==========================================================================
   library-home.js: the library, the site's first screen (index.html).

   What is on the shelves:
     * "עסק ללא מתחרים", built in, open to everyone, player: course.html
     * rows of private_courses, player: pages/private-course.html. The database
       decides which rows this account gets (migrations 015 and 018), this file
       only draws them.

   Works before migration 018 too: a missing column reads as undefined, so the
   item is private, sits on the last shelf and has no private/open switch.

   A visitor who is not signed in also sees the open courses (database function
   guest_open_shelf); each opens on its first lesson. Without the function the
   shelf is as before.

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
  var granted = {};                   // course id -> true, a personal grant
  var canSwitch = {};                 // course id -> true
  var admin = false;
  var courseAt = '';                  // last completed lesson of the built-in course
  var teasers = {};                   // 'course|lesson' -> {hook, cta} of that lesson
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
      // "coming soon" (migration 022): the lessons are closed in the database, except for a personal grant
      soon: row.soon === true, locked: row.soon === true && !granted[row.id],
      lessons: lessonOrds(row).map(function (n) { return { key: n }; }), done: p.done,
      // a visitor's row has no structure, only the number of lessons and the line of the first one
      count: user ? 0 : row.lesson_count, guest: !user, hook: user ? '' : row.hook,
      last: last && { key: last.ord }, at: Math.max(time(last && last.at), time(p.at)),
    };
  }

  function mindsetItem(b) {
    return {
      id: 'ms-' + b.id, title: b.title, author: b.author, kind: 'book', topic: b.topic, about: b.about, cloth: b.cloth,
      // A visitor who is not signed in is sent to sign in or register here, not out to MindSet.
      open: true, outside: !!user, login: !user, // Without an account there, /book sends to the home page; /preview opens a first lesson.
      href: user ? 'https://mindset-omega.vercel.app/' + (admin ? 'book/' : 'preview/') + encodeURIComponent(b.id) : '#login',
      lessons: [], done: {}, count: b.lessons, at: 0,
    };
  }

  function items() {
    var list = rows.slice().sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); }).map(rowItem);
    list.unshift(mainItem());
    // Our own stand in the middle of the shelf, with books on both sides.
    // A book that is already a full course here is not shown again as a link.
    var own = {}; list.forEach(function (it) { own[it.id] = true; });
    var more = (window.MINDSET_BOOKS || []).filter(function (b) { return !own[b.id]; }).map(mindsetItem), half = Math.floor(more.length / 2);
    list = more.slice(0, half).concat(list, more.slice(half));
    list.forEach(function (it, i) {
      it.tone = i % 4;
      it.total = it.count || it.lessons.length;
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
    if (it.locked) return kind + ' · בקרוב';
    if (!it.total) return kind;
    if (it.status === 'done') return kind + ' · הושלם';
    if (it.status === 'mid') return kind + ' · ' + it.doneN + ' מתוך ' + it.total;
    return kind + ' · ' + it.total + ' שיעורים';
  }

  function book(it) {
    var cloth = it.cloth == null ? '' : ' lib-cloth lib-cloth--' + it.cloth;
    var course = esc(it.id || 'main');
    var pct = it.total ? it.doneN / it.total * 100 : 0;
    return '<li class="shelf-book" data-book="' + course + '"><div class="shelf-push"><div class="shelf-box">' +
      '<span class="shelf-face lib-cover lib-cover--' + it.tone + cloth + '" data-course="' + course + '" aria-hidden="true">' +
        '<span class="lib-cover__title' + (it.title.length > 26 ? ' is-long' : '') + '">' + esc(it.title) + '</span>' +
        (it.author ? '<span class="lib-cover__author">' + esc(it.author) + '</span>' : '') + art(it) + '</span>' +
      '<span class="shelf-spine lib-cover--' + it.tone + cloth + '" data-spine="' + course + '" aria-hidden="true">' +
        (pct ? '<span class="shelf-fill" style="block-size:' + pct.toFixed(1) + '%"></span>' : '') +
        '<span class="shelf-spine__title">' + esc(it.title) + '</span></span>' +
      '</div></div>' +
      // The click sits on a flat link: a face turned 90 degrees has almost no area to hit.
      '<a class="shelf-hit"' + (it.locked ? ' role="link" aria-disabled="true"' : ' href="' + esc(it.href) + '"') + (it.outside ? ' target="_blank" rel="noopener"' : '') + '>' +
        '<span class="lib-sr">' + esc(it.title + (it.author ? ', ' + it.author : '') + '. ' + progressText(it)) + '</span></a>' + soonTag(it) + '</li>';
  }

  function soonTag(it) {
    return it.soon ? '<span class="shelf-soon" aria-hidden="true"><i class="fa-solid fa-lock"></i> בקרוב</span>' : '';
  }

  function panel(it) {
    if (it.locked) {
      return '<span class="shelf-go shelf-go--soon"><i class="fa-solid fa-lock" aria-hidden="true"></i> בקרוב</span>' +
        '<div class="shelf-info__text"><h2>' + esc(it.title) + '</h2><p class="lib-meta">' +
        esc((it.author ? it.author + ' · ' : '') + 'השיעורים והסרטונים בהכנה') + '</p></div>';
    }
    var pct = it.total ? it.doneN / it.total * 100 : 0;
    // every book keeps its own place: the button goes straight to the lesson to continue from
    var go = !it.outside && (it.last || it.doneN) ? nextLesson(it) : null, href = go ? resumeHref(it, go) : it.href;
    var t = (it.guest ? { hook: it.hook, cta: 'לקרוא את השיעור הראשון' } : teaser(it, go || nextLesson(it))) || {};
    return '<a class="shelf-go" href="' + esc(href) + '"' + (it.outside ? ' target="_blank" rel="noopener"' : '') + '>' +
        esc(t.cta || (it.login ? 'להתחבר כדי ללמוד' : it.outside ? 'לפתוח במיינדסט' : go || it.doneN ? 'להמשיך ללמוד' : 'לפתוח')) + '</a>' +
      '<div class="shelf-info__text"><h2' + (t.hook ? ' class="lib-sr"' : '') + '>' + esc(it.title) + '</h2>' +
      (t.hook ? '<p class="shelf-hook">' + esc(t.hook) + '</p>' :
        '<p class="lib-meta">' + (it.open ? '' : '<i class="fa-solid fa-lock" aria-hidden="true"></i> פרטי · ') + (it.soon ? 'נעול לאחרים, בקרוב · ' : '') +
          esc((it.author ? it.author + ' · ' : '') + progressText(it)) + '</p>') +
      (canSwitch[it.id] ? '<button type="button" class="lib-link" data-switch="' + esc(it.id) + '">' + (it.open ? 'להחזיר לפרטי' : 'לפתוח לכולם') + '</button>' : '') + '</div>';
  }

  // The curiosity line and the button's words are course text: they stay in the
  // lesson's row (workbook.hook, workbook.cta) and are read for the open book
  // only, after the shelf is drawn. Nothing there, or no right to read it: the
  // usual button and line stay.
  function teaser(it, l) {
    if (!user || !it.id || it.outside || !l) return null;
    var key = it.id + '|' + l.key, mine = teasers;
    if (mine[key]) return mine[key];
    var t = mine[key] = {};
    var text = function (v) { return typeof v === 'string' ? v.trim() : ''; };
    var failed = function () { delete mine[key]; };
    window.bwcSupabase.from('private_course_lessons').select('workbook').eq('course_id', it.id).eq('ord', l.key).limit(1).then(function (r) {
      if (!r || r.error) return failed();
      var w = r.data && r.data[0] && r.data[0].workbook || {};
      t.hook = text(w.hook); t.cta = text(w.cta);
      if (teasers === mine && (t.hook || t.cta)) repaint();
    }, failed);
    return t;
  }
  function repaint() {
    var i = activeIndex(), box = $('shelfInfo');
    if (i < 0) return;
    var had = box.contains(document.activeElement) && document.activeElement.className;
    put('shelfInfo', panel(onShelf[i]));
    var again = had && box.querySelector('.' + had);
    if (again) again.focus({ preventScroll: true });
  }

  /* --------------------------------------------------------------- shelf
     The 3D shelf of MindSet: closed books show their spine, the one in the
     middle comes forward and turns its cover. Three things keep it smooth:
     a book's place never changes width (neighbours move by transform only),
     every book has its own perspective, and the click is on a flat link. */
  var topic = '';
  var onShelf = [];
  var activeId = null;
  var holding = false;                // our own jump, not the reader's scroll
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  function places() { return Array.prototype.slice.call(document.querySelectorAll('.shelf-book')); }
  function offset(el) {
    var t = $('shelfTrack').getBoundingClientRect(), r = el.getBoundingClientRect();
    return r.left + r.width / 2 - (t.left + t.width / 2);
  }
  function setActive(i) {
    var it = onShelf[i];
    if (!it) return;
    activeId = it.id;
    places().forEach(function (el, n) {
      el.classList.toggle('is-active', n === i);
      el.classList.toggle('is-before', n < i);
      el.classList.toggle('is-after', n > i);
      el.querySelector('.shelf-hit').tabIndex = n === i ? 0 : -1;   // one Tab stop, arrows move
      // A closed book shows only its spine, so its cover picture is fetched when it comes within two places.
      if (Math.abs(n - i) <= 2) el.classList.add('is-near');
    });
    put('shelfInfo', panel(it));
  }
  function center(i, jump) {
    var el = places()[i];
    var by = el ? offset(el) : 0;
    // Under scroll snapping a scrollBy of a fraction of a pixel goes on to the next book, so a book already there stays.
    if (Math.abs(by) >= 1) $('shelfTrack').scrollBy({ left: by, behavior: jump || still.matches ? 'instant' : 'smooth' });
  }
  function activeIndex() { return onShelf.findIndex(function (x) { return x.id === activeId; }); }
  function nearest() {
    var best = 0, d = Infinity;
    places().forEach(function (el, i) { var o = Math.abs(offset(el)); if (o < d) { d = o; best = i; } });
    return best;
  }

  function renderShelves(all) {
    var topics = [];
    all.forEach(function (it) { if (topics.indexOf(it.topic) === -1) topics.push(it.topic); });
    topics.sort(function (a, b) { return (a === OTHER) - (b === OTHER); });
    if (topics.indexOf(topic) === -1) topic = '';
    var many = all.length > MANY;
    $('libSearchBtn').hidden = $('libTopics').hidden = !many;
    $('libMenuBtn').classList.toggle('has-filter', !!(many && topic));
    put('libTopics', [''].concat(topics).map(function (t) {
      return '<button type="button" data-topic="' + esc(t) + '" aria-pressed="' + (t === topic) + '">' + esc(t || 'הכול') + '</button>';
    }).join(''));

    var q = many ? $('libSearch').value.trim().toLowerCase() : '';
    var list = all.filter(function (it) {
      return (!many || !topic || it.topic === topic) &&
        (!q || [it.title, it.author, it.topic, KINDS[it.kind]].join(' ').toLowerCase().indexOf(q) !== -1);
    });
    $('libShelf').hidden = !list.length;
    $('libEmpty').hidden = !!list.length;
    var same = onShelf.map(function (x) { return x.id; }).join() === list.map(function (x) { return x.id; }).join();
    onShelf = list;
    if (!list.length) return;
    put('shelfTrack', list.map(book).join(''));
    var i = same || !user ? activeIndex() : -1;   // a visitor keeps the book in hand when the open courses arrive
    if (i < 0) {      // the last one studied, else the first of ours, else the middle
      var recent = list.filter(function (x) { return x.at && !x.locked && nextLesson(x); }).sort(function (a, b) { return b.at - a.at; })[0];
      i = recent ? list.indexOf(recent) : list.findIndex(function (x) { return !x.outside && !x.login; });
      if (i < 0) i = Math.floor(list.length / 2);
    }
    setActive(i);
    // Safari snaps back to the first book when the list is new, so once more
    // after it has laid the shelf out.
    holding = true;
    center(i, true);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      center(activeIndex(), true);
      requestAnimationFrame(function () { holding = false; });
    }); });
  }

  function wireShelf() {
    var track = $('shelfTrack'), waiting = 0;
    track.addEventListener('scroll', function () {
      if (waiting) return;
      waiting = requestAnimationFrame(function () { waiting = 0; if (holding) return; var i = nearest(); if (onShelf[i] && onShelf[i].id !== activeId) setActive(i); });
    }, { passive: true });
    // Dragging with a mouse; a finger scrolls by itself.
    var from = null, dragged = false;
    track.addEventListener('pointerdown', function (e) { dragged = false; if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, at: track.scrollLeft }; });
    window.addEventListener('pointermove', function (e) {
      if (!from) return;
      if (Math.abs(e.clientX - from.x) > 5) { dragged = true; track.classList.add('is-dragged'); }
      if (dragged) track.scrollLeft = from.at - (e.clientX - from.x);
    });
    window.addEventListener('pointerup', function () {
      if (!from) return;
      from = null;
      if (dragged) { center(nearest()); setTimeout(function () { track.classList.remove('is-dragged'); }, 350); }
    });
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    track.addEventListener('click', function (e) {
      var el = e.target.closest('.shelf-book');
      if (!el) return;
      if (dragged) { e.preventDefault(); dragged = false; return; }
      if (e.ctrlKey || e.metaKey || e.detail === 0) return;      // Enter is only possible on the open one
      if (!el.classList.contains('is-active')) { e.preventDefault(); center(places().indexOf(el)); }
    });
    track.addEventListener('keydown', function (e) {
      var step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
      var i = activeIndex() + step;
      if (!step || !onShelf[i]) return;
      e.preventDefault();
      setActive(i);
      places()[i].querySelector('.shelf-hit').focus({ preventScroll: true });
      center(i, true);
    });
    $('shelfPrev').addEventListener('click', function () { center(Math.max(0, activeIndex() - 1)); });
    $('shelfNext').addEventListener('click', function () { center(Math.min(onShelf.length - 1, activeIndex() + 1)); });
    window.addEventListener('resize', function () { center(activeIndex(), true); });
    $('libTopics').addEventListener('click', function (e) {
      var b = e.target.closest('[data-topic]');
      if (!b) return;
      topic = b.getAttribute('data-topic');
      render();
      var again = $('libTopics').querySelector('[aria-pressed="true"]');
      if (again) again.focus({ preventScroll: true });
    });
  }

  // The lesson to open: the last one opened if it is not done, else the first
  // one not done after it, else the first one not done at all.
  function nextLesson(it) {
    var open = it.lessons.filter(function (l) { return !it.done[l.key]; });
    if (!open.length) return null;
    var from = it.last ? it.lessons.findIndex(function (l) { return l.key === it.last.key; }) : -1;
    return it.lessons.find(function (l, i) { return i >= from && !it.done[l.key]; }) || open[0];
  }

  function resumeHref(it, l) {
    if (it.id) return it.href + '#l=' + l.key;
    var href = it.href + '#lesson=' + l.key;
    if (it.last && it.last.key === l.key) { // same minute, same teacher
      if (it.last.seconds) href += '&t=' + it.last.seconds;
      if (it.last.variant) href += '&v=' + it.last.variant;
    }
    return href;
  }

  function render() {
    var list = items();
    $('libGuest').hidden = !!user;
    renderShelves(list);
    $('libShelf').setAttribute('aria-busy', 'false');
  }

  /* ---------------------------------------------------------------- load */
  function note(text) { $('libNote').textContent = text || ''; }

  function load(u) {
    var id = u ? u.id : null;
    if (loadedFor === id) return;
    loadedFor = id;
    user = u || null;
    rows = []; progress = {}; granted = {}; canSwitch = {}; admin = false; courseAt = ''; teasers = {};
    note('');
    if (!user) { render(); loadOpen(); return; }

    var sb = window.bwcSupabase;
    var ask = function (q) { return q.then(function (r) { return r || { error: true }; }, function () { return { error: true }; }); };
    Promise.all([
      ask(sb.from('private_courses').select('*').order('created_at')),
      ask(sb.from('private_course_progress').select('course_id,ord,completed_at').eq('user_id', id)),
      ask(sb.from('private_course_access').select('course_id').eq('user_id', id)),
      ask(sb.rpc('is_admin', { uid: id })),
      ask(sb.from('course_progress').select('completed_at').eq('user_id', id).order('completed_at', { ascending: false }).limit(1)),
      ask(sb.from('private_course_last').select('course_id,ord,at').eq('user_id', id)),
    ]).then(function (r) {
      if (loadedFor !== id) return;
      // the account's "last lesson" wins over this device's copy when it is newer (migration 020)
      try {
        var lk = 'bwc_pc_last_v1:' + id, all = JSON.parse(localStorage.getItem(lk) || '{}') || {};
        (r[5].data || []).forEach(function (x) {
          if (!all[x.course_id] || time(x.at) > time(all[x.course_id].at)) all[x.course_id] = { ord: x.ord, at: x.at };
        });
        localStorage.setItem(lk, JSON.stringify(all));
      } catch (_) { /* private mode */ }
      rows = r[0].data || [];
      (r[1].data || []).forEach(function (p) {
        var c = progress[p.course_id] || (progress[p.course_id] = { done: {}, at: '' });
        c.done[p.ord] = true;
        if (time(p.completed_at) > time(c.at)) c.at = p.completed_at;
      });
      admin = r[3].data === true;
      (r[2].data || []).forEach(function (a) { granted[a.course_id] = true; });
      // The switch needs an admin, a grant, and migration 018 in place.
      if (r[3].data === true) (r[2].data || []).forEach(function (a) {
        if (rows.some(function (c) { return c.id === a.course_id && c.visibility; })) canSwitch[a.course_id] = true;
      });
      courseAt = r[4].data && r[4].data[0] ? r[4].data[0].completed_at : '';
      if (r[0].error) note('חלק מהספרייה לא נטען. כדאי לרענן את הדף.');
      render();
    });
  }

  // The open courses for a visitor. No function yet (or no network): nothing changes.
  function loadOpen() {
    if (!window.bwcSupabase) return;
    var ignore = function () {};
    window.bwcSupabase.rpc('guest_open_shelf').then(function (r) {
      if (user || loadedFor !== null || !r || r.error || !Array.isArray(r.data) || !r.data.length) return;
      rows = r.data.map(function (c) { c.visibility = 'open'; return c; });
      render();
    }, ignore);
  }

  /* -------------------------------------------------------------- switch */
  var pending = null;
  function switchButton() { return $('shelfInfo').querySelector('[data-switch]'); }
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
      .then(function () { var b = switchButton(); if (b) b.focus(); });
  }

  /* ------------------------------------------------ the search and the menu */
  function openSearch(on) {
    $('libTools').hidden = !on;
    $('libSearchBtn').setAttribute('aria-expanded', String(on));
    if (on) { openMenu(false); $('libSearch').focus(); }
    else if ($('libSearch').value) { $('libSearch').value = ''; render(); }
  }
  function openMenu(on) {
    $('libMenu').hidden = !on;
    $('libMenuBtn').setAttribute('aria-expanded', String(on));
    if (on) openSearch(false);
  }
  function wireTop() {
    $('libSearchBtn').addEventListener('click', function () { openSearch($('libTools').hidden); });
    $('libMenuBtn').addEventListener('click', function () { openMenu($('libMenu').hidden); });
    // Choosing a topic or signing in closes the menu (runs after their own handlers).
    $('libMenu').addEventListener('click', function (e) {
      if (e.target.closest('[data-topic]') || (!user && e.target.closest('[data-gnav-auth-trigger]'))) { openMenu(false); $('libMenuBtn').focus(); }
    });
    // Capture: the clicked topic is redrawn by its own handler before the click reaches the document.
    document.addEventListener('click', function (e) {
      if (!$('libMenu').hidden && !e.target.closest('#libMenu, #libMenuBtn')) openMenu(false);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('libMenu').hidden) { openMenu(false); $('libMenuBtn').focus(); }
      else if (!$('libTools').hidden) { openSearch(false); $('libSearchBtn').focus(); }
    });
  }

  /* -------------------------------------------------------------- wiring */
  function boot() {
    $('libSearch').addEventListener('input', render);
    wireShelf();
    wireTop();
    $('libJoin').addEventListener('click', function () { if (window.bwcAuthModal) window.bwcAuthModal.open('signup'); });
    $('libLogin').addEventListener('click', function () { if (window.bwcAuthModal) window.bwcAuthModal.open('login'); });
    document.addEventListener('click', function (e) {
      var l = e.target.closest && e.target.closest('a[href="#login"]');
      if (!l || e.defaultPrevented) return;   // a drag or a tap on a side book only moves the shelf
      e.preventDefault();
      if (window.bwcAuthModal) window.bwcAuthModal.open('login');
    });
    document.addEventListener('click', function (e) {
      var sw = e.target.closest('[data-switch]');
      if (sw) askSwitch(sw.getAttribute('data-switch'));
    });
    var dialog = $('libDialog');
    $('libDialogYes').addEventListener('click', function () { var row = pending; dialog.close(); if (row) setVisibility(row, 'open'); });
    $('libDialogNo').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () { var b = pending && switchButton(); pending = null; if (b) b.focus(); });

    ['bwc:sync-done', 'bwc:resume-ready'].forEach(function (ev) {
      window.addEventListener(ev, function () { if ($('libShelf').getAttribute('aria-busy') === 'false') render(); });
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
