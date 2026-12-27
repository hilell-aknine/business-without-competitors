/* offers: a stack of layers in a beam of light, one layer a lesson, from the floor up.
   A finished lesson lights its layer; the next one has a rust edge. */
(function () {
  'use strict';
  var INK = '#0D0F12', DARK = '#1A1D21', EDGE = '#4C5F6D', RUST = '#E0702F',
    LIT = [['#F1E5D2', '#C9B79C', '#8D7B67'], ['#4C5F6D', '#36434D', '#232C33'], ['#C0561D', '#A84917', '#7E3512']];
  function poly(p, f, e) { return '<polygon points="' + p + '" fill="' + f + '" ' + (e || '') + '/>'; }

  function stack(s) {
    var o = '', h = Math.min(30, 420 / s.total), front = h * .74;
    for (var i = 0; i < s.total; i++) {
      var y = 520 - i * h, dx = [0, 14, -8, 8, -14][i % 5], a = 130 + dx, b = 350 + dx, c = 455 + dx, on = !!s.done[i], now = i === s.now,
        k = on ? LIT[i % 3] : [DARK, '#14171A', '#0F1114'], line = on ? '' : 'stroke="' + (now ? RUST : EDGE) + '" stroke-width="' + (now ? 3 : 1) + '" stroke-linejoin="round"';
      o += '<g class="off-slab' + (on && i === s.moved ? ' is-lit' : '') + '">' +
        poly([a, y - front, b, y - front + 26, b, y + 26, a, y].join(' '), k[1], line) +
        poly([b, y - front + 26, c, y - front - 8, c, y - 8, b, y + 26].join(' '), k[2], line) +
        poly([a, y - front, a + 105, y - front - 34, c, y - front - 8, b, y - front + 26].join(' '), k[0], line) + '</g>';
    }
    return o;
  }

  function art(host, s) {
    host.innerHTML = '<svg viewBox="0 0 560 600" focusable="false"><defs>' +
      '<linearGradient id="off-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDBFAB" stop-opacity=".6"/><stop offset="1" stop-color="#CDBFAB" stop-opacity=".07"/></linearGradient>' +
      '<linearGradient id="off-f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#A84917"/><stop offset=".6" stop-color="#7E3512"/><stop offset="1" stop-color="' + INK + '"/></linearGradient></defs>' +
      '<rect width="560" height="600" fill="' + INK + '"/>' + poly('0 505 560 505 560 600 0 600', 'url(#off-f)') + poly('20 0 160 0 510 505 100 505', 'url(#off-b)') +
      poly('130 524 350 550 560 600 250 600', INK, 'opacity=".55"') + stack(s) + '</svg>';
  }
  function mark(host, st, i) { host.textContent = String(i + 1); }
  window.bwcBook = { art: art, mark: mark };
})();
