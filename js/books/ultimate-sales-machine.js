/* ultimate-sales-machine: a corner shop. Over the awning hang two strings of lamps,
   one lamp a lesson, read from the right. A finished lesson lights its lamp. */
(function () {
  'use strict';
  var COB = '#23409A', DEEP = '#162A6B', NIGHT = '#101E50', CREAM = '#FFF4E2', BUT = '#FFD15C', GLOW = '#FFE7A3', TOM = '#DB4B32',
    SKIN = '#C98560', HAIR = '#2A1B1A', PEACH2 = '#E9A98A', SUN = '#F9D9C2';
  function r(x, y, w, h, f, q, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (q || 0) + '" fill="' + f + '" ' + (e || '') + '/>'; }
  function p(d, f, e) { return '<path d="' + d + '" fill="' + f + '" ' + (e || '') + '/>'; }
  function l(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function c(x, y, a, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + a + '" fill="' + f + '" ' + (e || '') + '/>'; }

  function shop() {
    var o = p('M100 880H1130V1030H100Z', '#D98F70') + p('M100 880H1130V894H100Z', '#B96F55') +
      r(150, 250, 930, 630, COB) + r(150, 250, 930, 18, DEEP) + r(215, 400, 540, 480, GLOW) + r(215, 400, 540, 480, 'url(#usm-g)');
    [560, 680].forEach(function (y) { o += r(235, y, 500, 12, TOM); });
    [[250, 46, 70, COB], [306, 34, 92, CREAM], [350, 56, 58, TOM], [620, 40, 86, CREAM], [670, 52, 62, COB]].forEach(function (a) { o += r(a[0], 560 - a[2], a[1], a[2], a[3], 5); });
    [[246, 60, 54, TOM], [316, 38, 84, COB], [632, 44, 80, TOM], [684, 36, 60, CREAM]].forEach(function (a) { o += r(a[0], 680 - a[2], a[1], a[2], a[3], 5); });
    o += r(235, 780, 500, 100, PEACH2) + r(235, 772, 500, 14, DEEP) + r(205, 330, 560, 172, DEEP);
    for (var y = 342; y < 488; y += 22) o += r(205, y, 560, 11, '#2C4CB0');
    o += r(205, 488, 560, 20, CREAM, 4) + r(815, 400, 210, 480, DEEP, 6) + r(835, 424, 170, 250, GLOW, 4) + r(835, 424, 170, 250, 'url(#usm-g)', 4) +
      r(990, 700, 14, 60, BUT, 7) + r(862, 470, 116, 60, CREAM, 6) +
      '<text x="920" y="514" text-anchor="middle" font-family="Heebo" font-weight="800" font-size="38" fill="' + TOM + '">פתוח</text>';
    for (var i = 0; i < 14; i++) { var x = 125 + i * 70; o += p('M' + x + ' 236H' + (x + 70) + 'V336a35 35 0 0 1 -70 0Z', i % 2 ? CREAM : TOM); }
    o += r(125, 222, 980, 20, DEEP, 4) + p('M125 236H1105V262H125Z', '#000', 'opacity=".12"');
    /* the keeper, from behind, lifting the shutter */
    o += p('M400 1005 L560 1005 L820 1030 H560Z', '#B96F55', 'opacity=".55"') +
      l('M452 772 L446 974', NIGHT, 54) + l('M518 772 L528 974', NIGHT, 54) + r(412, 992, 60, 24, HAIR, 10) + r(506, 992, 60, 24, HAIR, 10) +
      p('M412 600 Q485 560 558 600 L566 800 Q485 822 404 800Z', CREAM) + l('M428 622 L390 560 L402 506', CREAM, 46) + l('M542 622 L582 560 L570 506', CREAM, 46) +
      c(402, 498, 22, SKIN) + c(570, 498, 22, SKIN) + l('M440 590 L530 806', TOM, 10) + l('M530 590 L440 806', TOM, 10) +
      p('M410 742 Q485 760 562 742 L568 860 Q485 880 402 860Z', TOM) + r(468, 540, 34, 44, SKIN, 10) + c(485, 508, 48, SKIN) +
      p('M437 516 Q428 446 485 446 Q542 446 533 516 Q520 548 485 548 Q450 548 437 516Z', HAIR);
    return o;
  }

  /* two strings, the first lamp on the right of the upper one */
  function lamps(s) {
    var per = Math.ceil(s.total / 2), o = '';
    [0, 1].forEach(function (row) {
      var y = 40 + row * 110, x0 = 150, x1 = 1080, n = Math.min(per, s.total - row * per);
      o += l('M' + (x0 - 40) + ' ' + (y - 34) + ' Q' + ((x0 + x1) / 2) + ' ' + (y + 26) + ' ' + (x1 + 40) + ' ' + (y - 34), DEEP, 5);
      for (var k = 0; k < n; k++) {
        var i = row * per + k, x = x1 - (x1 - x0) * (k + .5) / per, t = (x - x0 + 40) / (x1 - x0 + 80);
        var yy = y - 34 + 120 * t * (1 - t), on = !!s.done[i];
        o += r(x - 8, yy, 16, 16, DEEP, 3) + '<g class="usm-lamp' + (on && i === s.moved ? ' is-lit' : '') + '">' +
          (on ? c(x, yy + 34, 52, 'url(#usm-h)') : '') +
          c(x, yy + 34, 22, on ? BUT : SUN, on ? '' : 'stroke="' + (i === s.now ? TOM : DEEP) + '" stroke-width="' + (i === s.now ? 9 : 4) + '"') + '</g>';
      }
    });
    return o;
  }

  function art(host, s) {
    host.innerHTML = '<svg viewBox="100 -30 1030 1060" focusable="false"><defs>' +
      '<linearGradient id="usm-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC24A" stop-opacity=".55"/><stop offset="1" stop-color="#FFF0C2" stop-opacity=".2"/></linearGradient>' +
      '<radialGradient id="usm-h"><stop offset="0" stop-color="#FFD15C" stop-opacity=".75"/><stop offset="1" stop-color="#FFD15C" stop-opacity="0"/></radialGradient>' +
      '</defs>' + shop() + lamps(s) + '</svg>';
  }
  function mark(host, st, i) { host.textContent = String(i + 1); }
  window.bwcBook = { art: art, mark: mark };
})();
