/* indistractable: one straight line, right to left. A lesson that is done is a stretch of solid line;
   one that is not still has a scrap of paper lying on it. Finishing it tears the scrap to the margins. */
(function () {
  'use strict';
  const K = '#1B1A17', W0 = '#F7F1E3', G = '#CFC6B2', Y = '#F2C230';
class Desk{
 constructor(c,seed=1){this.c=c;this.x=c.getContext('2d');this.s=seed;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);this.w=r.width||c.offsetWidth;this.h=r.height;c.width=this.w*d;c.height=this.h*d;this.x.setTransform(d,0,0,d,0,0);this.x.direction='rtl';this.L=innerWidth>860?13:9}
 r(){this.s=(this.s*16807+11)%2147483647;return this.s/2147483647}
 shade(on=1){const x=this.x;x.shadowColor=on?'rgba(60,36,0,.42)':'transparent';x.shadowBlur=on?5:0;x.shadowOffsetX=on?-2:0;x.shadowOffsetY=on?4:0}
 trace(p){this.x.beginPath();p.forEach((a,i)=>i?this.x.lineTo(...a):this.x.moveTo(...a));this.x.closePath()}
 fibre(b,n,dark){const x=this.x;x.lineWidth=.7;for(let i=0;i<n;i++){const a=b[0]+this.r()*b[2],e=b[1]+this.r()*b[3],t=this.r()*6.3,l=3+this.r()*7;x.strokeStyle=i%2?(dark?'rgba(255,255,255,.10)':'rgba(90,70,30,.16)'):(dark?'rgba(255,255,255,.05)':'rgba(255,255,255,.5)');x.beginPath();x.moveTo(a,e);x.quadraticCurveTo(a+Math.cos(t)*l*.6,e+Math.sin(t)*l,a+Math.cos(t+.7)*l,e+Math.sin(t+.7)*l);x.stroke()}}
 face(p,fill,inside){const x=this.x,xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),b=[Math.min(...xs),Math.min(...ys)];b.push(Math.max(...xs)-b[0],Math.max(...ys)-b[1]);x.save();this.trace(p);x.clip();x.fillStyle=fill;x.fillRect(...b.map((v,i)=>i<2?v-2:v+4));this.fibre(b,Math.min(70,b[2]*b[3]/260),fill==K);inside&&inside(b);x.restore()}
 cut(p,fill=W0,inside){this.shade();this.x.fillStyle=fill;this.trace(p);this.x.fill();this.shade(0);this.face(p,fill,inside)}
 box(l,t,w,h,fill,inside){this.cut([[l,t],[l+w,t],[l+w,t+h],[l,t+h]],fill,inside)}
 rag(p,amp=3.2){const o=[];let k=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(L/4.5)),nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L;for(let j=0;j<n;j++){k=k*.72+(this.r()-.5)*amp*1.5;const m=k+(this.r()-.5)*amp*.9;o.push([a[0]+(b[0]-a[0])*j/n+nx*m,a[1]+(b[1]-a[1])*j/n+ny*m])}});return o}
 rip(p,fill=G,inside,amp=3.2){const o=this.rag(p,amp),cx=o.reduce((s,a)=>s+a[0],0)/o.length,cy=o.reduce((s,a)=>s+a[1],0)/o.length;this.shade();this.x.fillStyle='#FFFCF4';this.trace(o);this.x.fill();this.shade(0);let k=3;const i2=o.map(a=>{k=Math.max(1,Math.min(7,k+(this.r()-.5)*3.4));const L=Math.hypot(cx-a[0],cy-a[1])||1;return[a[0]+(cx-a[0])/L*k,a[1]+(cy-a[1])/L*k]});this.face(i2,fill,inside)}
 quad(cx,cy,w,h,deg){const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[cx+u*c-v*s,cy+u*s+v*c])}
 news(cx,cy,deg,w,sc=1){return()=>{const x=this.x;x.save();x.translate(cx,cy);x.rotate(deg*Math.PI/180);x.fillStyle='rgba(27,26,23,.62)';const n=w*.95;for(let i=-9;i<9;i++)for(let k=-2;k<2;k++)x.fillRect(k*n*.29+3,i*8*sc,n*.25*(this.r()>.8?.5:.96),2.4*sc);x.restore()}}
 /* distraction: always tilted, always torn */
 noise(cx,cy,w,h,deg,label,kind='paper'){const p=this.quad(cx,cy,w,h,deg);this.rip(p,kind=='black'?K:kind=='white'?W0:G,kind=='news'?this.news(cx,cy,deg,w):null);}
 line(y,from,to,L=this.L){/* right to left */const x=this.x;this.box(Math.min(from,to),y,Math.abs(from-to),L,K)}
 plan(y,from,to){const x=this.x;x.strokeStyle='#5E4B12';x.lineWidth=2;x.setLineDash([11,9]);x.beginPath();x.moveTo(from,y+this.L/2);x.lineTo(to,y+this.L/2);x.stroke();x.setLineDash([])}
 scissor(cx,cy,s,open){const x=this.x;for(const d of[1,-1]){x.save();x.translate(cx,cy);x.rotate(d*open*Math.PI/180);const p=[[0,-3*d],[-62,-1*d],[-66,2*d],[0,7*d],[34,10*d],[34,4*d]].map(a=>[a[0]*s,a[1]*s]);this.cut(p,K);this.shade();x.strokeStyle=K;x.lineWidth=7*s;x.beginPath();x.ellipse(50*s,13*d*s,17*s,11*s,0,0,7);x.stroke();this.shade(0);x.restore()}this.x.fillStyle=Y;x.beginPath();x.arc(cx,cy,2.6*s,0,7);x.fill()}
}
function half(d,X,y,H,m,s){const w=H[4]*m,h=H[5]*m,a=(H[6]+s*12)*Math.PI/180,P=[[s*.5,-.5],[s*.5,.5],[.05,.5],[-.05,.25],[.04,0],[-.06,-.25],[.03,-.5]].map(([u,v])=>[X+u*w*Math.cos(a)-v*h*Math.sin(a),y+u*w*Math.sin(a)+v*h*Math.cos(a)]);const deg=a*180/Math.PI;d.rip(P,H[3]=='white'?W0:H[3]=='black'?K:G,()=>{if(H[3]=='news')d.news(X,y,deg,w)()})}
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SCRAP = [['news', 150, 78, -11], ['white', 168, 68, 8], ['news', 158, 80, -8], ['black', 150, 72, 12], ['news', 146, 76, 9], ['white', 156, 70, -10], ['black', 140, 74, -8]];
  const sheet = (host, seed) => {
    let c = host.querySelector('canvas');
    if (!c) { c = document.createElement('canvas'); host.appendChild(c); }
    return new Desk(c, seed);
  };
  let run = 0;

  function art(host, s) {
    cancelAnimationFrame(run);
    if (!host.clientWidth || !host.clientHeight) return;
    const go = s.moved >= 0 && s.done[s.moved] && !calm() ? s.moved : -1;
    /* z: how far the torn halves went, l: how far the line grew over the gap */
    function frame(z, l) {
      const d = sheet(host, 7), w = d.w, n = s.total, seg = w / n, big = w > 860, m = Math.min(1, seg * .74 / 150);
      d.x.clearRect(0, 0, w, d.h);
      d.L = big ? 18 : 11;
      const y = big ? 44 : 24, right = i => w - i * seg, mid = i => right(i) - seg * .58;
      d.plan(y, 0, w);
      const piece = i => { const p = SCRAP[i % SCRAP.length]; return { p, cy: y + d.L * .5 + p[2] * m * (i % 2 ? .62 : .56) }; };
      s.done.forEach((on, i) => { // torn ones first: they lie under everything, out in the margins
        if (!on) return;
        const { p, cy } = piece(i), k = i === go ? z : 1;
        for (const side of [1, -1]) {
          const M = Math.max(m, .5), to = side > 0 ? w - (20 + i * 20) * M : (20 + i * 20) * M, cx = mid(i) + side * p[1] * m * .06;
          d.s = 300 + i * 41 + side;
          half(d, cx + (to - cx) * k, cy + (i % 3) * 9 * M * k, [0, 0, '', p[0], p[1], p[2], p[3]], M, side);
        }
      });
      s.done.forEach((on, i) => {
        if (on) return;
        const { p, cy } = piece(i);
        d.s = 300 + i * 41;
        d.noise(mid(i), cy, p[1] * m, p[2] * m, p[3], '', p[0]);
      });
      d.s = 11;
      let a = null; // solid stretches, joined so the line has no seams
      const stretch = (from, to) => d.line(y, from + (from >= w ? 4 : 0), to <= 0 ? -4 : to);
      s.done.forEach((on, i) => {
        if (i === go && l < 1) { stretch(a === null ? right(i) : a, right(i) - seg * l); a = null; return; }
        if (on && a === null) a = right(i);
        if (a !== null && (!on || i === n - 1)) { stretch(a, on ? 0 : right(i)); a = null; }
      });
      const now = s.now;
      if (now >= 0 && l >= 1) {
        const tip = mid(now) + SCRAP[now % SCRAP.length][1] * m * .42;
        stretch(right(now), tip);
        d.scissor(tip + 4, y + d.L / 2, big ? Math.min(.9, seg / 210) : .38, 16);
      }
    }
    if (go < 0) { frame(1, 1); return; }
    const T = performance.now();
    (function f(t) {
      const e = Math.max(0, t - T), k = Math.min(1, e / 320), l = Math.min(1, Math.max(0, e - 120) / 520);
      frame(1 - Math.pow(1 - k, 3), l);
      if (l < 1) run = requestAnimationFrame(f);
    })(T);
  }

  /* the same line under a lesson's name */
  function mark(host, st, i) {
    if (!host.clientWidth) return;
    const d = sheet(host, i * 13 + 5), w = d.w, y = 12;
    d.L = 7;
    if (st === 'done') { d.line(y, w, 0); return; }
    d.plan(y, 0, st === 'now' ? w * .5 : w);
    if (st === 'now') {
      d.line(y, w, w * .52);
      d.noise(w * .44, y + 5, 46, 19, -10, '', 'news');
      d.scissor(w * .54 + 6, y + 3.5, .36, 17);
    }
  }
  function write(host, on) {
    if (!host.clientWidth) return;
    const k = [...document.querySelectorAll('.pc-wmark')].indexOf(host), d = sheet(host, k * 17 + 3), w = d.w, y = 6, p = SCRAP[k % 7];
    d.L = 7;
    d.x.clearRect(0, 0, w, d.h);
    if (on) {
      for (const side of [1, -1]) half(d, 34 - side * -16, y + 25, [0, 0, '', p[0], 60, 30, p[3]], 1, side);
      d.s = 9; d.line(y, w, 0);
    } else { d.plan(y, 0, w); d.noise(44, y + 12, 62, 28, p[3], '', p[0]); }
  }
  window.bwcBook = { art, mark, write };
})();
