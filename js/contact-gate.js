/* contact-gate.js - the one-time phone screen.
   The sign-up form already asks for a phone. Whoever arrives another way (Google, or
   an account from before migration 023) fills it here once, and never sees it again.
   The real lock is in the database (policy pc_lessons_need_contact); this is only the form.
   Load after auth.js. */
(function () {
  'use strict';
  if (!window.bwcAuth || !window.bwcSupabase) return;
  var sb = window.bwcSupabase, checked = '', box = null, sub = /\/pages\//.test(location.pathname) ? '../' : '';

  // Same rule as public.norm_phone in the database.
  function normPhone(v) {
    var t = String(v || '').trim();
    if (!/^[+0-9 ().-]{7,30}$/.test(t)) return '';
    var d = t.replace(/\D/g, '');
    if (t.charAt(0) !== '+') { if (/^00/.test(d)) d = d.slice(2); else if (/^0/.test(d)) d = '972' + d.slice(1); }
    if (/^9720/.test(d)) d = '972' + d.slice(4);
    return (/^972/.test(d) ? /^9725\d{8}$/ : /^[1-9]\d{9,14}$/).test(d) ? d : '';
  }
  window.bwcPhone = normPhone;

  function css() {
    if (document.querySelector('link[data-bwc-auth-css]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = sub + 'css/auth-modal.css'; l.setAttribute('data-bwc-auth-css', '');
    document.head.appendChild(l);
  }

  function hide() { if (box) { box.remove(); box = null; document.body.style.overflow = ''; } }

  function show(profile) {
    if (box) return;
    css();
    box = document.createElement('div');
    box.className = 'bwc-auth-overlay is-open';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'cgTitle');
    box.innerHTML = '<div class="bwc-auth-card" role="document"><div class="bwc-auth-head"><h2 class="bwc-auth-title" id="cgTitle">עוד פרט אחד ונכנסים</h2></div>' +
      '<form class="bwc-auth-form" novalidate><p class="bwc-auth-hint" style="text-align:start;margin:0 0 .8rem">ממלאים פעם אחת בלבד. מהפעם הבאה נכנסים ישר.</p>' +
      '<div class="bwc-auth-field"><label class="bwc-auth-label" for="cgName">שם מלא</label><input class="bwc-auth-input" id="cgName" autocomplete="name" maxlength="120"></div>' +
      '<div class="bwc-auth-field"><label class="bwc-auth-label" for="cgPhone">טלפון נייד</label><input class="bwc-auth-input" id="cgPhone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="050-1234567"></div>' +
      '<label style="display:flex;gap:.6rem;align-items:flex-start;margin:.2rem 0 1rem;line-height:1.5"><input type="checkbox" id="cgOk" style="inline-size:20px;block-size:20px;flex:none;margin-top:.15rem"><span>אפשר לכתוב לי בוואטסאפ על הספרייה ולשאול מה דעתי (לא חובה)</span></label>' +
      '<button type="submit" class="bwc-auth-submit">להמשיך לספרייה</button><div class="bwc-auth-status" role="status" aria-live="polite"></div>' +
      '<p class="bwc-auth-forgot"><a href="' + sub + 'pages/privacy.html">מדיניות פרטיות</a> · <button type="button" class="bwc-auth-forgot-btn">יציאה מהחשבון</button></p></form></div>';
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    var name = box.querySelector('#cgName'), phone = box.querySelector('#cgPhone'), st = box.querySelector('.bwc-auth-status'), go = box.querySelector('.bwc-auth-submit');
    name.value = (profile && profile.full_name) || '';
    (name.value ? phone : name).focus();
    box.addEventListener('keydown', function (e) { // keep the keyboard inside
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('input,button,a[href]'), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    box.querySelector('.bwc-auth-forgot-btn').addEventListener('click', function () { sb.auth.signOut().then(function () { location.reload(); }); });
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (name.value.trim().length < 2) { st.textContent = 'צריך שם מלא.'; name.focus(); return; }
      if (!normPhone(phone.value)) { st.textContent = 'מספר הטלפון לא נראה תקין. למשל 050-1234567.'; phone.focus(); return; }
      go.disabled = true; st.textContent = 'שומר…';
      sb.rpc('save_contact', { p_name: name.value, p_phone: phone.value, p_wa_ok: box.querySelector('#cgOk').checked }).then(function (r) {
        if (r && r.error) throw r.error;
        location.reload(); // the page was loaded without the lessons
      }).catch(function () { go.disabled = false; st.textContent = 'לא נשמר. בדוק את החיבור ונסה שוב.'; });
    });
  }

  function check(user) {
    if (!user) { checked = ''; hide(); return; }
    if (checked === user.id) return;
    checked = user.id;
    sb.from('profiles').select('full_name, phone, role').eq('id', user.id).maybeSingle().then(function (r) {
      if (checked !== user.id) return;
      if (!r || r.error) { checked = ''; return; } // no connection, or before the migration: the database still decides
      if (r.data && (r.data.phone || r.data.role === 'admin')) return;
      show(r.data);
    }, function () { checked = ''; });
  }
  window.bwcAuth.onChange(check);
  window.bwcAuth.ready().then(function () { check(window.bwcAuth.getUser()); });
})();
