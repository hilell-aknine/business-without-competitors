/* limitless: the page drawings. One glass line for all the lessons; a finished lesson is a twist that let go. */
(function () {
  'use strict';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var LOOK = { on: ['#F4F1E4', '#FFFFFF', '#8FD3DE'], free: ['#DCE346', '#FCFFD0', '#C6E04A'], off: ['#5F8B9C', '#0D3049', ''] };

  function board(host, w, h) {
    var cv = host.querySelector('canvas');
    if (!cv) { cv = document.createElement('canvas'); host.appendChild(cv); }
    var d = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    var c = cv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    return c;
  }
  function even(P, step) { // points at one distance; a point keeps its state in [2]
    var o = [P[0]], left = step;
    for (var i = 1; i < P.length; i++) {
      var a = P[i - 1][0], b = P[i - 1][1], c = P[i][0], d = P[i][1], q = P[i][2], L = Math.hypot(c - a, d - b);
      while (L >= left) { var f = left / L; a += (c - a) * f; b += (d - b) * f; o.push([a, b, q]); L -= left; left = step; }
      left -= L;
    }
    o.push(P[P.length - 1]);
    return o;
  }
  function crossings(P) {
    var r = [], n = P.length;
    for (var i = 0; i < n - 1; i++) {
      var p = P[i], q = P[i + 1];
      for (var j = i + 3; j < Math.min(n - 1, i + 130); j++) {
        var e = P[j]; if (Math.abs(e[0] - p[0]) > 16 || Math.abs(e[1] - p[1]) > 16) continue;
        var g = P[j + 1], z = (q[0] - p[0]) * (g[1] - e[1]) - (q[1] - p[1]) * (g[0] - e[0]); if (!z) continue;
        var u = ((e[0] - p[0]) * (g[1] - e[1]) - (e[1] - p[1]) * (g[0] - e[0])) / z, v = ((e[0] - p[0]) * (q[1] - p[1]) - (e[1] - p[1]) * (q[0] - p[0])) / z;
        if (u >= 0 && u < 1 && v >= 0 && v < 1) r.push([i, j]);
      }
    }
    var hits = [], over = {};
    r.forEach(function (c, k) { hits.push([c[0], k], [c[1], k]); });
    hits.sort(function (a, b) { return a[0] - b[0]; });
    hits.forEach(function (h, i) { if (!over[h[1]]) over[h[1]] = i % 2 ? r[h[1]] : [r[h[1]][1], r[h[1]][0]]; });
    return Object.keys(over).map(function (k) { return over[k]; });
  }
  function line(x, p, c, w, o, cap, dx, dy) {
    x.beginPath();
    p.forEach(function (a, i) { x[i ? 'lineTo' : 'moveTo'](a[0] + (dx || 0), a[1] + (dy || 0)); });
    x.lineCap = cap || 'round'; x.strokeStyle = c; x.globalAlpha = o; x.lineWidth = w; x.stroke(); x.globalAlpha = 1;
  }
  function glass(x, P, w, small) {
    var runs = [], s = null;
    x.lineJoin = 'round';
    P.forEach(function (p) {
      if (p[2] !== s) { if (runs.length) runs[runs.length - 1].p.push(p); runs.push({ q: p[2], p: [] }); s = p[2]; }
      runs[runs.length - 1].p.push(p);
    });
    runs.forEach(function (r) { if (r.q !== 'off') for (var k = 0; k < 9; k++) line(x, r.p, LOOK[r.q][2], w * (1.5 + k * (small ? 0.34 : 0.62)), 0.058 * (1 - k * 0.07)); });
    function body(q, p, cap) {
      var k = LOOK[q];
      if (q === 'off') { line(x, p, k[0], w, 0.95, cap); line(x, p, k[1], Math.max(0.8, w - 2.2), 1, cap); line(x, p, '#BFE3EA', w * 0.14, 0.55, 'round', -w * 0.12, -w * 0.18); }
      else { line(x, p, k[0], w, 1, cap); line(x, p, k[1], w * 0.42, 0.9, cap); }
    }
    runs.forEach(function (r) { if (r.q === 'off') body(r.q, r.p); });
    runs.forEach(function (r) { if (r.q !== 'off') body(r.q, r.p); });
    var step = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) || 2, cut = function (i, k) { return P.slice(Math.max(0, i - k), i + 2 + k); };
    var cr = crossings(P);
    cr.forEach(function (c) { [[2.1, 0.34], [1.5, 0.5]].forEach(function (m) { line(x, cut(c[1], Math.max(1, Math.round(w * m[0] * 0.62 / step))), '#174A63', w * 1.02, m[1], 'butt'); }); });
    cr.forEach(function (c) { body(P[c[0]][2], cut(c[0], Math.max(1, Math.round(w * 0.75 / step))), 'butt'); });
  }
  function ease(t) { return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); }
  // one twist from x0 to x1. t: 0 tight, 1 let go; it opens from its two ends inward
  function twist(x0, x1, y, r, t, st) {
    var o = [], w = x1 - x0;
    for (var i = 0; i <= 60; i++) {
      var u = i / 60, a = u * Math.PI * 2, env = Math.sin(u * Math.PI), e = Math.min(1, Math.abs(u - 0.5) * 2.4), m = Math.pow(e, 3);
      var q = ease(t * 2 - (1 - Math.abs(u - 0.5) * 2)), k = m + (1 - m) * q;
      var tx = x0 + w * (0.5 + (u - 0.5) * 0.18) + Math.sin(a * 1.5 + Math.PI) * r * 1.15 * env * (w < 0 ? 1 : -1), ty = y - r * 0.6 * env + Math.sin(a * 2) * r * env;
      o.push([tx * (1 - k) + (x0 + w * u) * k, ty * (1 - k) + (y - Math.sin(a) * r * 0.55 * env) * k, st || (q > 0.9 ? 'free' : 'on')]);
    }
    return o;
  }
  var raf = 0;
  function art(host, s) {
    cancelAnimationFrame(raf);
    var W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    var rows = W / s.total < 42 ? 2 : 1, per = Math.ceil(s.total / rows), pad = rows > 1 ? 26 : Math.max(14, (W - 1320) / 2), cell = (W - 2 * pad) / per;
    var r = Math.min(rows > 1 ? 14 : 30, cell * 0.33), w = Math.max(3, Math.min(6.4, r / 3.8));
    var gap = H / rows, y0 = rows > 1 ? gap * 0.66 : H * 0.62;
    var go = s.moved >= 0 && s.done[s.moved] && !calm.matches ? s.moved : -1;
    function frame(t) {
      var P = [], y = y0;
      s.done.forEach(function (on, i) {
        var row = Math.floor(i / per), n = i % per, dir = row % 2 ? 1 : -1;
        y = y0 + row * gap;
        var x0 = dir < 0 ? W - pad - n * cell : pad + n * cell, moving = i === go && t < 1;
        var st = moving ? '' : on ? 'free' : i === s.now && (go < 0 || t >= 1) ? 'on' : 'off';
        var T = twist(x0, x0 + dir * cell, y, st === 'on' ? r * 1.2 : r, moving ? t : on ? 1 : 0, st);
        if (!i) T.unshift([W + 20, y, T[0][2]]);
        if (i && !n) { // the same line turns at the edge into the next row
          var ex = P[P.length - 1][0], ey = P[P.length - 1][1], side = dir > 0 ? -1 : 1, q = T[0][2];
          for (var k = 1; k < 16; k++) { var a = k / 16 * Math.PI; P.push([ex + side * Math.sin(a) * pad * 0.62, ey + (y - ey) * (1 - Math.cos(a)) / 2, q]); }
        }
        P = P.concat(T);
      });
      var last = P[P.length - 1];
      P.push([rows % 2 ? -20 : W + 20, y, last[2]]);
      glass(board(host, W, H), even(P, 2.6), w);
    }
    if (go < 0) { frame(1); return; }
    var t0 = performance.now();
    (function step(now) { var t = Math.min(1, Math.max(0, (now - t0) / 1150)); frame(t); if (t < 1) raf = requestAnimationFrame(step); })(t0);
  }
  function one(host, st) {
    var W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    var r = W * 0.2, T = twist(W * 0.88, W * 0.12, H * 0.6, r, st === 'free' ? 1 : 0, st);
    T.unshift([W - 9, H * 0.6, st]); T.push([9, H * 0.6, st]);
    glass(board(host, W, H), even(T, 1.8), Math.max(2.6, r / 4.2), true);
  }
  window.bwcBook = {
    art: art,
    mark: function (host, st) { one(host, st === 'done' ? 'free' : st === 'now' ? 'on' : 'off'); },
    write: function (host, on) { one(host, on ? 'free' : 'off'); }
  };
})();
