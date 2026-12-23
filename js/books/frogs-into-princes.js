/* frogs-into-princes: the page drawings, ported from the brand book. One playing card with two heads.
   Every lesson is a card on the table, frog up. A lesson that was done is the same card after half a turn, prince up.
   A card only slides on the table or turns around its middle: no flip in the air and no card back. */
(function () {
'use strict';
const INK = '#14212B', IV = '#FBF4DF', GR = '#3FA556', BL = '#2747B0', YE = '#F5C02C';
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
const D = () => Math.min(2, window.devicePixelRatio || 1);
const ez = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const P = d => typeof d == 'string' ? new Path2D(d) : d;
const circ = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; };

/* ---- the card letters: one thick stroke with square ends, on a grid six units tall ---- */
const G = { 'א': [4.1, 'M.5 0 3.6 6M3.6 0V1.7L2.4 2.9M.5 6V4.2L1.6 3'], 'ב': [4.1, 'M.2 0H3.1V6M0 6H4.1'], 'ג': [2.9, 'M.5 0H2.3V6M2.3 3.9 .3 6'], 'ד': [4, 'M0 0H4M3 0V6'], 'ה': [4.1, 'M.2 0H3.5V6M.7 2.5V6'], 'ו': [1.7, 'M.1 0H1.1V6'], 'ז': [2.6, 'M0 0H2.6M1.3 0V6'], 'ח': [4.1, 'M.6 6V0H3.5V6'], 'ט': [4.1, 'M.6 0V6H3.5V0H2V2.1'], 'י': [1.7, 'M.1 0H1.1V2.8'], 'כ': [3.9, 'M.2 0H3.3V6H.2'], 'ך': [3.8, 'M.2 0H3.2V8.2'], 'ל': [4, 'M.6-2.6V0H3.4V2.6L1.3 6'], 'מ': [4.1, 'M.7 6V2L2 0H3.5V6H2.2M0 0 1.1 1.3'], 'ם': [4.1, 'M0 0H3.5V6H.6V0'], 'נ': [3, 'M.9 0H2.4V6H0'], 'ן': [1.7, 'M.1 0H1.1V8.2'], 'ס': [4.1, 'M0 0H3.5V3.9Q3.5 6 2.05 6Q.6 6 .6 3.9V0'], 'ע': [3.9, 'M3.4 0V3.6L.3 6M1 0 1.3 5.1'], 'פ': [4.1, 'M2.1 2.8H.6V0H3.5V6H0'], 'ף': [4.1, 'M2.1 2.8H.6V0H3.5V8.2'], 'צ': [3.9, 'M.5 0 3.5 6H0M3.4 0V1.5L2.1 3.1'], 'ץ': [3.7, 'M.5 0 1.7 3.2V8.2M3.2 0V1.5L1.7 3.4'], 'ק': [4.1, 'M0 0H3.5V4.4M.7 2.6V8.2'], 'ר': [3.6, 'M0 0H3V6'], 'ש': [4.3, 'M.6 0V6H3.7V0M2.15 0V6'], 'ת': [4.1, 'M0 6H1V0H3.5V6'],
  '1': [2, 'M.2 1.3 1.3 0V6'], '2': [3.2, 'M.1 0H3V3H.1V6H3.1'], '3': [3.2, 'M.1 0H3V6H.1M1.1 3H3'], '4': [3.4, 'M.3 0V3.5H3.3M2.5 0V6'] };
const tw = s => [...s].reduce((a, c) => a + G[c][0] + .9, -.9);
function wsvg(w) {
  const W = tw(w); let x = W, d = '';
  for (const c of w) { x -= G[c][0]; d += '<path d="' + G[c][1] + '" transform="translate(' + x.toFixed(2) + ')"/>'; x -= .9; }
  return '<svg class="fp-wd" viewBox="-.7 -3.3 ' + (W + 1.4).toFixed(2) + ' 12.2" style="width:' + ((W + 1.4) * .118).toFixed(3) + 'em" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.15" stroke-miterlimit="2.5">' + d + '</g><g class="fp-in" fill="none" stroke-width=".2" stroke-miterlimit="2.5">' + d + '</g></svg>';
}
/* the big title only, and only when every letter of it exists in the alphabet. The words stay the page's own. */
function title() {
  const h = document.getElementById('pcTitle');
  if (!h || h.querySelector('svg')) return;
  const t = h.textContent.trim(), words = t.split(/\s+/);
  if (!t || words.some(w => [...w].some(c => !G[c] || !isNaN(c)))) return;
  h.setAttribute('aria-label', t);
  h.innerHTML = words.map(w => '<span class="fp-w">' + wsvg(w) + '</span>').join(' ');
}
function wr(c, s, x, y, u, col) {
  c.save(); c.lineCap = 'butt'; c.lineJoin = 'miter'; c.miterLimit = 2.5;
  for (const ch of s) { const g = G[ch]; x -= g[0] * u; c.save(); c.translate(x, y); c.scale(u, u); c.strokeStyle = col; c.lineWidth = 1.15; c.stroke(new Path2D(g[1])); c.restore(); x -= .9 * u; }
  c.restore();
}

/* ---- the press: a black line of one weight, flat colour pushed a little off the line ---- */
let SPK, MOT;
(() => {
  let s = 7; const r = () => (s = s * 48271 % 2147483647) / 2147483647, mk = f => { const v = document.createElement('canvas'); v.width = v.height = 180; f(v.getContext('2d')); return v; };
  SPK = mk(c => { c.fillStyle = '#000'; for (let i = 0; i < 110; i++) { c.globalAlpha = .5 + r() * .5; c.beginPath(); c.arc(r() * 180, r() * 180, .35 + r() * r() * 1.5, 0, 7); c.fill(); } });
  MOT = mk(c => { for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(251,244,223,' + (.03 + r() * .07) + ')'; c.beginPath(); c.arc(r() * 180, r() * 180, 8 + r() * 22, 0, 7); c.fill(); } });
})();
class Pen {
  constructor(w, h, k) { const v = this.v = document.createElement('canvas'); v.width = Math.round(w * k); v.height = Math.round(h * k); this.c = v.getContext('2d'); this.k = k; this.c.setTransform(k, 0, 0, k, 0, 0); this.c.lineJoin = this.c.lineCap = 'round'; }
  f(d, col, lw = 3, lc = INK) {
    const c = this.c, p = P(d);
    if (col) { c.save(); if (col != IV && col != INK) { const m = c.getTransform(); c.setTransform(m.a, m.b, m.c, m.d, m.e + 2 * this.k, m.f + 1.5 * this.k); } c.fillStyle = col; c.fill(p); c.restore(); }
    if (lw) { c.strokeStyle = lc; c.lineWidth = lw; c.stroke(p); }
    return this;
  }
  l(d, lw = 3, lc = INK) { return this.f(d, 0, lw, lc); }
  hat(d, t, col = INK, g = 9, lw = 2.2) {
    const c = this.c; c.save(); c.clip(P(d)); c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.lineCap = 'butt'; c.beginPath();
    if (t == 's') for (let i = -760; i < 430; i += g) { c.moveTo(i, -430); c.lineTo(i + 860, 430); }
    else if (t == 'v') { c.lineJoin = 'miter'; c.moveTo(-20, 221); for (let i = -20; i < 330; i += g) { c.lineTo(i + g / 2, 199); c.lineTo(i + g, 221); } }
    else { for (let y = -430, n = 0; y < 430; y += g, n++) for (let x = -320 + (n % 2) * g / 2; x < 320; x += g) { c.moveTo(x + lw * .8, y); c.arc(x, y, lw * .8, 0, 7); } c.fill(); c.restore(); return this; }
    c.stroke(); c.restore(); return this;
  }
  at(x, y, s, r, fn) { const c = this.c; c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(s, s); fn(this); c.restore(); return this; }
  pip(t, x, y, s) { return this.at(x, y, s / 24, 0, PIP[t]); }
  fin() { const c = this.c, v = this.v; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(MOT, 'repeat'); c.fillRect(0, 0, v.width, v.height); c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.createPattern(SPK, 'repeat'); c.fillRect(0, 0, v.width, v.height); c.globalCompositeOperation = 'source-over'; return v; }
}
const on = (c, k) => { const q = Object.create(Pen.prototype); q.c = c; q.k = k; c.lineJoin = c.lineCap = 'round'; return q; };
const PIP = {
  eye: q => { q.f('M-11 0Q0-10 11 0Q0 10-11 0Z', IV, 2); q.f(circ(0, 0, 4.3), BL, 0); q.f(circ(0, 0, 1.9), INK, 0); },
  touch: q => { q.f('M0-11C5-11 8-6 8 1C8 7 5 11 0 11C-5 11-8 7-8 1C-8-6-5-11 0-11Z', YE, 2); q.l('M-4.6 3.5Q0-3 4.6 3.5M-4.8-1.5Q0-8.5 4.8-1.5M-3 7.2Q0 3.6 3 7.2', 1.3); },
  frame: q => { q.f('M0-11 11 0 0 11-11 0Z', GR, 2); q.f('M0-5 5 0 0 5-5 0Z', IV, 1.6); },
  crown: q => q.f('M-9 8V-5L-4-1 0-8 4-1 9-5V8Z', YE, 2) };

/* ---- the two heads. three spots on one, three buttons on the other ---- */
function prince(q) {
  const sl = 'M52 214C52 186 88 172 122 168L136 178V214ZM248 214C248 186 212 172 178 168L164 178V214Z';
  q.f('M52 214C52 186 88 172 122 168L150 186 178 168C212 172 248 186 248 214Z', BL); q.hat(sl, 's', IV, 11, 2.4); q.l(sl, 3);
  q.f('M137 178h26v36h-26Z', YE, 2.6); [187, 198, 209].forEach(y => q.f(circ(150, y, 3.6), INK, 0));
  q.f('M114 162 127 176 139 163 150 179 161 163 173 176 186 162 180 188H120Z', IV, 2.6);
  q.at(0, 18, 1, 0, q => {
    q.f('M113 62C90 66 84 106 93 130C99 144 117 138 117 124Z', INK, 0); q.f('M187 62C210 66 216 106 207 130C201 144 183 138 183 124Z', INK, 0);
    q.l('M98 96q8 8 4 22M108 110q5 9 0 20M202 96q-8 8-4 22M192 110q-5 9 0 20', 2, IV);
    q.f('M114 58H186V104C186 128 168 144 150 144C132 144 114 128 114 104Z', IV, 3);
    [134, 166].forEach(x => { q.f('M' + (x - 9) + ' 94Q' + x + ' 85 ' + (x + 9) + ' 94Q' + x + ' 102 ' + (x - 9) + ' 94Z', IV, 2.2); q.f(circ(x, 94, 3.4), INK, 0); });
    q.l('M124 83q10-6 20-1M156 82q10-5 20 1M150 93V114h-7M141 127q9 6 18 0', 2.6);
    q.f('M106 60 100 22 124 38 150 12 176 38 200 22 194 60Z', YE, 3); q.f('M104 51H196V64H104Z', BL, 3); [122, 150, 178].forEach(x => q.f(circ(x, 57.5, 2.7), IV, 0));
    [[100, 20], [150, 10], [200, 20]].forEach(p => q.f(circ(p[0], p[1], 5), YE, 2.6));
  });
}
function frog(q) {
  const hd = 'M62 122C62 88 100 74 150 74C200 74 238 88 238 122C238 154 200 166 150 166C100 166 62 154 62 122Z';
  q.f('M44 214C44 178 86 158 150 158C214 158 256 178 256 214Z', GR); q.f('M104 214C104 184 196 184 196 214Z', IV, 2.6); [130, 150, 170].forEach(x => q.f(circ(x, 202, 4), INK, 0));
  [78, 222].forEach(x => q.f('M' + (x - 23) + ' 214C' + (x - 25) + ' 197 ' + (x - 10) + ' 195 ' + (x - 8) + ' 207C' + (x - 6) + ' 193 ' + (x + 6) + ' 193 ' + (x + 8) + ' 207C' + (x + 10) + ' 195 ' + (x + 25) + ' 197 ' + (x + 23) + ' 214Z', GR, 2.6));
  [106, 194].forEach(x => q.f(circ(x, 68, 27), GR)); q.f(hd, GR);
  q.hat('M62 122C62 104 70 92 84 84L96 150C74 144 62 136 62 122ZM238 122C238 104 230 92 216 84L204 150C226 144 238 136 238 122Z', 'd', INK, 11, 2.2);
  [106, 194].forEach(x => { q.f(circ(x, 66, 17), YE, 2.6); q.f('M' + (x - 12) + ' 66Q' + x + ' 57 ' + (x + 12) + ' 66Q' + x + ' 75 ' + (x - 12) + ' 66Z', INK, 0); });
  q.l('M84 126C108 150 192 150 218 126', 3.4); q.f(circ(141, 106, 2.6), INK, 0); q.f(circ(159, 106, 2.6), INK, 0);
}
function duo(k) { // the face of the card: prince above the belt, the frog upside down below it
  const q = new Pen(300, 420, k);
  q.l('M17 17H283V403H17Z', 1.8).l('M23.5 23.5H276.5V396.5H23.5Z', 1.8);
  prince(q); q.at(300, 420, 1, Math.PI, frog);
  const b = 'M30 199H270V221H30Z'; q.f(b, YE, 0); q.hat(b, 'v', INK, 15, 2.4); q.l(b, 3);
  return q.fin();
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

/* ---- the table: columns of four, and a card that is left over lies beside them ---- */
const SUIT = ['eye', 'touch', 'frame'];
function lay(n, W) {
  const lone = n > 4 && n % 4 === 1, cols = lone ? (n - 1) / 4 : Math.ceil(n / 4), slots = cols + (lone ? 1 : 0);
  const cw = Math.round(Math.min(W / 4.5, W / (1.24 + (slots - 1) * 1.09))), ch = cw * 1.4, st = ch * .37, top = cw * .62 + ch / 2;
  const x0 = W - (W - cw * (1.24 + (slots - 1) * 1.09)) / 2 - cw * .62;
  return { n, lone, cols, cw, ch, st, top, x: i => x0 - (i >> 2) * cw * 1.09, y: i => lone && i === n - 1 ? top + st * 1.5 : top + (i & 3) * st };
}
const suitOf = (i, n) => { const lone = n > 4 && n % 4 === 1; return lone && i === n - 1 ? 'crown' : SUIT[(i >> 2) % 3]; };

/* the plates are made once per size, in short slices, so the page never waits for the drawing */
let shopKey = '', face = null, cards = [], token = 0;
function card(i, L) { // one card as it lies, prince up: face, edge, and its number and suit in two opposite corners
  const w = L.cw, h = L.ch, u = w / 300, v = document.createElement('canvas'), pad = 3;
  v.width = Math.ceil(w) + pad * 2; v.height = Math.ceil(h) + pad * 2;
  const c = v.getContext('2d'), court = L.lone && i === L.n - 1, suit = suitOf(i, L.n);
  c.translate(v.width / 2, v.height / 2);
  c.fillStyle = IV; rr(c, -w / 2, -h / 2, w, h, w * .065); c.fill(); c.drawImage(face, -w / 2, -h / 2, w, h);
  c.strokeStyle = INK; c.lineWidth = Math.max(1.2, u * 2.4); rr(c, -w / 2, -h / 2, w, h, w * .065); c.stroke();
  for (let e = 0; e < 2; e++) { c.save(); if (e) c.rotate(Math.PI); wr(c, court ? (e ? 'צ' : 'נ') : '' + ((i & 3) + 1), 117 * u, -180 * u, 3.9 * u, INK); on(c, u).pip(suit, 106 * u, -135 * u, 23 * u); c.restore(); }
  return v;
}
function prepare(L, then) {
  const me = ++token, key = L.cw + '/' + L.n;
  if (key !== shopKey) { shopKey = key; face = null; cards = []; }
  (function step() {
    if (me !== token) return;
    const t = performance.now();
    if (!face) { face = duo(Math.max(.2, L.cw / 300)); return setTimeout(step, 0); }
    for (let i = 0; i < L.n; i++) if (!cards[i]) { cards[i] = card(i, L); if (performance.now() - t > 6) return setTimeout(step, 0); }
    then();
  })();
}

let raf = 0, was = null; // was: how every card lay when it was last drawn
function art(host, s) {
  title();
  const w = host.clientWidth, n = s.total;
  if (!w || !n) return;
  let cv = host.querySelector('canvas');
  if (!cv) { cv = document.createElement('canvas'); host.appendChild(cv); }
  const W = Math.round(w * D()), H = Math.round(W * .8), L = lay(n, W * .9), ox = Math.round(W * .05), oy = Math.round(L.cw * .08); // room around the table for a card that turns
  cancelAnimationFrame(raf);
  prepare(L, () => {
    cancelAnimationFrame(raf);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext('2d'), pen = on(c, L.cw / 150);
    const jit = i => (((i + 1) * 37) % 7 - 3) * .008;
    const to = s.done.map((d, i) => ({ r: d ? jit(i) : i === s.now ? Math.PI - .11 : Math.PI + jit(i), up: !d && i === s.now ? 1 : 0 }));
    const from = s.moved >= 0 && !calm.matches && was && was.length === n ? was : null;
    const draw = (p) => {
      const e = ez(p), cur = to.map((t, i) => from ? { r: from[i].r + (t.r - from[i].r) * e, up: from[i].up + (t.up - from[i].up) * e } : t);
      was = cur;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.translate(ox, oy);
      for (let col = 0; col < L.cols; col++) pen.pip(SUIT[col % 3], L.x(col * 4), L.cw * .2, L.cw * .3);
      if (L.lone) pen.pip('crown', L.x(n - 1), L.y(n - 1) - L.ch / 2 - L.cw * .25, L.cw * .3);
      for (let i = 0; i < n; i++) {
        const k = cur[i], x = L.x(i), y = L.y(i) - k.up * L.st * .42, lift = Math.max(k.up, from && i === s.moved ? Math.sin(Math.PI * p) : 0);
        const sx = L.cw * (.022 + .048 * lift), sy = L.cw * (.032 + .068 * lift), v = cards[i];
        c.save(); c.translate(x + sx, y + sy); c.rotate(k.r); c.fillStyle = 'rgba(8,36,26,.45)'; rr(c, -L.cw / 2, -L.ch / 2, L.cw, L.ch, L.cw * .065); c.fill(); c.restore();
        c.save(); c.translate(x, y); c.rotate(k.r); c.drawImage(v, -v.width / 2, -v.height / 2); c.restore();
      }
    };
    if (!from) { draw(1); return; }
    const t0 = performance.now();
    (function go(t) { const p = Math.min(1, Math.max(0, (t - t0) / 1150)); draw(p); if (p < 1) raf = requestAnimationFrame(go); })(t0);
  });
}

/* ---- the small sign: the same card, frog up, lying on its side, or prince up ---- */
const MC = '<svg class="fp-mc" viewBox="0 0 30 42" aria-hidden="true" focusable="false"><path d="M1.6 21V5a3.4 3.4 0 0 1 3.4-3.4H25a3.4 3.4 0 0 1 3.4 3.4V21Z" fill="#2747B0"/><path d="M1.6 21V37a3.4 3.4 0 0 0 3.4 3.4H25a3.4 3.4 0 0 0 3.4-3.4V21Z" fill="#3FA556"/><path d="M7.6 16.4V7.2l4.2 3.6L15 5l3.2 5.8 4.2-3.6v9.2Z" fill="#F5C02C" stroke="#14212B" stroke-width="1.1" stroke-linejoin="round"/><g transform="rotate(180 15 21)" stroke="#14212B"><circle cx="10.2" cy="10.4" r="3.9" fill="#F5C02C" stroke-width="1.1"/><circle cx="19.8" cy="10.4" r="3.9" fill="#F5C02C" stroke-width="1.1"/><path d="M8.4 10.4h3.6M18 10.4h3.6" stroke-width="1.8"/><path d="M8 16.4q7 3.6 14 0" fill="none" stroke-width="1.3"/></g><path d="M1.6 21H28.4" stroke="#14212B" stroke-width="1.5"/><rect x="1.2" y="1.2" width="27.6" height="39.6" rx="3.6" fill="none" stroke="#14212B" stroke-width="1.8"/></svg>';
function sign(host, st) {
  let v = host.firstElementChild;
  if (!v) { host.innerHTML = MC; v = host.firstElementChild; }
  v.setAttribute('class', 'fp-mc fp-' + st);
}
function mark(host, st, i, s) {
  sign(host, st);
  const row = host.parentNode; // the first row of every four carries the sign of its suit
  if (row && s && i % 4 === 0) row.setAttribute('data-suit', suitOf(i, s.total));
}
window.bwcBook = { art: art, mark: mark, write: (host, on) => sign(host, on ? 'done' : 'now') };
})();
