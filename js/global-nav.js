/* ==========================================================================
   global-nav.js — Single source of truth for site navigation.

   Usage on any page:
     <header class="gnav" data-page="library"></header>
     <script src="../js/global-nav.js"></script>
   The script auto-mounts on DOMContentLoaded into any element matching
   `header.gnav[data-page]`. You can also call window.GlobalNav.mount(el, page)
   manually.

   Path resolution: links are emitted as RELATIVE paths so the site works
   identically on Vercel, GitHub Pages, and local file:// preview. Pages under
   /pages/ get a `../` prefix; root pages get nothing.
   ========================================================================== */
(function () {
  'use strict';

  /** The whole menu, on every page, desktop and phone. `short` is the phone label.
      Admins also get "ניהול" (see renderAdmin). */
  var ITEMS = [
    { id: 'library', label: 'ספרייה',       short: 'ספרייה', icon: 'fa-book-open',   path: 'index.html' },
    { id: 'notes',   label: 'המסמכים שלי', short: 'מסמכים', icon: 'fa-folder-open', path: 'pages/notes.html' },
    { id: 'profile', label: 'החשבון שלי',  short: 'חשבון',  icon: 'fa-user-gear',   path: 'pages/profile.html' }
  ];
  var ADMIN_ITEM = { id: 'admin', label: 'ניהול', short: 'ניהול', icon: 'fa-user-shield', path: 'pages/admin-users.html' };

  /**
   * Detect the depth of the current page so we can emit the right relative
   * prefix. Pages directly under root → "". Pages under /pages/ → "../".
   * Matches whether served from / or from any sub-path on Vercel.
   */
  function getBasePath() {
    var p = (window.location && window.location.pathname) || '';
    return /\/pages\//.test(p) ? '../' : '';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderLink(item, isActive) {
    return (
      '<li><a href="' + escapeHtml(getBasePath() + item.path) + '"' +
      ' class="gnav__link' + (isActive ? ' is-active' : '') + '"' +
      (isActive ? ' aria-current="page"' : '') +
      ' aria-label="' + escapeHtml(item.label) + '"' +
      ' data-gnav-item="' + escapeHtml(item.id) + '">' +
        '<i class="fa-solid ' + escapeHtml(item.icon) + '" aria-hidden="true"></i>' +
        '<span class="gnav__full">' + escapeHtml(item.label) + '</span>' +
        '<span class="gnav__short">' + escapeHtml(item.short) + '</span>' +
      '</a></li>'
    );
  }

  /* ----- Theme (light / dark). 2026-11-12: the switch lives here, in the bar,
     so every page has it without loading another script. Light is the default. ----- */
  var THEME_KEY = 'bwc-theme';
  function getTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; }
  }
  function setTheme(theme) {
    theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('bwc:theme-change', { detail: { theme: theme } })); } catch (e) {}
  }
  function paintThemeButton(btn) {
    var dark = getTheme() === 'dark';
    var label = dark ? 'מעבר למצב בהיר' : 'מעבר למצב כהה';
    btn.innerHTML = '<i class="fa-solid ' + (dark ? 'fa-sun' : 'fa-moon') + '" aria-hidden="true"></i>';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  function buildHTML(currentPage) {
    var active = currentPage === 'home' ? 'library' : currentPage;
    var links = ITEMS.map(function (i) { return renderLink(i, i.id === active); }).join('');
    var brandHref = getBasePath() + 'index.html';
    // The course's own name only on its own pages; the library and the other courses are neutral.
    var ownCourse = !/^(library|private-course)$/.test((document.querySelector('.gnav') || document.body).getAttribute('data-page') || '');
    return (
      '<div class="gnav__start">' +
        '<a class="gnav__brand" href="' + escapeHtml(brandHref) + '" aria-label="' + (ownCourse ? 'עסק ללא מתחרים, לספרייה' : 'הספרייה') + '">' +
          '<span class="gnav__brand-icon"><i class="fa-solid ' + (ownCourse ? 'fa-rocket' : 'fa-book-open') + '" aria-hidden="true"></i></span>' +
          '<span class="gnav__brand-text">' + (ownCourse ? 'עסק ללא <b>מתחרים</b>' : 'ה<b>ספרייה</b>') + '</span>' +
        '</a>' +
      '</div>' +
      '<nav class="gnav__center" aria-label="ניווט ראשי">' +
        '<ul class="gnav__nav" role="list">' + links + '</ul>' +
      '</nav>' +
      '<div class="gnav__end">' +
        '<div class="gnav__auth-wrap" data-gnav-auth>' +
          '<button type="button" class="gnav__auth gnav__auth--guest" data-gnav-auth-trigger aria-label="התחברות" aria-haspopup="dialog">' +
            '<i class="fa-solid fa-user" aria-hidden="true"></i>' +
            '<span class="gnav__auth-label">התחברות</span>' +
          '</button>' +
          '<div class="gnav__auth-menu" id="gnavAuthMenu" role="menu" aria-label="פעולות חשבון" hidden>' +
            '<div class="gnav__auth-email" data-gnav-auth-email></div>' +
            '<div data-gnav-admin hidden></div>' +
            '<button type="button" class="gnav__auth-item" role="menuitem" data-gnav-auth-signout>' +
              '<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>' +
              '<span>התנתקות</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="gnav__theme" data-gnav-theme></button>' +
      '</div>'
    );
  }

  /* ----- Auth button controller (guest -> opens modal; signed-in -> menu) ----- */
  function wireAuth(root) {
    var wrap    = root.querySelector('[data-gnav-auth]');
    var trigger = root.querySelector('[data-gnav-auth-trigger]');
    var menu    = root.querySelector('#gnavAuthMenu');
    var emailEl = root.querySelector('[data-gnav-auth-email]');
    var signout = root.querySelector('[data-gnav-auth-signout]');
    if (!wrap || !trigger) return;

    function getInitial(email) {
      if (!email) return '?';
      return String(email.trim().charAt(0) || '?').toUpperCase();
    }

    function setSignedOutUI() {
      trigger.classList.add('gnav__auth--guest');
      trigger.classList.remove('gnav__auth--user');
      trigger.setAttribute('aria-label', 'התחברות');
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.innerHTML =
        '<i class="fa-solid fa-user" aria-hidden="true"></i>' +
        '<span class="gnav__auth-label">התחברות</span>';
      if (menu) { menu.hidden = true; menu.classList.remove('is-open'); }
      hideAdminLinks();
    }

    function setSignedInUI(user) {
      trigger.classList.remove('gnav__auth--guest');
      trigger.classList.add('gnav__auth--user');
      trigger.setAttribute('aria-label', 'חשבון: ' + (user.email || ''));
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-controls', 'gnavAuthMenu');
      trigger.innerHTML =
        '<span class="gnav__auth-initial" aria-hidden="true">' + escapeHtml(getInitial(user.email)) + '</span>';
      if (emailEl) emailEl.textContent = user.email || '';
      showAdminLinks(user);
    }

    /* Admin entry points. The admin pages existed (pages/admin-users.html,
       pages/admin-stats.html) but no menu anywhere linked to them, so an admin
       who logged in saw exactly what a learner sees and concluded he had no
       admin access. The role check is the same is_admin() RPC the admin pages
       use; the links are only a door. RLS on the data is the real lock. */
    /* 2026-10-22: Hillel still "saw no admin button". Measured on production
       with his own session: the links WERE there on every page, but only
       inside the account menu, which opens from the small initial-letter
       circle. Nothing on screen said "admin". Now an admin also gets a
       visible "ניהול" item in the menu itself, on every page, desktop
       and phone. Two smaller holes closed on the way:
         * a failed is_admin() call (session still restoring, network blip)
           was memoized as "checked", so the links never came for the rest
           of the page's life. Now a failure is retried.
         * the answer is remembered for this tab (sessionStorage), so after a
           refresh the button is there at once instead of after a round trip.
           It is only a hint: is_admin() still runs and can take it away. */
    var adminBox = root.querySelector('[data-gnav-admin]');
    var nav = root.querySelector('.gnav__nav');
    var adminCheckedFor = null;
    var adminRetry = null;
    var ADMIN_HINT = 'bwc_is_admin_';

    function adminHint(uid, val) {
      try {
        if (val === undefined) return sessionStorage.getItem(ADMIN_HINT + uid) === '1';
        if (val) sessionStorage.setItem(ADMIN_HINT + uid, '1');
        else sessionStorage.removeItem(ADMIN_HINT + uid);
      } catch (e) { return false; }
    }

    function renderAdmin() {
      var base = getBasePath();
      var here = (location.pathname.split('/').pop() || '').toLowerCase();
      if (adminBox) {
        adminBox.innerHTML =
          '<a class="gnav__auth-item" role="menuitem" href="' + escapeHtml(base + 'pages/admin-users.html') + '">' +
            '<i class="fa-solid fa-users-gear" aria-hidden="true"></i><span>ניהול משתמשים</span></a>' +
          '<a class="gnav__auth-item" role="menuitem" href="' + escapeHtml(base + 'pages/admin-stats.html') + '">' +
            '<i class="fa-solid fa-chart-pie" aria-hidden="true"></i><span>נתוני למידה</span></a>';
        adminBox.hidden = false;
      }
      if (nav && !nav.querySelector('[data-gnav-item="admin"]')) {
        nav.insertAdjacentHTML('beforeend', renderLink(ADMIN_ITEM, here === 'admin-users.html' || here === 'admin-stats.html'));
      }
    }

    function clearAdmin() {
      if (adminBox) { adminBox.hidden = true; adminBox.innerHTML = ''; }
      var link = nav && nav.querySelector('[data-gnav-item="admin"]');
      if (link) link.parentNode.remove();
    }

    function showAdminLinks(user, attempt) {
      if (!user || !user.id) return;
      attempt = attempt || 0;
      if (!attempt && adminCheckedFor === user.id) return;
      adminCheckedFor = user.id;
      if (adminRetry) { clearTimeout(adminRetry); adminRetry = null; }
      if (adminHint(user.id)) renderAdmin();   // instant after a refresh

      function retry() {
        if (adminCheckedFor !== user.id || attempt >= 4) return;
        adminRetry = setTimeout(function () { showAdminLinks(user, attempt + 1); }, 1500 * (attempt + 1));
      }

      var sb = window.bwcSupabase;
      if (!sb || typeof sb.rpc !== 'function') { retry(); return; }
      sb.rpc('is_admin', { uid: user.id }).then(function (res) {
        if (adminCheckedFor !== user.id) return;
        if (!res || res.error) { retry(); return; }
        if (res.data === true) { adminHint(user.id, true); renderAdmin(); }
        else { adminHint(user.id, false); clearAdmin(); }
      }, retry);
    }
    function hideAdminLinks() {
      adminCheckedFor = null;
      if (adminRetry) { clearTimeout(adminRetry); adminRetry = null; }
      clearAdmin();
    }

    function openMenu() {
      if (!menu) return;
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      trigger.setAttribute('aria-expanded', 'true');
    }
    function closeMenu() {
      if (!menu) return;
      menu.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      setTimeout(function () {
        if (!menu.classList.contains('is-open')) menu.hidden = true;
      }, 220);
    }

    /* Click handler: guest -> open modal, user -> toggle menu */
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var user = window.bwcAuth ? window.bwcAuth.getUser() : null;
      if (!user) {
        if (window.bwcAuthModal && typeof window.bwcAuthModal.open === 'function') {
          window.bwcAuthModal.open('login');
        } else {
          console.error('[gnav] auth modal not loaded');
        }
        return;
      }
      if (menu && menu.hidden) openMenu();
      else closeMenu();
    });

    if (signout) {
      signout.addEventListener('click', function (e) {
        e.preventDefault();
        closeMenu();
        if (window.bwcAuth) window.bwcAuth.signOut();
      });
    }

    /* Outside click closes the user menu */
    document.addEventListener('click', function (e) {
      if (!menu || menu.hidden) return;
      var t = e.target;
      if (!(t instanceof Node)) return;
      if (menu.contains(t) || trigger.contains(t)) return;
      closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu && !menu.hidden) {
        e.preventDefault();
        closeMenu();
        try { trigger.focus(); } catch (_) {}
      }
    });

    /* React to auth state changes (login from another tab, logout, etc.) */
    function applyState(user) {
      if (user) setSignedInUI(user);
      else setSignedOutUI();
    }

    if (window.bwcAuth) {
      window.bwcAuth.onChange(applyState);
    } else {
      // auth.js may load after global-nav.js (defer order). Listen for the event.
      window.addEventListener('bwc:auth-change', function (ev) {
        var user = ev && ev.detail && ev.detail.user;
        applyState(user);
      });
    }
  }

  /**
   * Mount the navbar into the given element with the given current page id.
   * If `el` is omitted, looks up `header.gnav[data-page]`.
   */
  function mount(el, page) {
    if (typeof el === 'string') { page = el; el = null; }
    if (!el) el = document.querySelector('header.gnav[data-page]');
    if (!el) return null;
    var currentPage = page || el.getAttribute('data-page') || '';
    el.classList.add('gnav');
    el.setAttribute('aria-label', 'ניווט ראשי');
    el.innerHTML = buildHTML(currentPage);
    var themeBtn = el.querySelector('[data-gnav-theme]');
    if (themeBtn) {
      paintThemeButton(themeBtn);
      themeBtn.addEventListener('click', function () {
        setTheme(getTheme() === 'dark' ? 'light' : 'dark');
        paintThemeButton(themeBtn);
      });
    }
    wireAuth(el);
    return el;
  }

  function autoMount() {
    var hosts = document.querySelectorAll('header.gnav[data-page]');
    hosts.forEach(function (host) { mount(host, host.getAttribute('data-page')); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }

  window.GlobalNav = { mount: mount, _items: ITEMS };
})();
