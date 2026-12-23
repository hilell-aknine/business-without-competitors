/* using-your-brain: the page drawings. The view up the aisle of a bus, from the seat you sit in. The windshield is the screen.
   Every lesson that is done moves you one row forward: fewer seats ahead, a bigger windshield, more of its light in the cabin.
   When all are done you sit at the wheel. Airbrush through stencils: flat colour, a dark gap between shapes, soft grain in the shading.
   Each still is painted once, in short turns, and kept; the move between two stills is only two pictures drawn over each other. */
(function () {
'use strict';
const TAU = Math.PI * 2, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const NO = new Float32Array(65536); { let s = 7; for (let i = 0; i < 65536; i++) { s = (s * 48271) % 2147483647; NO[i] = s / 2147483647; } }
const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`, mx = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const K = { gd: hx('#190A10'), wine: hx('#6E1F33'), wined: hx('#3E111E'), winel: hx('#B4526A'), rub: hx('#120D11'), chr: hx('#C9CED2'), cream: hx('#F6EEDD'), sky: hx('#CFF7EE'), skin: hx('#E9CDB4') };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

/* ---- the spray booth: three sheets. b flat stencil colour, d dark spray, t light spray ---- */
function Sheet(pw, ph, k) {
  const L = [0, 1, 2].map(() => { const g = mk(pw, ph).getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, 0, 0); g.lineJoin = g.lineCap = 'round'; return g; });
  return { w: pw / k, h: ph / k, k, L, b: L[0], d: L[1], t: L[2], gs: Math.max(1, 0.75 / k) };
}
const P = p => typeof p === 'string' ? new Path2D(p) : p;
function cut(s, p, f, gap = 1.3) { p = P(p); for (const g of s.L) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; g.fill(p); if (gap) { g.lineWidth = gap * 2 * s.gs; g.stroke(p); } g.restore(); } if (f) { s.b.fillStyle = f; s.b.fill(p); } }
function rod(s, pts, w, f, gap = 1) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); for (const g of s.L) { g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = w + gap * 2 * s.gs; g.stroke(p); g.restore(); } if (f) { s.b.strokeStyle = f; s.b.lineWidth = w; s.b.stroke(p); } }
function spr(s, l, p, f, clip) { const g = s[l]; g.save(); if (clip) g.clip(P(clip)); g.fillStyle = f; g.fill(P(p)); g.restore(); }
function at(s, x, y, sx, sy, r, fn) { for (const g of s.L) { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy); } fn(); for (const g of s.L) g.restore(); }
function clipAll(s, p, fn) { p = P(p); for (const g of s.L) { g.save(); g.clip(p); } fn(); for (const g of s.L) g.restore(); }
const GX = mk(1, 1).getContext('2d');
const LG = (x0, y0, x1, y1, ...st) => { const q = GX.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; };
const RG = (x, y, r, ...st) => { const q = GX.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; };
const rect = (x, y, w, h, r) => { const p = new Path2D(); r ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h); return p; };
const circ = (x, y, r, ry) => { const p = new Path2D(); p.ellipse(x, y, r, ry || r, 0, 0, TAU); return p; };
const ring = (x, y, r, ry, t) => { const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, TAU); p.moveTo(x + r - t, y); p.ellipse(x, y, r - t, ry - t, 0, 0, TAU, true); return p; };
const poly = (...q) => { const p = new Path2D(); q.forEach((a, i) => i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1])); p.closePath(); return p; };
/* the print: band after band. The grain is gentle: half of every spray stays smooth, the other half breaks into grains */
function* print(s, cv) {
  const W = s.b.canvas.width, H = s.b.canvas.height, G = K.gd, BH = 24;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d');
  for (let y0 = 0; y0 < H; y0 += BH) {
    const h = Math.min(BH, H - y0), B = s.b.getImageData(0, y0, W, h).data, D = s.d.getImageData(0, y0, W, h).data, T = s.t.getImageData(0, y0, W, h).data, im = c.createImageData(W, h), o = im.data;
    for (let yy = 0, i = 0; yy < h; yy++) {
      const y = y0 + yy, ry = (y & 255) << 8, rz = ((y * 7 + 91) & 255) << 8;
      for (let x = 0; x < W; x++, i += 4) {
        const n = NO[ry | (x & 255)]; let a = B[i + 3] / 255, r = G[0], g = G[1], b = G[2], q, e;
        if (a) { r += (B[i] - r) * a; g += (B[i + 1] - g) * a; b += (B[i + 2] - b) * a; }
        q = D[i + 3]; if (q) { q /= 255; e = (q * 1.25 - n) * 2.4; q *= 0.5 + 0.5 * (e < 0 ? 0 : e > 1 ? 1 : e); r += (D[i] - r) * q; g += (D[i + 1] - g) * q; b += (D[i + 2] - b) * q; }
        q = T[i + 3]; if (q) { q /= 255; e = (q * 1.25 - NO[rz | ((x * 3 + 40) & 255)]) * 2.4; q *= 0.5 + 0.5 * (e < 0 ? 0 : e > 1 ? 1 : e); r += (T[i] - r) * q; g += (T[i + 1] - g) * q; b += (T[i + 2] - b) * q; }
        const t = 0.97 + n * 0.06; o[i] = r * t; o[i + 1] = g * t; o[i + 2] = b * t; o[i + 3] = 255;
      }
    }
    c.putImageData(im, 0, y0);
    yield;
  }
}
/* ---- the picture the head is showing. It lives on 100 by 64 and is the only place with warm colours ---- */
const DK = [22, 9, 14], toner = (b = 1, c = 1, hz = 0) => h => { let q = hx(h); const l = q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11; q = q.map(v => l + (v - l) * c); q = b <= 1 ? mx(DK, q, b) : mx(q, [255, 255, 255], cl((b - 1) * 1.8)); if (hz) q = mx(q, K.sky, hz); return rgb(q); };
const BG = 'M0 0H100V64H0Z';
function shout(s, tn) { cut(s, BG, tn('#D9512C'), 0); cut(s, circ(36, 40, 25), tn('#F3D9BF'), 0.8); cut(s, 'M17 21L38 29L37 34L15 27Z', tn('#2A1216'), 0); cut(s, 'M57 21L42 29L43 34L59 27Z', tn('#2A1216'), 0); cut(s, circ(27, 35, 3), tn('#2A1216'), 0); cut(s, circ(49, 35, 3), tn('#2A1216'), 0); cut(s, 'M23 46C30 40 46 40 53 46C51 63 26 63 23 46Z', tn('#3A0F18'), 0.5); cut(s, 'M28 45.5H48V49H28Z', tn('#FFFFFF'), 0); cut(s, 'M66 30L96 12L85 29L99 33L85 40L96 56L66 43Z', tn('#F7C948'), 0.8); }
function board(s, o, HZ) {
  const d = o.d || 0, q = lp(1, 0.2, Math.pow(d, 0.8)), S = o.sz * q, w = 250 * S, h = 160 * S, cx = 320, ft = HZ + 110 * q, yb = ft - 34 * q, x = cx - w / 2, y = yb - h, b = o.b, tn = toner(b, 1 - 0.5 * d, 0.4 * d), R = rect(x, y, w, h);
  for (const e of [-0.3, 0.3]) cut(s, rect(cx + w * e - 2.5 * q, yb, 5 * q, ft - yb), '#1A1014', 0.5 * q + 0.2);
  cut(s, rect(x - 5 * S, y - 5 * S, w + 10 * S, h + 10 * S, 3 * S), rgb(mx(K.chr, K.sky, 0.3 * d)), 1.1 * q + 0.3);
  cut(s, R, tn('#000000'), 0.5);
  clipAll(s, R, () => { at(s, x, y, w / 100, h / 64, 0, () => shout(s, tn)); spr(s, 't', R, LG(x, y, x + w * 0.6, y + h, 0, `rgba(255,255,255,${0.25 * Math.min(1, b)})`, 0.5, 'rgba(255,255,255,0)')); });
}
/* a hand from the driver's eyes. w: 0 yours, with the cream cuff. 2 the cuffed one */
const FIST = 'M-15 -6C-16 -20 14 -22 17 -8C20 4 18 14 12 18H-11C-16 14 -15 2 -15 -6Z';
function hand(s, x, y, sc, rot, w) {
  at(s, x, y, sc, sc, rot, () => {
    cut(s, 'M-13 16C-15 60 -20 160 -26 330H34C28 160 19 60 15 16Z', '#1C1217', 1.2);
    cut(s, rect(-16, 15, 33, w ? 12 : 8, 3), rgb(w ? K.chr : K.cream), 0.8);
    cut(s, FIST, rgb(K.skin), 1.2); for (const a of [-7, 0, 7]) cut(s, rect(a - 0.5, -17, 1, 12), null, 0.5);
    cut(s, 'M-15 -2C-24 -2 -24 10 -14 12Z', rgb(K.skin), 0.8);
    spr(s, 'd', circ(6, 10, 24), RG(6, 10, 24, 0, 'rgba(70,24,24,.5)', 1, 'rgba(70,24,24,0)'), FIST);
  });
}
/* ---- the aisle. pos 0 is the back bench, 10 is right behind the driver. lt 0..1: how much of the windshield's light reaches you ---- */
/* the canvas only really paints when it is read, so each turn ends with a one-pixel read: the work is then spread over the turns */
function* tick(s) { for (const g of s.L) g.getImageData(0, 0, 1, 1); yield; }
function* aisle(s, o) {
  const HD = s.h, vx = 320, vy = o.vy, f = 330, eye = 1.22, ZF = 9.7, zc = o.pos * 0.85 - 0.95, zn = zc + 0.1, lt = o.lt,
    pj = (x, y, z) => { const d = Math.max(0.1, z - zc); return [vx + f * x / d, vy - f * (y - eye) / d]; }, Q = (...p) => poly(...p.map(a => pj(a[0], a[1], a[2]))), FULL = rect(0, 0, 640, HD), CH = rgb(mx(K.chr, K.wined, 0.42 * (1 - lt)));
  /* far from the windshield the cabin is dark, and the dark lifts row by row. Chrome is laid after the shade, so no grain lands on it */
  const shade = (on, clip) => { if (lt < 0.98) { spr(s, 'b', on, `rgba(8,3,5,${0.52 * (1 - lt)})`, clip); spr(s, 'd', on, `rgba(8,3,5,${0.22 * (1 - lt)})`, clip); } spr(s, 'd', FULL, RG(vx, vy, 470, lp(0.22, 0.55, lt), 'rgba(8,3,5,0)', 1, `rgba(8,3,5,${lp(0.92, 0.6, lt)})`), clip || on); };
  cut(s, FULL, rgb(K.gd), 0);
  cut(s, Q([-1.2, 2.1, zn], [1.2, 2.1, zn], [1.2, 2.1, ZF], [-1.2, 2.1, ZF]), rgb(mx(K.wined, K.cream, 0.16)), 1);
  spr(s, 't', Q([-0.13, 2.1, zn], [0.13, 2.1, zn], [0.13, 2.1, ZF], [-0.13, 2.1, ZF]), rgb(K.cream, 0.1 + 0.2 * lt));
  cut(s, Q([-1.2, 0, zn], [1.2, 0, zn], [1.2, 0, ZF], [-1.2, 0, ZF]), rgb(K.rub), 1);
  for (let z = Math.ceil(zn / 0.3) * 0.3 + 0.3; z < ZF; z += 0.3) spr(s, 't', Q([-0.33, 0, z], [0.33, 0, z], [0.33, 0, z + 0.06], [-0.33, 0, z + 0.06]), rgb(K.winel, cl(0.6 - (z - zc) * 0.045, 0.12, 0.55)));
  yield* tick(s);
  for (const sd of [-1, 1]) {
    cut(s, Q([sd * 1.2, 0, zn], [sd * 1.2, 2.1, zn], [sd * 1.2, 2.1, ZF], [sd * 1.2, 0, ZF]), rgb(mx(K.wined, K.wine, 0.35)), 1);
    for (let r = 0; r < 12; r++) { const z0 = r * 0.85 - 0.5, z1 = z0 + 0.66; if (z1 < zn + 0.05 || z1 > ZF) continue; const a = Math.max(z0, zn), w = Q([sd * 1.2, 1.02, a], [sd * 1.2, 1.8, a], [sd * 1.2, 1.8, z1], [sd * 1.2, 1.02, z1]); cut(s, w, rgb(mx(K.sky, [34, 70, 80], lp(0.86, 0.3, lt))), cl(2 / (z1 - zc), 0.3, 1.6)); spr(s, 't', w, LG(0, vy - 80, 0, vy + 40, 0, 'rgba(255,255,255,.16)', 1, 'rgba(255,255,255,0)')); }
    yield* tick(s);
  }
  cut(s, Q([-1.2, 0, ZF], [1.2, 0, ZF], [1.2, 2.1, ZF], [-1.2, 2.1, ZF]), '#260B14', 1);
  const a = pj(-1.03, 1.93, ZF), b = pj(1.03, 0.97, ZF), ww = b[0] - a[0], wh = b[1] - a[1], W2 = rect(a[0], a[1], ww, wh, ww * 0.06);
  { const r = ww * (0.8 + 0.4 * lt) + 30, cy = a[1] + wh / 2; spr(s, 'b', circ(vx, cy, r), RG(vx, cy, r, 0, rgb(K.sky, 0.2), 0.45, rgb(K.sky, 0.14), 1, rgb(K.sky, 0))); spr(s, 't', circ(vx, cy, r), RG(vx, cy, r, 0, rgb(K.sky, 0.16), 0.45, rgb(K.sky, 0.12), 1, rgb(K.sky, 0))); } // the light of the glass on the wall around it
  cut(s, W2, rgb(K.sky), cl(ww * 0.012, 0.4, 2.4));
  clipAll(s, W2, () => {
    const hz = a[1] + wh * 0.56; spr(s, 'd', W2, LG(0, a[1], 0, hz, 0, 'rgba(50,120,132,.5)', 1, 'rgba(50,120,132,0)'));
    cut(s, rect(a[0], hz, ww, wh), rgb(mx(K.wined, K.sky, 0.32)), 0); cut(s, poly([vx - ww * 0.02, hz], [vx + ww * 0.02, hz], [vx + ww * 0.42, b[1]], [vx - ww * 0.42, b[1]]), '#241A21', 0);
    const pw = ww * 0.5, ph = pw * 0.64, px = vx - pw / 2, py = hz + wh * 0.14 - ph, R = rect(px, py, pw, ph); cut(s, rect(px - pw * 0.03, py - pw * 0.03, pw * 1.06, ph + pw * 0.06, pw * 0.02), rgb(K.chr), 0); cut(s, R, '#000', 0); clipAll(s, R, () => at(s, px, py, pw / 100, ph / 64, 0, () => shout(s, toner(1, 1))));
  });
  yield* tick(s);
  cut(s, Q([-1.2, 0.72, ZF - 0.05], [1.2, 0.72, ZF - 0.05], [1.2, 0.98, ZF - 0.05], [-1.2, 0.98, ZF - 0.05]), rgb(K.wine), 0.8);
  {
    const c = pj(-0.74, 1.1, ZF - 0.5), r = 0.26 * f / (ZF - 0.5 - zc); cut(s, ring(c[0], c[1], r, r * 0.8, r * 0.2), '#0E090B', cl(r * 0.05, 0.3, 1.5));
    const p0 = pj(-1.02, 1.42, ZF - 1.05), p1 = pj(-0.46, 0.3, ZF - 1.05), sb = rect(p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1], (p1[0] - p0[0]) * 0.2); cut(s, sb, rgb(K.wine), cl((p1[0] - p0[0]) * 0.03, 0.4, 2));
    spr(s, 't', sb, LG(0, p0[1], 0, p0[1] + (p1[1] - p0[1]) * 0.4, 0, rgb(K.winel, 0.8), 1, rgb(K.winel, 0))); spr(s, 'd', sb, LG(0, p0[1] + (p1[1] - p0[1]) * 0.4, 0, p1[1], 0, 'rgba(12,4,7,0)', 1, 'rgba(12,4,7,.7)'));
  }
  { const v = new Path2D(); v.rect(0, 0, 640, HD); v.moveTo(a[0], a[1]); v.lineTo(a[0], b[1]); v.lineTo(b[0], b[1]); v.lineTo(b[0], a[1]); v.closePath(); shade(v); } // the glass itself is never shaded
  yield* tick(s);
  rod(s, [pj(-0.56, 2.1, ZF - 1.1), pj(-0.56, 0, ZF - 1.1)], cl(0.035 * f / (ZF - 1.1 - zc), 0.8, 9), CH, 0.6);
  for (const sd of [-1, 1]) cut(s, Q([sd * 0.45 - 0.022, 1.94, zn], [sd * 0.45 + 0.022, 1.94, zn], [sd * 0.45 + 0.022, 1.94, ZF - 1.1], [sd * 0.45 - 0.022, 1.94, ZF - 1.1]), CH, 0.5);
  yield* tick(s);
  for (let r = 9; r >= 0; r--) {
    const z = r * 0.85, d = z - zc; if (d < 0.3) continue; const g = cl(1.5 / d, 0.35, 2);
    for (const sd of [-1, 1]) {
      const s1 = Q([sd * 0.34, 0.3, z], [sd * 0.34, 0.56, z], [sd * 0.34, 0.56, z + 0.48], [sd * 0.34, 0.3, z + 0.48]), s2 = Q([sd * 0.34, 0.14, z], [sd * 0.34, 1.2, z], [sd * 0.34, 1.2, z + 0.1], [sd * 0.34, 0.14, z + 0.1]), un = new Path2D();
      cut(s, s1, rgb(K.wined), g * 0.6); cut(s, s2, rgb(mx(K.wined, K.wine, 0.4)), g * 0.6);
      const A = pj(sd * 0.34, 1.2, z), E = pj(sd * 1.17, 0.14, z), x = Math.min(A[0], E[0]), w = Math.abs(E[0] - A[0]), h = E[1] - A[1], bk = rect(x, A[1], w, h, [w * 0.14, w * 0.14, w * 0.03, w * 0.03]);
      cut(s, bk, rgb(K.wine), g); spr(s, 't', bk, LG(0, A[1], 0, A[1] + h * 0.45, 0, rgb(K.winel, 0.5 + 0.35 * lt), 1, rgb(K.winel, 0))); spr(s, 'd', bk, LG(0, A[1] + h * 0.3, 0, A[1] + h, 0, 'rgba(12,4,7,0)', 1, 'rgba(12,4,7,.74)'));
      if (d > 2.5) spr(s, 'd', bk, `rgba(12,4,7,${cl((d - 2.5) * 0.075, 0, 0.55)})`);
      un.addPath(s1); un.addPath(s2); un.addPath(bk); shade(FULL, un);
      cut(s, rect(x + w / 2 - g * 0.5, A[1] + h * 0.04, g, h * 0.92), null, 0);
      rod(s, [[A[0], A[1] + h * 0.1], [A[0], A[1] - h * 0.06], [A[0] + sd * w * 0.2, A[1] - h * 0.06], [A[0] + sd * w * 0.2, A[1] + h * 0.02]], cl(0.03 * f / d, 0.8, 7), CH, g * 0.4);
    }
    yield* tick(s);
  }
  if (o.fg) { hand(s, 296, HD - 34, 1.5, 0.1, 2); for (let i = 0; i < 9; i++) { const u = i / 8; at(s, lp(332, vx + 124, u), lp(HD - 48, vy + 4, u) + Math.sin(u * Math.PI) * 48, 1, 1, i % 2 ? 1.25 : 0.35, () => cut(s, ring(0, 0, 13 - u * 5, 7.5 - u * 2.5, 3.4 - u), rgb(K.chr), 0.8)); } yield* tick(s); }
}
/* ---- the driver's seat: the windshield, the road, the picture, three levers, and your two hands on the wheel ---- */
const WS = 'M40 30Q320 8 600 30Q621 33 620 58V264H20V58Q19 33 40 30Z';
function* dash(s, ox) {
  const HZ = 168, lv = [0.3, 0.22, 0.67], PX = 306, PY = 284, FULL = rect(-ox, 0, 640 + 2 * ox, 400);
  for (const g of s.L) { g.save(); g.translate(ox, 0); }
  cut(s, FULL, rgb(K.wined), 0); spr(s, 'd', FULL, LG(0, 0, 0, 400, 0, 'rgba(8,3,5,.8)', 0.2, 'rgba(8,3,5,.15)', 1, 'rgba(8,3,5,.5)'));
  yield* tick(s);
  cut(s, WS, rgb(K.sky), 2.4);
  clipAll(s, WS, () => {
    spr(s, 'd', WS, LG(0, 20, 0, HZ, 0, 'rgba(50,120,132,.55)', 1, 'rgba(50,120,132,0)'));
    cut(s, `M0 ${HZ}C70 ${HZ - 30} 130 ${HZ - 34} 200 ${HZ - 8}C260 ${HZ - 36} 330 ${HZ - 24} 390 ${HZ - 6}C460 ${HZ - 34} 550 ${HZ - 40} 640 ${HZ - 6}V${HZ + 6}H0Z`, rgb(mx(K.wine, K.sky, 0.5)), 0.8);
    const F = `M0 ${HZ}H640V280H0Z`; cut(s, F, rgb(mx(K.wined, K.sky, 0.32)), 0.8); spr(s, 'd', F, LG(0, HZ, 0, 280, 0, 'rgba(20,8,12,0)', 1, 'rgba(20,8,12,.6)'));
    cut(s, `M313 ${HZ}H327L590 280H50Z`, '#241A21', 1);
    for (let i = 0; i < 5; i++) { const a = 0.1 + i * i * 0.055 + i * 0.06, e = a + 0.05 + i * 0.025, w = t => 1.2 + t * 9; cut(s, poly([320 - w(a), HZ + a * 112], [320 + w(a), HZ + a * 112], [320 + w(e), HZ + e * 112], [320 - w(e), HZ + e * 112]), rgb(K.cream), 0); }
    board(s, { b: 0.36, sz: 0.62, d: 0.6 }, HZ);
  });
  yield* tick(s);
  const DB = `M${-ox} 264Q320 246 ${640 + ox} 264V400H${-ox}Z`; cut(s, DB, rgb(K.wined), 2);
  spr(s, 't', DB, LG(0, 250, 0, 300, 0, rgb(K.winel, 0), 0.3, rgb(K.winel, 0.7), 1, rgb(K.winel, 0))); spr(s, 'd', DB, LG(0, 310, 0, 400, 0, 'rgba(8,3,5,0)', 1, 'rgba(8,3,5,.8)'));
  cut(s, rect(132, 300, 36, 110, 8), '#120C0F', 1.5); const WH = ring(150, 424, 172, 152, 24); cut(s, WH, '#0E090B', 2); spr(s, 't', WH, LG(0, 270, 210, 330, 0, 'rgba(255,255,255,.26)', 1, 'rgba(255,255,255,0)'));
  yield* tick(s);
  /* chrome is shaded smooth on the stencil sheet, with only a breath of spray: grain on chrome reads as dirt */
  const PN = rect(PX, PY, 318, 106, 12); cut(s, PN, rgb(K.chr), 2);
  spr(s, 'b', PN, LG(PX, PY, PX + 318, PY + 106, 0, 'rgba(255,255,255,.4)', 0.3, 'rgba(255,255,255,0)', 0.55, 'rgba(40,44,52,.38)', 1, 'rgba(40,44,52,.08)')); spr(s, 'd', PN, LG(PX, PY, PX + 318, PY + 106, 0.3, 'rgba(40,44,52,0)', 0.6, 'rgba(40,44,52,.16)', 1, 'rgba(40,44,52,0)'));
  for (const [a, b] of [[9, 9], [309, 9], [9, 97], [309, 97]]) cut(s, circ(PX + a, PY + b, 2.6), '#3a3d42', 0);
  for (let i = 0; i < 3; i++) { const x = PX + 50 + i * 88, y = PY + 70 - cl(lv[i]) * 46; cut(s, rect(x - 7, PY + 14, 14, 68, 7), '#0B0709', 1); cut(s, circ(x, y, 13), '#17110F', 1.4); spr(s, 't', circ(x - 4, y - 5, 7), RG(x - 4, y - 5, 7, 0, 'rgba(255,255,255,.9)', 1, 'rgba(255,255,255,0)')); }
  for (let i = 0; i < 8; i++) cut(s, circ(PX + 292, PY + 84 - i * 10.3, 3.8), i < 2 ? rgb(K.cream) : '#4A4046', 0.6);
  hand(s, 84, 296, 1.15, -0.3, 0); hand(s, 232, 301, 1.15, 0.36, 0);
  yield* tick(s);
  spr(s, 'd', FULL, RG(320, 180, 520 + ox, 0.6, 'rgba(8,3,5,0)', 1, 'rgba(8,3,5,.7)'));
  for (const g of s.L) g.restore();
}
/* ---- a seat from above: matte, with your cream hat, or with the dent you left ---- */
function seatTop(s, st) {
  cut(s, 'M0 0H100V100H0Z', rgb(K.gd), 0); const back = rect(13, 66, 74, 24, 10), cu = rect(10, 10, 80, 62, [18, 18, 10, 10]), c0 = st ? K.wine : mx(K.wine, K.gd, 0.5);
  cut(s, cu, rgb(c0), 1.6); cut(s, back, rgb(st ? mx(K.wine, K.winel, 0.2) : mx(K.wine, K.gd, 0.4)), 1.6);
  if (st) { spr(s, 't', back, LG(0, 66, 0, 90, 0, rgb(K.winel, 0.9), 1, rgb(K.winel, 0))); spr(s, 'd', cu, LG(0, 10, 0, 40, 0, 'rgba(12,4,7,.6)', 1, 'rgba(12,4,7,0)')); }
  rod(s, [[90, 62], [96, 62], [96, 88], [90, 88]], 3.5, rgb(K.chr), 0.8);
  if (st === 2) spr(s, 't', circ(50, 42, 30, 22), RG(50, 42, 30, 0, rgb(K.cream, 1), 0.5, rgb(K.cream, 0.6), 1, rgb(K.cream, 0)), cu);
  if (st === 1) { cut(s, circ(50, 50, 36, 19), '#20141A', 1.6); cut(s, 'M33 30C33 26 67 26 67 30C64 20 36 20 33 30Z', rgb(K.cream), 1); cut(s, circ(50, 42, 16), rgb(K.cream), 1.4); spr(s, 'd', circ(50, 42, 16), RG(44, 36, 20, 0.4, 'rgba(120,90,70,0)', 1, 'rgba(120,90,70,.5)')); cut(s, circ(50, 42, 2.6), rgb(mx(K.cream, K.gd, 0.3)), 0); }
}
/* a seat is small, but even a small one is printed in the background, and whoever asked for it is called when it is dry */
const seats = {}, asked = {}; let nSeats = 0;
function* seatG(key, px, st) {
  const s = Sheet(px, px, px / 100), v = mk(px, px); yield; seatTop(s, st); yield* tick(s); yield* print(s, v);
  if (++nSeats > 30) { for (const k in seats) delete seats[k]; nSeats = 1; }
  seats[key] = v; const w = asked[key]; delete asked[key]; w.forEach(f => f(v));
}
function seat(px, st, cb) {
  const key = px + '|' + st, v = seats[key]; if (v) { cb(v); return; }
  if (asked[key]) { asked[key].push(cb); return; }
  asked[key] = [cb]; jobs.unshift({ it: seatG(key, px, st), dead: () => false }); kick();
}
const DPR = () => Math.min(2, window.devicePixelRatio || 1);
function put(host, st, w) { // w: the size the stylesheet gives it. Not measured, so the page is not made to lay itself out early
  const d = DPR(), px = Math.round(w * d), key = px + '|' + st; host._seat = key;
  seat(px, st, v => {
    if (host._seat !== key) return; let cv = host.querySelector('canvas');
    if (!cv) { cv = document.createElement('canvas'); host.appendChild(cv); }
    if (cv.width !== px) cv.width = cv.height = px;
    cv.getContext('2d').drawImage(v, 0, 0);
  });
}
/* ---- long painting goes in short turns, so the page never waits for it ---- */
const jobs = []; let busy = 0;
function kick() { if (!busy) { busy = 1; setTimeout(pump, 0); } }
function pump() {
  const t = performance.now();
  while (jobs.length) { const j = jobs[0]; let r; try { r = j.dead() ? { done: 1 } : j.it.next(); } catch (e) { console.warn('[using-your-brain]', e); r = { done: 1 }; } if (r.done) jobs.shift(); if (performance.now() - t > 5) break; }
  if (jobs.length) setTimeout(pump, 0); else { busy = 0; booth = null; }
}
let booth = null; // the three sheets are kept while there is work, and let go after it
const stills = new Map();
function still(geo, n) {
  const key = [geo.px, geo.py, geo.total, n].join(); let v = stills.get(key); if (v) return v;
  v = document.createElement('canvas'); v.key = key; stills.set(key, v);
  jobs.push({ it: paint(v, geo, n), dead: () => stills.get(key) !== v }); kick();
  return v;
}
const place = (n, total) => total > 1 ? Math.min(n, total - 1) / (total - 1) * 10 : 0;
const eyeY = hd => 152 - (400 - hd) * 0.28; // where the aisle vanishes, on a picture 640 wide and hd high
function* paint(v, geo, n) {
  const last = n >= geo.total, k = last ? geo.py / 400 : geo.px / 640;
  if (booth && booth.b.canvas.width === geo.px && booth.b.canvas.height === geo.py) { for (const g of booth.L) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, geo.px, geo.py); g.setTransform(k, 0, 0, k, 0, 0); } booth.k = k; booth.w = geo.px / k; booth.h = geo.py / k; booth.gs = Math.max(1, 0.75 / k); }
  else booth = Sheet(geo.px, geo.py, k);
  const s = booth; yield;
  if (last) yield* dash(s, Math.max(0, (s.w - 640) / 2));
  else { const p = place(n, geo.total); yield* aisle(s, { pos: p, lt: p / 10, vy: eyeY(s.h), fg: n === 0 }); }
  yield* tick(s);
  const tmp = mk(geo.px, geo.py); yield* print(s, tmp);
  v.width = geo.px; v.height = geo.py; v.getContext('2d').drawImage(tmp, 0, 0); v.ok = 1;
  yield; settle();
}
/* ---- the plan of the bus: one seat a lesson, the back bench first, the wheel and the glass at the far end ---- */
function plan(cv, s) {
  const W = cv._w, H = cv._h; if (!W || !H || !s.total) return;
  const d = DPR(), n = s.total, c = Math.floor(Math.min(H - 8, (W - 34) / (n + 0.7))), px = Math.round(c * d), gap = Math.min(4, Math.max(1, (W - 34 - c * (n + 0.7)) / n)), all = c * n + gap * (n - 1) + c * 0.7 + 10;
  const sp = [], need = [...new Set(s.done.map((on, i) => on ? 2 : i === s.now ? 1 : 0))]; let now = true; cv._s = s;
  need.forEach(st => seat(px, st, v => { if (now) sp[st] = v; else if (cv._s === s) plan(cv, s); })); now = false;
  if (need.some(st => !sp[st])) return; // drawn when the seats are dry
  cv.width = Math.round(W * d); cv.height = Math.round(H * d);
  const g = cv.getContext('2d'), y = (H - c) / 2; let x = (W + all) / 2; g.setTransform(d, 0, 0, d, 0, 0);
  for (let i = 0; i < n; i++) { x -= c; g.save(); g.translate(x + c / 2, y + c / 2); g.rotate(-Math.PI / 2); g.drawImage(sp[s.done[i] ? 2 : i === s.now ? 1 : 0], -c / 2, -c / 2, c, c); g.restore(); x -= gap; }
  g.strokeStyle = '#0E090B'; g.lineWidth = Math.max(2.5, c * 0.1); g.beginPath(); g.ellipse(x - c * 0.22, H / 2, c * 0.13, c * 0.3, 0, 0, TAU); g.stroke();
  g.strokeStyle = rgb(K.chr); g.lineWidth = 1; g.beginPath(); g.ellipse(x - c * 0.22, H / 2, c * 0.13 + g.lineWidth * 1.6, c * 0.3 + 2, 0, 0, TAU); g.stroke();
  g.fillStyle = '#9FEADD'; g.beginPath(); g.roundRect(x - c * 0.7 - 6, y + 1, 5, c - 2, 2.5); g.fill();
}
/* ---- the hero ---- */
let raf = 0, shown = null, want = null, seen = null;
/* the sizes come from the browser after it has laid the page out; asking for them earlier would make it lay out in the middle of loading */
const sized = window.ResizeObserver ? new ResizeObserver(es => { let ch = 0; es.forEach(e => { const c = e.target, w = Math.round(e.contentRect.width), h = Math.round(e.contentRect.height); if (c._w !== w || c._h !== h) { c._w = w; c._h = h; ch = 1; } }); if (ch && seen) art(seen[0], Object.assign({}, seen[1], { moved: -1 })); }) : null;
function blit(cv, v) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(v, 0, 0, cv.width, cv.height); }
function settle() {
  const w = want; if (!w || !w.v.ok || raf) return;
  const from = w.move; w.move = null;
  if (from && from.v.ok && !calm.matches) walk(w.cv, from.v, w.v, w.geo, w.n); else blit(w.cv, w.v);
  shown = { v: w.v, n: w.n };
  if (w.n < w.geo.total) still(w.geo, w.n + 1); // the next row is painted ahead, so the step starts at once
}
/* one step: the old view comes closer and the new one settles in its place. Forward only, a step and a stop */
function walk(cv, A, B, geo, n) {
  const last = n >= geo.total, T = last ? 1150 : 950, t0 = performance.now(), W = cv.width, H = cv.height, c = cv.getContext('2d');
  const dist = m => 9.7 - (place(m, geo.total) * 0.85 - 0.95), dA = dist(n - 1), dB = dist(n), hd = 640 * H / W, cx = W / 2, cy = H * eyeY(hd) / hd;
  const lay = (v, sc, al, dy) => { c.globalAlpha = al; c.drawImage(v, cx - cx * sc, cy - cy * sc + dy, W * sc, H * sc); };
  (function go(now) {
    const t = cl((now - t0) / T), e = ease(t), f = ease(cl((t - 0.15) / 0.7)); c.setTransform(1, 0, 0, 1, 0, 0);
    if (last) { lay(A, 1 + 0.5 * e, 1, 0); lay(B, 1.1 - 0.1 * e, f, 0); }
    else { const dc = lp(dA, dB, e), bob = -Math.sin(t * Math.PI) * H * 0.012; lay(A, dA / dc, 1, bob); lay(B, dB / dc, f, bob); }
    c.globalAlpha = 1;
    if (t < 1) raf = requestAnimationFrame(go); else { raf = 0; blit(cv, B); }
  })(t0);
}
function art(host, s) {
  if (raf) { cancelAnimationFrame(raf); raf = 0; }
  let cv = host.querySelector('.uyb-view'), pl = host.querySelector('.uyb-plan');
  if (!cv) { cv = document.createElement('canvas'); cv.className = 'uyb-view'; pl = document.createElement('canvas'); pl.className = 'uyb-plan'; host.appendChild(cv); host.appendChild(pl); if (sized) { sized.observe(cv); sized.observe(pl); } }
  seen = [host, s];
  if (!sized) { cv._w = cv.clientWidth; cv._h = cv.clientHeight; pl._w = pl.clientWidth; pl._h = pl.clientHeight; }
  plan(pl, s);
  const W = cv._w, H = cv._h; if (!W || !H) return;
  const d = DPR(), k = Math.min(d, Math.sqrt(4.8e5 / (W * H))), geo = { px: Math.round(W * k), py: Math.round(H * k), total: s.total }, n = s.done.filter(Boolean).length;
  const bw = Math.round(W * d), bh = Math.round(H * d);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; if (shown && shown.v.ok) blit(cv, shown.v); }
  const keep = [n - 1, n, n + 1].map(m => [geo.px, geo.py, geo.total, m].join());
  stills.forEach((c, key) => { if (keep.indexOf(key) === -1) stills.delete(key); });
  const v = still(geo, n), step = s.moved >= 0 && s.done[s.moved] && !calm.matches && shown && shown.n === n - 1 && shown.v.width === geo.px && shown.v.height === geo.py;
  want = { cv, v, n, geo, move: step ? shown : null };
  if (!v.ok && shown && shown.v.ok && shown.v !== v) blit(cv, shown.v); // the last view stays until the new one is dry
  settle();
}
const ST = { no: 0, now: 1, done: 2 };
window.bwcBook = { art, mark: (host, st) => put(host, ST[st] || 0, 42), write: (host, on) => put(host, on ? 2 : 0, 46) };
})();
