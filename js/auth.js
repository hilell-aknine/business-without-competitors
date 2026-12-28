/* ==========================================================================
   auth.js — Thin wrapper around window.bwcSupabase.auth.

   Exposes a single global: window.bwcAuth
     bwcAuth.ready()            -> Promise<void>      (resolves after first init)
     bwcAuth.getUser()          -> { id, email } | null
     bwcAuth.signUp(email, pw, meta) -> Promise<{ user?, error? }>
                                  meta = { full_name } -> stored in
                                  auth.users.raw_user_meta_data and copied into
                                  public.profiles by handle_new_user()
                                  (migration 006). Email is the only contact
                                  field we collect, with a phone since 2026-12-28 (migration 023).
     bwcAuth.signIn(email, pw)  -> Promise<{ user?, error? }>
     bwcAuth.signOut()          -> Promise<void>
     bwcAuth.onChange(cb)       -> () => void  (unsubscribe)

   Emits a window event 'bwc:auth-change' with detail { user } whenever the
   session state changes (login, logout, token refresh).

   Loading order (each consuming page must include in this order):
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" defer></script>
     <script src="js/supabase-config.js" defer></script>
     <script src="js/auth.js" defer></script>
   ========================================================================== */
(function () {
  'use strict';

  if (typeof window === 'undefined') return;
  if (window.bwcAuth) return;

  if (!window.bwcSupabase) {
    console.error('[auth] bwcSupabase is not initialized. Include supabase-config.js before auth.js.');
    return;
  }

  var sb = window.bwcSupabase;
  var currentUser = null;
  var listeners = new Set();
  var readyResolvers = [];
  var initialized = false;

  function pickUser(u) {
    if (!u) return null;
    return { id: u.id, email: u.email || '' };
  }

  function emit() {
    var detail = { user: currentUser };
    listeners.forEach(function (cb) {
      try { cb(currentUser); } catch (e) { console.error('[auth] listener error', e); }
    });
    try {
      window.dispatchEvent(new CustomEvent('bwc:auth-change', { detail: detail }));
    } catch (_) { /* old browsers */ }
  }

  /* ---- One device, several accounts ----------------------------------------
     Progress, position, drafts and unsent changes sit in localStorage under
     names without a user id, and sync pushes whatever it finds there to the
     account that is signed in. So they belong to one account at a time
     (OWNER_KEY). On sign-out, or when another account signs in, everything of
     the owner moves to 'bwc_vault:<id>:<name>' and comes back, unsent changes
     included, when the owner signs in here again. The page then reloads,
     because it already holds the previous account's values in memory.
     Work done before signing in has no owner and goes to whoever signs in. */
  var OWNER_KEY = 'bwc_device_owner';
  var VAULT = 'bwc_vault:';
  var SHARED = /^(bwc-theme|bwc_auth_v1.*|bwc_pending_profile|bwc_device_owner|bwc_vault:.*|bwc_sidebar_open|bwc_side_collapsed|bwc_game_sound|bwc_lesson_tab_.*)$/;
  var HAS_USER_ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  var leaving = false;

  function isPersonal(k) { return /^bwc/.test(k) && !SHARED.test(k) && !HAS_USER_ID.test(k); }

  function moveItem(from, to) {
    var v = localStorage.getItem(from);
    localStorage.removeItem(from);          // first, so a nearly full storage has room
    try { localStorage.setItem(to, v); } catch (e) {
      localStorage.setItem(from, v);
      throw e;
    }
  }

  function park(ownerId) {
    Object.keys(localStorage).filter(isPersonal).forEach(function (k) {
      var to = VAULT + ownerId + ':' + k;
      // Already parked by another tab: that copy is the full one.
      if (localStorage.getItem(to) !== null) localStorage.removeItem(k);
      else moveItem(k, to);
    });
    localStorage.removeItem(OWNER_KEY);
  }

  function unpark(ownerId) {
    var pre = VAULT + ownerId + ':', found = false;
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf(pre) !== 0) return;
      found = true;
      moveItem(k, k.slice(pre.length));
    });
    return found;
  }

  // Returns true when this page must reload before it goes on.
  function settleDevice(prevId, nextId, signedOut) {
    try {
      var owner = localStorage.getItem(OWNER_KEY);
      if (!nextId) {
        if (!signedOut || !(owner || prevId)) return false;
        // Another account may already be signed in through another tab.
        if (!owner || !prevId || owner === prevId) park(owner || prevId);
        return true;
      }
      var stale = !!prevId && prevId !== nextId;   // this tab still shows someone else
      if (owner === nextId) return stale;
      if (owner) park(owner);
      var back = unpark(nextId);
      localStorage.setItem(OWNER_KEY, nextId);
      return stale || !!owner || back;
    } catch (e) {
      console.error('[auth] could not separate the accounts on this device', e);
      return false;
    }
  }

  function reloadClean() {
    leaving = true;
    // Pages save on the way out; from here on that would be the wrong account's.
    try {
      var set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (!isPersonal(String(k))) return set.call(this, k, v); };
    } catch (e) { /* the reload still happens */ }
    // Signing up and resetting a password keep nothing personal and must not restart.
    if (!/\/(signup|reset-password)(\.html)?$/.test(location.pathname)) location.reload();
    else leaving = false;
  }

  function setUser(u, event) {
    if (leaving) return;
    var next = pickUser(u);
    var prevId = currentUser && currentUser.id;
    var nextId = next && next.id;
    if (settleDevice(prevId, nextId, event === 'SIGNED_OUT')) {
      reloadClean();
      if (leaving) return;
    }
    currentUser = next;
    if (prevId !== nextId || (!prevId && !nextId && initialized === false)) {
      emit();
      if (nextId) { backfillPendingProfile(); }
    }
  }

  /* ---- Pending profile backfill -------------------------------------------
     pages/signup.html caches { full_name } under bwc_pending_profile before
     calling signUp. The handle_new_user() trigger (migration 006) is the
     primary writer, but with "Confirm email" turned on there is no client
     session at signup time, and pre-006 accounts have no name at all.
     So the first time a session appears on ANY page, we push whatever is
     pending into the learner's own profiles row (allowed by the existing
     profiles_self_update policy) and drop the cache.
     Runs automatically from setUser — no page needs to call it. */
  var PENDING_PROFILE_KEY = 'bwc_pending_profile';
  var backfillRan = false;

  async function backfillPendingProfile() {
    if (backfillRan) return;
    var user = currentUser;
    if (!user) return;

    var pending = null;
    try {
      var raw = localStorage.getItem(PENDING_PROFILE_KEY);
      if (raw) pending = JSON.parse(raw);
    } catch (e) { pending = null; }
    if (!pending || !pending.full_name) return;

    backfillRan = true;
    try {
      // ensure_profile() (migration 003) self-heals a missing profiles row so
      // the UPDATE below has something to hit.
      try { await sb.rpc('ensure_profile'); } catch (_) {}

      var res = await sb.from('profiles')
        .update({ full_name: pending.full_name })
        .eq('id', user.id);
      if (res && res.error) {
        backfillRan = false;
        console.warn('[auth] profile backfill failed',
          { code: res.error.code, message: res.error.message });
        return;
      }
      try { localStorage.removeItem(PENDING_PROFILE_KEY); } catch (_) {}
    } catch (e) {
      backfillRan = false;
      console.warn('[auth] profile backfill threw', e);
    }
  }

  /* ---- Bootstrap: read existing session, then start listening for changes ---- */
  sb.auth.getSession().then(function (res) {
    var sess = res && res.data && res.data.session;
    setUser(sess ? sess.user : null);
  }).catch(function (e) {
    console.error('[auth] getSession failed', e);
    setUser(null);
  }).finally(function () {
    initialized = true;
    readyResolvers.splice(0).forEach(function (r) { r(); });
  });

  sb.auth.onAuthStateChange(function (event, session) {
    setUser(session ? session.user : null, event);
  });

  function ready() {
    if (initialized) return Promise.resolve();
    return new Promise(function (resolve) { readyResolvers.push(resolve); });
  }

  function getUser() {
    return currentUser;
  }

  function onChange(cb) {
    if (typeof cb !== 'function') return function () {};
    listeners.add(cb);
    if (initialized) {
      try { cb(currentUser); } catch (e) { console.error('[auth] listener init error', e); }
    }
    return function () { listeners.delete(cb); };
  }

  /* ---- Auth ops ---- */

  function translateError(err) {
    if (!err) return null;
    var msg = (err.message || '').toLowerCase();
    if (msg.includes('invalid login') || msg.includes('invalid credentials')) {
      return 'מייל או סיסמה שגויים.';
    }
    if (msg.includes('user already registered') || msg.includes('already exists')) {
      return 'המייל הזה כבר רשום. נסה להתחבר במקום.';
    }
    if (msg.includes('password should be at least')) {
      return 'הסיסמה קצרה מדי — לפחות 6 תווים.';
    }
    if (msg.includes('email') && msg.includes('confirm')) {
      return 'המייל לא אומת. בדוק את תיבת הדואר שלך.';
    }
    if (msg.includes('rate limit')) {
      return 'יותר מדי ניסיונות. נסה שוב בעוד דקה.';
    }
    if (msg.includes('network')) {
      return 'אין חיבור לאינטרנט. נסה שוב.';
    }
    return err.message || 'משהו השתבש. נסה שוב.';
  }

  function validateEmailAndPw(email, password) {
    var e = (email || '').trim();
    if (!e || !/.+@.+\..+/.test(e)) return 'מייל לא תקין.';
    if (!password || password.length < 6) return 'סיסמה חייבת להיות לפחות 6 תווים.';
    return null;
  }

  function cleanMeta(meta) {
    if (!meta || typeof meta !== 'object') return null;
    var out = {};
    var name = String(meta.full_name || '').trim().replace(/\s+/g, ' ');
    if (name) out.full_name = name.slice(0, 120);
    if (meta.phone) { out.phone = String(meta.phone).slice(0, 30); out.wa_ok = meta.wa_ok === true; } // kept by handle_new_user (migration 023)
    return Object.keys(out).length ? out : null;
  }

  async function signUp(email, password, meta) {
    var v = validateEmailAndPw(email, password);
    if (v) return { error: v };
    try {
      var payload = { email: email.trim(), password: password };
      var data = cleanMeta(meta);
      // options.data lands in auth.users.raw_user_meta_data. The handle_new_user
      // trigger (migration 006) is what actually writes it into public.profiles,
      // because with "Confirm email" on there is no client session at this point.
      if (data) payload.options = { data: data };
      var res = await sb.auth.signUp(payload);
      if (res.error) return { error: translateError(res.error) };
      return { user: pickUser(res.data && res.data.user) };
    } catch (e) {
      return { error: translateError(e) };
    }
  }

  async function signIn(email, password) {
    var v = validateEmailAndPw(email, password);
    if (v) return { error: v };
    try {
      var res = await sb.auth.signInWithPassword({ email: email.trim(), password: password });
      if (res.error) return { error: translateError(res.error) };
      return { user: pickUser(res.data && res.data.user) };
    } catch (e) {
      return { error: translateError(e) };
    }
  }

  async function signOut() {
    try { await sb.auth.signOut(); } catch (e) { console.error('[auth] signOut failed', e); }
  }

  window.bwcAuth = Object.freeze({
    ready: ready,
    getUser: getUser,
    onChange: onChange,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    backfillPendingProfile: backfillPendingProfile,
    PENDING_PROFILE_KEY: PENDING_PROFILE_KEY
  });
})();
