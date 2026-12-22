/* deep-work: a shaft in cross section, in gouache. Rock that was reached stays lit; one lantern hangs at the first open lesson. */
(function () {
  'use strict';
  var TAU = Math.PI * 2, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  /* long drawing is cut into short turns so the page stays free */
  var T = { until: Infinity };
  function turns(g, done) {
    var o = { off: false };
    setTimeout(function go() { if (o.off) return; T.until = performance.now() + 10; var r = g.next(); T.until = Infinity; if (r.done) done(r.value); else setTimeout(go, 0); }, 0);
    return o;
  }
  /* visible strokes, large first, small only where there is an edge */
  function* gouacheG(src, seed, k, alpha) {
    var LAY = [[24, -1, 0.7], [10, 5, 0.62], [4.6, 11, 0.7], [2.1, 17, 0.8]], li, cnt = 0;
    var W = src.width, H = src.height, out = mk(W, H), c = out.getContext('2d'), d = src.getContext('2d').getImageData(0, 0, W, H).data, R = rng(seed);
    c.drawImage(src, 0, 0); c.lineCap = 'round';
    function I(x, y) { return (clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) * 4; }
    function Lu(i) { return d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15; }
    for (li = 0; li < 4; li++) {
      var L = LAY[li], s0 = L[0], th = L[1], s = s0 * k, st = s * L[2];
      for (var y = 0; y < H + st; y += st) for (var x = 0; x < W + st; x += st) {
        if ((++cnt & 63) === 0 && performance.now() > T.until) yield;
        var px = x + (R() - 0.5) * st, py = y + (R() - 0.5) * st, i = I(px, py); if (d[i + 3] < 170) continue;
        var q = s * 0.7, gx = Lu(I(px + q, py)) - Lu(I(px - q, py)), gy = Lu(I(px, py + q)) - Lu(I(px, py - q)), g = Math.hypot(gx, gy);
        if (g < th && R() > 0.05) continue;
        var a = g > 7 ? Math.atan2(gx, -gy) : Math.sin(px * 0.006 / k + py * 0.011 / k) * 0.5 + (R() - 0.5) * 0.5, l = s * (g > 7 ? 1 : 2.4) * (0.6 + R() * 0.8);
        var j = (R() - 0.5) * (s0 > 9 ? 15 : 9), r = d[i] + j, G = d[i + 1] + j, b = d[i + 2] + j * 0.9;
        var dif = function (X, Y) { var n = I(X, Y); return Math.abs(d[n] - d[i]) + Math.abs(d[n + 1] - d[i + 1]) + Math.abs(d[n + 2] - d[i + 2]) > 44; };
        var cx = Math.cos(a) * l / 2, cy = Math.sin(a) * l / 2, wd = s * (0.7 + R() * 0.5);
        for (var n = 0; n < 4 && (dif(px + cx * 1.2, py + cy * 1.2) || dif(px - cx * 1.2, py - cy * 1.2)); n++) { cx *= 0.5; cy *= 0.5; }
        var nx = -Math.sin(a) * wd * 0.5, ny = Math.cos(a) * wd * 0.5; if (dif(px + nx, py + ny) || dif(px - nx, py - ny)) wd *= 0.45;
        c.globalAlpha = s0 > 9 ? 0.72 : 0.88; c.strokeStyle = 'rgb(' + (r | 0) + ',' + (G | 0) + ',' + (b | 0) + ')'; c.lineWidth = wd;
        c.beginPath(); c.moveTo(px - cx, py - cy); c.quadraticCurveTo(px + (R() - 0.5) * wd * 0.5, py + (R() - 0.5) * wd * 0.5, px + cx, py + cy); c.stroke();
        if (s > 6 && wd > s * 0.6) for (n = 0; n < 2; n++) {
          var v = (R() - 0.5) * 22, off = (R() - 0.5) * s * 0.7, ox = -Math.sin(a) * off, oy = Math.cos(a) * off;
          c.globalAlpha = 0.4; c.lineWidth = s * 0.09; c.strokeStyle = 'rgb(' + (r + v | 0) + ',' + (G + v | 0) + ',' + (b + v | 0) + ')';
          c.beginPath(); c.moveTo(px - cx + ox, py - cy + oy); c.lineTo(px + cx + ox, py + cy + oy); c.stroke();
        }
      }
    }
    c.globalAlpha = 1;
    if (alpha) { c.globalCompositeOperation = 'destination-in'; c.drawImage(src, 0, 0); }
    return out;
  }
  function poly(c, p, f) { c.fillStyle = f; c.beginPath(); p.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.closePath(); c.fill(); }
  function tone(L, v) { var a = L ? [143, 108, 62] : [27, 45, 61]; return 'rgb(' + a.map(function (x) { return x * v | 0; }).join(',') + ')'; }
  function wall(c, x0, x1, y0, y1, s, L, seed) {
    var R = rng(seed), W = Math.abs(x1 - x0), p = [[x0, y0]], y, i;
    for (y = y0; y <= y1; y += 18) p.push([x0 + s * W * (0.72 + 0.2 * Math.sin(y * 0.013 + seed) + R() * 0.12), y]);
    p.push([x0, y1]); poly(c, p, tone(L, 0.62));
    for (y = y0; y < y1; y += 15 + R() * 12) { var n = 2 + R() * 3 | 0; for (i = 0; i < n; i++) { var x = x0 + s * W * R() * 0.8, w = W * (0.12 + R() * 0.26), h = 9 + R() * 20; poly(c, [[x, y + R() * 6], [x + w * 0.6, y - 5 + R() * 5], [x + w, y + h * 0.3], [x + w * 0.8, y + h], [x + w * 0.2, y + h * 1.1]], tone(L, 0.6 + R() * 0.75)); } }
  }
  function bed(c, W, y, H, L, seed) {
    var R = rng(seed);
    for (var k = 0; k < 3; k++) { var p = [[0, H], [0, y + k * 16]]; for (var x = 0; x <= W + 30; x += 30) p.push([x, y + k * 18 + Math.sin(x * 0.012 + k * 2 + seed) * 9 + R() * 9]); p.push([W, H]); poly(c, p, tone(L, 0.75 + k * 0.16)); }
  }
  function rope(c, x, y0, y1, L, w) {
    c.strokeStyle = L ? '#C79A58' : '#6F8593'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
    c.strokeStyle = L ? '#7A5A2E' : '#33485A'; c.lineWidth = w * 0.4;
    for (var y = y0; y < y1; y += w * 3.2) { c.beginPath(); c.moveTo(x - w * 0.5, y); c.lineTo(x + w * 0.5, y + w * 1.4); c.stroke(); }
  }
  function lantern(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round';
    c.strokeStyle = '#B98A48'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -13, 5, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
    c.fillStyle = '#F2B45A'; c.beginPath(); c.moveTo(-6, -8); c.lineTo(6, -8); c.lineTo(8, 8); c.lineTo(-8, 8); c.fill();
    c.fillStyle = '#FFE9B4'; c.beginPath(); c.ellipse(0, 1, 3.4, 5.4, 0, 0, TAU); c.fill();
    c.strokeStyle = '#3B2A14'; c.lineWidth = 1.3; [-1, 0, 1].forEach(function (q) { c.beginPath(); c.moveTo(q * 6, -8); c.lineTo(q * 8, 8); c.stroke(); });
    c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke();
    c.fillStyle = '#7A5A2E'; c.fillRect(-8, -11, 16, 3.6); c.fillRect(-9.5, 8, 19, 3.8); c.restore();
  }
  /* the unfinished chair: one leg still lies on the floor */
  function chair(c, x, y, s, L) {
    var A = L ? '#C28F4A' : '#3A5468', B = L ? '#7E5A2A' : '#26394A', C = L ? '#EBC384' : '#4E6A7D';
    c.save(); c.translate(x, y); c.scale(s, s);
    function bar(x1, y1, x2, y2, w, f) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    bar(-15, -34, -14, -4, 4.6, B); bar(19, -37, 19, -8, 4.6, B); bar(-20, -84, -16, -34, 5, A); bar(14, -87, 18, -37, 5, A); bar(-20, -80, 14, -83, 7, A); bar(-19, -83, 14, -86, 1.8, C); bar(-19, -66, 15, -69, 5, B); bar(-18, -52, 16, -55, 5, B);
    poly(c, [[-17, -37], [19, -40], [29, -29], [-12, -25]], A); poly(c, [[-12, -25], [29, -29], [29, -24], [-12, -20]], B); poly(c, [[-15, -36], [18, -39], [21, -36], [-14, -33]], C);
    bar(-10, -21, -10, 2, 5.4, A); bar(-12, -21, -12, 2, 1.6, C); bar(-10, -9, 14, -12, 3, B); bar(30, -1, 58, -7, 5.4, A); bar(31, -3, 57, -9, 1.6, C); c.restore();
  }
  /* what stays on the surface: envelopes, bubbles, calendars, bells */
  var NOISE = ['#D08672', '#E6DCC6', '#7DA79F', '#C2AC5C', '#AC6A83'];
  function chip(c, x, y, s, k, col, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = col; c.strokeStyle = '#2B4152'; c.lineWidth = 0.09;
    if (k < 2) { c.fillRect(-1, -0.68, 2, 1.36); c.beginPath(); c.moveTo(-1, -0.68); c.lineTo(0, 0.12); c.lineTo(1, -0.68); c.stroke(); }
    else if (k < 3) { c.beginPath(); c.ellipse(0, 0, 1, 0.7, 0, 0, TAU); c.fill(); poly(c, [[-0.5, 0.4], [-0.8, 1.05], [0, 0.6]], col); }
    else if (k < 4) { c.fillRect(-0.85, -0.8, 1.7, 1.6); for (var i = -1; i < 2; i++) { c.beginPath(); c.moveTo(-0.85, i * 0.38); c.lineTo(0.85, i * 0.38); c.moveTo(i * 0.42, -0.42); c.lineTo(i * 0.42, 0.8); c.stroke(); } }
    else { c.beginPath(); c.moveTo(-0.8, 0.6); c.quadraticCurveTo(-0.55, 0.3, -0.55, -0.2); c.quadraticCurveTo(-0.5, -0.9, 0, -0.95); c.quadraticCurveTo(0.5, -0.9, 0.55, -0.2); c.quadraticCurveTo(0.55, 0.3, 0.8, 0.6); c.fill(); c.beginPath(); c.arc(0, 0.75, 0.2, 0, TAU); c.fill(); }
    c.restore();
  }
  function sea(c, W, y) {
    var p = [[0, 0]], x, f = function (x) { return y + Math.sin(x * 0.05) * 3 + Math.sin(x * 0.017 + 1) * 3; };
    for (x = 0; x <= W + 14; x += 7) p.push([x, f(x)]);
    p.push([W + 14, 0]); poly(c, p, '#8FA6AE'); c.strokeStyle = '#C3D0D2'; c.lineWidth = 2.4; c.beginPath(); for (x = 0; x <= W + 14; x += 7) c.lineTo(x, f(x)); c.stroke();
  }
  function blob(m, x, y, rx, ry, R, a) { m.globalAlpha = a; m.beginPath(); var p = R() * 9; for (var i = 0; i <= 40; i++) { var t = i / 40 * TAU, n = 1 + 0.07 * Math.sin(t * 5 + p) + 0.05 * Math.sin(t * 11 + p * 2) + (R() - 0.5) * 0.04; m.lineTo(x + Math.cos(t) * rx * n, y + Math.sin(t) * ry * n); } m.fill(); }
  function cone(m, x, y, len, sp, R) {
    for (var i = 0, j; i < 4; i++) {
      var k = 1 - i * 0.19, l = len * (1 - i * 0.13); m.globalAlpha = 0.3; m.beginPath(); m.moveTo(x - 8 * k, y);
      for (j = 0; j <= 8; j++) m.lineTo(x - 8 * k - sp * k * (j / 8) + (R() - 0.5) * 3, y + l * j / 8);
      for (j = 0; j <= 8; j++) m.lineTo(x - sp * k + 2 * sp * k * j / 8, y + l + Math.sin(j / 8 * Math.PI) * sp * 0.3 * k);
      for (j = 8; j >= 0; j--) m.lineTo(x + 8 * k + sp * k * (j / 8) + (R() - 0.5) * 3, y + l * j / 8);
      m.fill();
    }
  }

  var P = null, raf = 0, last = null, watched = false, job = null;
  function again() { if (last && !raf) art(last[0], Object.assign({}, last[1], { moved: -1 })); }
  /* the same shaft painted twice, dark and lit; the mask says where the lit one shows.
     It is painted in the background; until it is ready the last painting stays. */
  function paint(W, H, top, end) {
    var key = [W, H, Math.round(top), Math.round(end)].join(); if (P && P.key === key) { if (job) { job.run.off = true; job = null; } return P; }
    if (job && job.key === key) return P;
    if (job) job.run.off = true;
    job = { key: key, run: turns(paintG(W, H, top, end, key), function (D) { job = null; D.fresh = !P; P = D; again(); }) };
    return P;
  }
  function* paintG(W, H, top, end, key) {
    var k = Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(2.6e5 / (W * H)));
    function* one(L) {
      var cv = mk(W * k, H * k), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, H), R = rng(4), i, n = Math.round(H / 44);
      c.scale(k, k); c.lineCap = c.lineJoin = 'round';
      if (L) { g.addColorStop(0, '#6B552F'); g.addColorStop(1, '#574325'); } else { g.addColorStop(0, '#2F4A5D'); g.addColorStop(0.3, '#13222F'); g.addColorStop(1, '#0B1622'); }
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      wall(c, 0, W * 0.9, top + 6, H, 1, L, 11);
      for (i = 0; i < n; i++) { var y = top + 20 + (i + R() * 0.6) * (H - top) / n, x = W * (0.12 + R() * 0.35); poly(c, [[x, y], [x + W * 0.2, y - 5], [x + W * 0.26, y + 7], [x + W * 0.05, y + 10]], tone(L, 1.45)); }
      if (H - end > 60) { bed(c, W, H - Math.min(60, (H - end) * 0.4), H, L, 4); chair(c, W * 0.36, H - 14, Math.min(W / 92, (H - end - 20) / 90), L); }
      sea(c, W, top - 22); R = rng(21);
      var s = Math.max(6, W * 0.1), m = Math.round(W * (top - 30) / (s * s * 7));
      for (i = 0; i < m; i++) chip(c, R() * W, 4 + R() * (top - 34), s * (0.7 + R() * 0.7), R() * 5, NOISE[R() * 5 | 0], (R() - 0.5) * 1.3);
      return yield* gouacheG(cv, 13, Math.max(0.6, k) * Math.min(1, 0.45 + W / 240));
    }
    var a = yield* one(0); yield; var b = yield* one(1); yield;
    return { key: key, k: k, W: W, H: H, top: top, end: end, a: a, b: b, m: mk(W * k, H * k), t: mk(W * k, H * k) };
  }
  function rows(host, n) { // the depth of every lesson: beside its row in the list, or evenly on a phone
    var H = host.clientHeight, o = [], box = host.getBoundingClientRect(), i;
    if (window.matchMedia('(min-width: 961px)').matches) {
      document.querySelectorAll('#pcToc .pc-les').forEach(function (b) { var r = b.getBoundingClientRect(), m = b.querySelector('.pc-mark'); if (m && r.height) o[Number(m.dataset.i)] = [r.top - box.top, r.bottom - box.top]; });
      return o;
    }
    var a = 78, h = (H - a - 104) / n;
    for (i = 0; i < n; i++) o.push([a + i * h, a + (i + 1) * h]);
    return o;
  }
  function art(host, s) {
    cancelAnimationFrame(raf); last = [host, s];
    if (!watched) { // the search changes the rows; the light follows them
      watched = true;
      new MutationObserver(again).observe(document.getElementById('pcToc'), { childList: true });
      var side = document.querySelector('.pc-side'); if (side) side.addEventListener('scroll', again, { passive: true });
    }
    raf = 0;
    var W = host.clientWidth, H = host.clientHeight; if (!W || !H) return;
    var r = rows(host, s.total), full = r.filter(Boolean).length === s.total;
    var D = !full && P ? P : paint(W, H, full ? Math.max(70, r[0][0]) : 110, full ? r[s.total - 1][1] : H - 100);
    if (!D) return; // the first painting is on its way
    var cv = host.querySelector('canvas'); if (!cv) { cv = document.createElement('canvas'); host.appendChild(cv); }
    if (D.fresh) { D.fresh = false; if (!calm.matches && cv.animate) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); }
    var d = Math.min(2, window.devicePixelRatio || 1); cv.width = W * d; cv.height = H * d;
    var c = cv.getContext('2d'), z = Math.min(1.9, Math.max(0.8, W / 66)), lx = W * 0.72;
    function hang(i) { return i < 0 ? H - 40 * z : r[i] ? r[i][0] + Math.min(r[i][1] - r[i][0], 90) * 0.34 : -99; }
    var to = hang(s.now), move = s.moved >= 0 && s.done[s.moved] && r[s.moved] && !calm.matches, from = move ? Math.min(to, hang(s.moved)) : to;
    function frame(t) {
      var x = D.m.getContext('2d'), R = rng(13), y = from + (to - from) * ease(t);
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, D.m.width, D.m.height); if (D.W === W && D.H === H) x.scale(D.k, D.k); else x.scale(D.m.width / W, D.m.height / H); x.fillStyle = '#000';
      s.done.forEach(function (on, i) {
        if (!on || !r[i]) return;
        var q = i === s.moved && move ? ease(t * 2) : 1, h = r[i][1] - r[i][0];
        for (var k = 0; k < 3; k++) blob(x, W * 0.4, r[i][0] + h * 0.5 * q, W * (0.78 - k * 0.13), h * (0.62 - k * 0.08) * Math.max(0.05, q), R, 0.45 * q);
      });
      if (s.now < 0) for (var k = 0; k < 3; k++) blob(x, W * 0.45, H - 36, W * (0.8 - k * 0.12), (H - D.end) * (0.7 - k * 0.1), R, 0.45 * ease(t));
      cone(x, lx, y + 8 * z, Math.min(60, W * 0.55) * (1 + 0.5 * Math.sin(Math.PI * Math.min(1, t)) * (move ? 1 : 0)), W * 0.42, R);
      var u = D.t.getContext('2d'); u.globalCompositeOperation = 'copy'; u.drawImage(D.b, 0, 0); u.globalCompositeOperation = 'destination-in'; u.drawImage(D.m, 0, 0);
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(D.a, 0, 0, cv.width, cv.height); c.drawImage(D.t, 0, 0, cv.width, cv.height); c.scale(d, d);
      if (y > 0) { rope(c, lx, D.top - 24, y - 17 * z, 1, Math.max(1.4, z)); lantern(c, lx, y, z); }
    }
    if (!move) { frame(1); return; }
    var t0 = performance.now();
    (function go(now) { var t = clamp((now - t0) / 1400, 0, 1); frame(t); raf = t < 1 ? requestAnimationFrame(go) : 0; if (!raf && P !== D) again(); })(t0);
  }
  var cache = {}, wait = {};
  function* slabG(W, H, st, d) { // a piece of the same wall
    var L = st === 'done', cv = mk(W * d, H * d), c = cv.getContext('2d'); c.scale(d, d);
    var R = rng(6), n = Math.max(3, Math.round(H / 15));
    poly(c, [[W * 0.1, 3], [W * 0.82, 1], [W * 0.98, H * 0.3], [W * 0.86, H * 0.62], [W * 0.95, H - 4], [W * 0.2, H - 1], [2, H * 0.7], [W * 0.09, H * 0.4]], tone(L, L ? 0.72 : 1));
    for (var i = 0; i < n; i++) { var y = 4 + i * (H - 16) / n + R() * 3, x = W * (0.12 + R() * 0.4), w = W * 0.38, h = 6 + R() * 6; poly(c, [[x, y], [x + w * 0.7, y - 2], [x + w, y + h * 0.4], [x + w * 0.8, y + h], [x + w * 0.1, y + h]], tone(L, (L ? 1 : 1.3) + R() * 0.6)); }
    var im = yield* gouacheG(cv, 7, 0.55 * d, true);
    if (st === 'now') { c = im.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.setTransform(d, 0, 0, d, 0, 0); rope(c, W / 2, 0, H * 0.5 - 15, 1, 1.4); lantern(c, W / 2, H * 0.54, 1); }
    return im;
  }
  function put(host, im, W, H) {
    var el = host.querySelector('canvas'); if (!el) { el = document.createElement('canvas'); host.appendChild(el); }
    el.width = im.width; el.height = im.height; el.style.width = W + 'px'; el.style.height = H + 'px'; el.getContext('2d').drawImage(im, 0, 0);
  }
  /* each kind of slab is painted once, in the background, and the other two kinds right after it, so a change of state finds its picture ready */
  function need(W, H, st, d) {
    var key = [W, H, st].join();
    if (!wait[key]) {
      wait[key] = [];
      turns(slabG(W, H, st, d), function (im) {
        var w = wait[key]; delete wait[key]; cache[key] = im;
        w.forEach(function (h) { if (h._slab === key && h.isConnected) put(h, im, W, H); });
        ['no', 'now', 'done'].forEach(function (o) { var k = [W, H, o].join(); if (!cache[k] && !wait[k]) need(W, H, o, d); });
      });
    }
    return wait[key];
  }
  function slab(host, st) {
    var W = host.clientWidth, H = host.clientHeight; if (!W || !H) return;
    var d = Math.min(2, window.devicePixelRatio || 1), key = [W, H, st].join(), im = cache[key];
    host._slab = key;
    if (im) put(host, im, W, H); else need(W, H, st, d).push(host);
  }
  window.bwcBook = { art: art, mark: slab, write: function (host, on) { slab(host, on ? 'done' : 'no'); } };
})();
