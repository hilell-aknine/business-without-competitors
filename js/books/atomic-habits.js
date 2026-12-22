/* atomic-habits: the page drawings. One bead per lesson on the curve of 1% a day; gold only when done. */
(function () {
  'use strict';
  var RING = '#a89c83', PAPER = '#f5eede', K = Math.pow(1.01, 365) - 1;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var sprite = document.createElement('canvas');
  sprite.width = sprite.height = 96;
  (function () {
    var c = sprite.getContext('2d'), g = c.createRadialGradient(33, 27, 2, 48, 48, 48);
    g.addColorStop(0, '#fff6d2'); g.addColorStop(0.26, '#f0c44a'); g.addColorStop(0.64, '#cf9414'); g.addColorStop(1, '#7e5206');
    c.fillStyle = g; c.beginPath(); c.arc(48, 48, 47, 0, 7); c.fill();
  })();

  function board(host, w, h) {
    var cv = host.querySelector('canvas');
    if (!cv) { cv = document.createElement('canvas'); host.appendChild(cv); }
    var d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * d; cv.height = h * d;
    if (host.id !== 'pcArt') { cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    var c = cv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    return c;
  }
  function bead(c, x, y, r, on) {
    if (on) {
      c.fillStyle = 'rgba(90,60,10,.16)'; c.beginPath(); c.ellipse(x + r * 0.25, y + r * 0.95, r * 0.95, r * 0.38, 0, 0, 7); c.fill();
      c.drawImage(sprite, x - r, y - r, r * 2, r * 2);
    } else {
      c.strokeStyle = '#7d725d'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r - 0.7, 0, 7); c.stroke();
    }
  }
  var raf = 0;
  function art(host, s) {
    cancelAnimationFrame(raf);
    var w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    var r = Math.max(9, Math.min(17, w / 58)), p = r + 5;
    var at = function (u) { return [p + u * (w - 2 * p), h - p - (Math.pow(1.01, u * 365) - 1) / K * (h - 2 * p)]; };
    var fall = s.moved >= 0 && s.done[s.moved] && !calm.matches ? s.moved : -1;
    function frame(k) { // k: 0..1, the bead that was just earned comes down a straight line
      var c = board(host, w, h);
      c.strokeStyle = RING; c.lineWidth = 1.2; c.beginPath();
      for (var j = 0; j <= 120; j++) c.lineTo.apply(c, at(j / 120));
      c.stroke();
      s.done.forEach(function (on, i) {
        var q = at(s.total > 1 ? i / (s.total - 1) : 1), x = q[0], y = q[1];
        c.fillStyle = PAPER; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill();
        if (i !== fall || k >= 1) { bead(c, x, y, r, on); return; }
        bead(c, x, y, r, false);
        var yy = -r + (y + r) * k * k;
        c.strokeStyle = '#2a2620'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, Math.max(0, yy - 60)); c.lineTo(x, yy - r); c.stroke();
        bead(c, x, yy, r, true);
      });
    }
    if (fall < 0) { frame(1); return; }
    var t0 = performance.now();
    (function go(t) { var k = Math.min(1, Math.max(0, (t - t0) / 650)); frame(k); if (k < 1) raf = requestAnimationFrame(go); })(t0);
  }
  function mark(host, st) {
    var c = board(host, 28, 28);
    c.fillStyle = PAPER; c.beginPath(); c.arc(14, 14, 12, 0, 7); c.fill();
    bead(c, 14, 13, 8.5, st === 'done');
    if (st === 'now') { c.fillStyle = '#2a2620'; c.beginPath(); c.arc(14, 13, 2.6, 0, 7); c.fill(); }
  }
  window.bwcBook = { art: art, mark: mark, write: function (host, on) { bead(board(host, 28, 28), 14, 13, 8.5, on); } };
})();
