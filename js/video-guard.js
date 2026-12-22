/* ==========================================================================
   video-guard.js — what the portal does when a lesson's YouTube video is gone.

   The original course videos were taken down by their owner (2026-11-17), and
   most of the portal still points at them. Until now a learner got YouTube's
   own "video unavailable" box. This file answers the one question the UI
   needs, "is this video alive?", without any API key and without a round trip
   to our server.

   The test: YouTube serves a real 320x180 poster at /vi/<id>/mqdefault.jpg for
   a playable video, and a 404 (or a 120x90 stand-in) for a removed or private
   one. Checked on 2026-12-12 against all 133 ids in js/course-data.js: the
   poster test and oEmbed agreed on 133 of 133.

   Loaded as a plain (non-defer) script, before the inline script of course.html,
   because the thumbnail handlers are inline attributes.

   Exposes:
     bwcVideoGuard.known(id)   -> true once a verdict is cached
     bwcVideoGuard.isDead(id)  -> true only when the verdict is "gone"
     bwcVideoGuard.check(id)   -> Promise, resolves after the verdict is cached
     bwcThumbFail(img)         -> swaps a broken poster for the branded one
     bwcThumbCheck(img)        -> same, for a poster that loaded but is the stand-in
   ========================================================================== */
(function () {
  'use strict';

  var cache = {};      // id -> true (alive) | false (gone)
  var pending = {};    // id -> Promise
  var TIMEOUT_MS = 2500;

  function posterUrl(id) {
    return 'https://img.youtube.com/vi/' + encodeURIComponent(id) + '/mqdefault.jpg';
  }

  /* Branded stand-in, inline so it cannot fail to load. 16:9, brand colours. */
  var PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#C4521F"/><stop offset="1" stop-color="#7A2E10"/>' +
      '</linearGradient></defs>' +
      '<rect width="320" height="180" fill="url(#g)"/>' +
      '<circle cx="160" cy="76" r="26" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3"/>' +
      '<path d="M153 63 L153 89 L175 76 Z" fill="#fff" fill-opacity=".85"/>' +
      '<text x="160" y="132" text-anchor="middle" font-family="Heebo,Arial,sans-serif" font-size="17" font-weight="700" fill="#fff">הסרטון בהכנה</text>' +
    '</svg>'
  );

  function probe(id) {
    return new Promise(function (resolve) {
      var done = false;
      var img = new Image();
      var timer = setTimeout(function () { finish(true); }, TIMEOUT_MS);   // slow net: never block a lesson
      function finish(alive) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(alive);
      }
      img.onload = function () { finish(img.naturalWidth > 120); };
      img.onerror = function () {
        /* Offline is not "removed": a learner on a train must still get the player. */
        finish(typeof navigator !== 'undefined' && navigator.onLine === false);
      };
      img.src = posterUrl(id);
    });
  }

  function check(id) {
    if (!id) return Promise.resolve(true);
    if (id in cache) return Promise.resolve(cache[id]);
    if (pending[id]) return pending[id];
    pending[id] = probe(id).then(function (alive) {
      cache[id] = alive;
      delete pending[id];
      return alive;
    });
    return pending[id];
  }

  window.bwcVideoGuard = {
    known: function (id) { return !id || (id in cache); },
    isDead: function (id) { return !!id && cache[id] === false; },
    check: check,
    placeholder: PLACEHOLDER,
    /* Poster URL for a list thumbnail; the stand-in at once for an id already known to be gone,
       so a re-rendered list does not ask YouTube for the same 404 again. */
    poster: function (id) { return cache[id] === false ? PLACEHOLDER : 'https://img.youtube.com/vi/' + id + '/mqdefault.jpg'; }
  };

  window.bwcThumbFail = function (img) {
    if (!img || img.getAttribute('data-ph') === '1') return;
    var m = /\/vi\/([^/]+)\//.exec(img.getAttribute('src') || '');
    if (m) cache[m[1]] = false;
    img.setAttribute('data-ph', '1');
    img.onerror = null;
    img.classList.add('is-placeholder');
    img.src = PLACEHOLDER;
  };

  window.bwcThumbCheck = function (img) {
    if (img && img.getAttribute('data-ph') !== '1' && img.naturalWidth && img.naturalWidth <= 120) {
      window.bwcThumbFail(img);
    }
  };
})();
