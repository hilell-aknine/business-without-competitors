/* ai-from-inside: a wall of windows, right to left. A finished lesson: its blind is up and the street is in sight. The next one has a rust frame. */
(function () {
  'use strict';
  var INK = '#381F39', PLUM = '#8D637B', TAN = '#E9B581', CREAM = '#FFF4CB', RUST = '#B44832', COLS = 4;
  function rect(x, y, w, h, f, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (more || '') + '/>'; }
  function blind(w, h) {
    var o = rect(0, 0, w, h, PLUM), y;
    for (y = 12; y < h; y += 14) o += rect(0, y, w, 3, INK);
    return o;
  }
  function street(i, w, h) {
    var a = Math.round(h * (0.42 + (i * 7 % 5) * 0.05)), b = Math.round(h * (0.55 + (i * 3 % 4) * 0.05));
    return rect(0, 0, w, h, CREAM) + '<circle cx="' + (w * (i % 2 ? 0.72 : 0.3)) + '" cy="' + h * 0.3 + '" r="' + w * 0.1 + '" fill="' + TAN + '"/>' +
      rect(0, a, w * 0.34, h - a, TAN) + rect(w * 0.3, b, w * 0.42, h - b, PLUM) + rect(w * 0.7, a + 10, w * 0.3, h - a - 10, TAN) + rect(0, h - 14, w, 14, INK);
  }
  function art(host, s) {
    var n = Math.ceil(s.total / COLS), gap = 26, w = (560 - gap * (COLS + 1)) / COLS, h = (600 - gap * (n + 1)) / n, o = rect(0, 0, 560, 600, INK), i;
    for (i = 0; i < s.total; i++) {
      var x = 560 - (gap + w) * (i % COLS + 1), y = gap + (gap + h) * Math.floor(i / COLS), on = !!s.done[i];
      o += '<g transform="translate(' + x + ' ' + y + ')">' + (on ? street(i, w, h) : '') +
        (!on ? blind(w, h) : i === s.moved ? '<g class="sl-open">' + blind(w, h) + '</g>' : rect(0, 0, w, h * 0.12, PLUM)) +
        '<rect width="' + w + '" height="' + h + '" fill="none" stroke="' + (i === s.now ? RUST : TAN) + '" stroke-width="' + (i === s.now ? 9 : 4) + '"/></g>';
    }
    host.innerHTML = '<svg viewBox="0 0 560 600" focusable="false">' + o + '</svg>';
  }
  function mark(host, st, i) { host.textContent = String(i + 1); }
  window.bwcBook = { art: art, mark: mark };
})();
