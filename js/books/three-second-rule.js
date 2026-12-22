/* three-second-rule: every lesson is a rocket on its pad. Scattered inks = still hesitating, inks together = next,
   an empty pad with smoke = done. Finishing a lesson counts 3, 2, 1 and the rocket leaves through the top. */
(function () {
  'use strict';
const R='#D8321F',C='#FFF6E6',D='#3B0F14',Y='#F6B432',DP=Math.min(2,devicePixelRatio||1),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* the mesh: holes where ink did not pass */
let sd=9;const rn=()=>(sd=sd*48271%2147483647)/2147483647;
const mesh=(()=>{const n=384,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n),G=16,q=n/G,g=[...Array(G*G)].map(rn);
 for(let y=0;y<n;y++)for(let i=0;i<n;i++){const a=i/q|0,b=y/q|0,u=i/q-a,v=y/q-b,A=(a+1)%G,B=(b+1)%G,l=(g[b*G+a]*(1-u)+g[b*G+A]*u)*(1-v)+(g[B*G+a]*(1-u)+g[B*G+A]*u)*v;if(rn()<.022+.42*Math.max(0,l-.6)){const s=rn()<.3?2:1;for(let p=0;p<s;p++)for(let r=0;r<s;r++)im.data[(((y+p)%n)*n+(i+r)%n)*4+3]=225}}
 x.putImageData(im,0,0);return c})();
const plate=document.createElement('canvas');
class Print{constructor(c,w,h,ground){this.c=c;this.w=w;this.h=h;this.g=ground;c.width=Math.ceil(w*DP);c.height=Math.ceil(h*DP);this.x=c.getContext('2d');if(ground){this.x.fillStyle=ground;this.x.fillRect(0,0,c.width,c.height)}this.fit(300,280)}
 fit(uw,uh,px=0){this.s=Math.min(this.w/uw,this.h/uh);this.ox=(this.w-uw*this.s)/2+px;this.oy=this.h-uh*this.s;return this}
 ink(col,art,dx=0,dy=0,over){const W=this.c.width,H=this.c.height;if(plate.width<W||plate.height<H){plate.width=Math.max(W,plate.width);plate.height=Math.max(H,plate.height)}const p=plate.getContext('2d');p.setTransform(1,0,0,1,0,0);p.globalCompositeOperation='source-over';p.clearRect(0,0,W,H);
  const k=DP*this.s;p.setTransform(k,0,0,k,(this.ox+dx*this.s)*DP,(this.oy+dy*this.s)*DP);p.fillStyle=p.strokeStyle=col;p.lineCap='butt';p.lineJoin='round';p.direction='rtl';typeof art=='string'?p.fill(new Path2D(art),'evenodd'):art(p);
  p.setTransform(1,0,0,1,0,0);if(this.w>70){p.globalCompositeOperation='destination-out';p.fillStyle=p.createPattern(mesh,'repeat');p.fillRect(0,0,W,H)}
  this.x.globalCompositeOperation=over||col==C||this.g==R&&col==Y?'source-over':'multiply';this.x.drawImage(plate,0,0,W,H,0,0,W,H);return this}}
const word=(t,x,y,s,al='center',rot=0)=>p=>{p.save();p.translate(x,y);p.rotate(rot);p.font=`700 ${s}px Karantina`;p.textAlign=al;p.textBaseline='alphabetic';p.fillText(t,0,0);p.restore()};
const dots=(clip,x0,y0,x1,y1,st,f)=>p=>{p.save();p.clip(new Path2D(clip));p.beginPath();for(let y=y0,j=0;y<y1;y+=st/2,j++)for(let x=x0+(j%2)*st/2;x<x1;x+=st){const r=f(x,y)*st*.6;if(r>.25){p.moveTo(x+r,y);p.arc(x,y,r,0,7)}}p.fill();p.restore()};
const disc=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;

/* rocket and pad */
const BODY='M150 20C188 62 194 130 178 206H122C106 130 112 62 150 20Z',FINS='M118 132C90 148 76 184 82 236C94 214 106 206 124 204ZM182 132C210 148 224 184 218 236C206 214 194 206 176 204ZM150 20C167 39 178 62 183 86H117C122 62 133 39 150 20Z',WIN=disc(150,118,17)+'M121 164H179L178 176H122ZM132 206H168L174 224H126Z',PAD='M62 238H238L256 268H44Z',SLOT='M88 246H112L108 260H80ZM138 246H162V260H138ZM188 246H212L220 260H192Z';
const shade=dots(BODY,150,30,200,210,7,(x,y)=>(x-150)/34);
function rocket(p,o=[0,0,0],sh=1){const red=p.g==R;/* o: how far each ink is from its place */
 p.ink(red?C:R,BODY,o[1],o[1]*.5);p.ink(Y,FINS,-o[0],o[0]*.7,red?0:'source-over');p.ink(D,WIN,o[2],-o[2]*.6);if(sh)p.ink(D,shade,o[2],-o[2]*.6);return p}
const pad=p=>p.ink(p.g==R?D:D,PAD).ink(p.g==R?C:Y,SLOT,0,0,'source-over');
const CL=[[24,250,14],[44,238,22],[72,226,25],[98,240,18],[276,250,14],[256,238,22],[228,226,25],[202,240,18]],CLOUD=CL.map(c=>disc(...c)).join('')+'M12 246V264H112V246ZM188 246V264H288V246Z';
const smoke=p=>p.ink(p.g==C?Y:C,q=>q.fill(new Path2D(CLOUD),'nonzero')).ink(p.g==C?R:p.g==Y?R:Y,q=>{q.save();q.clip(new Path2D(CLOUD),'nonzero');q.beginPath();for(let y=214,k=0;y<266;y+=4,k++)for(let x=8+(k%2)*4;x<292;x+=8){const e=(y-226)/40*3.6;if(e>.4){q.moveTo(x+e,y);q.arc(x,y,e,0,7)}}q.fill();q.restore()},0,0,'source-over');
const digit=(p,n,cx,col,k=1.55,dx=0)=>{const s=p.h*k/.62;p.s=1;p.ox=p.oy=0;p.ink(col,word(n,cx,p.h*.5+s*.31,s),dx);return p};
const piece=(w,h,g,fn)=>{const c=document.createElement('canvas'),p=new Print(c,w,h,0);p.g=g;fn(p,w,h);return c};
const kit=(H,g)=>{const W=H*300/280;return{W,H,b:piece(W,H,g,p=>p.ink(g==R?C:R,BODY)),y:piece(W,H,g,p=>p.ink(Y,FINS,0,0,'source-over')),d:piece(W,H,g,p=>p.ink(D,WIN).ink(D,shade)),p:piece(W,H,g,pad),s:piece(W,H,g,smoke),f:piece(W,H,g,p=>p.ink(Y,'M126 226H174L166 280L156 262L150 290L142 262L134 280Z',0,0,'source-over'))}};
  const NO = [30, 0, 24], NOW = [0, 0, 7], BIG = 1.95;
  const mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  let raf = 0, box = null, key = '';

  /* where every pad stands: the next one is the big one. x = centre, k = size against the big kit */
  function row(n, now, b) {
    const unit = b.rowW / (n - 1 + (now < 0 ? 1 : BIG)), out = [];
    let x = b.right;
    for (let i = 0; i < n; i++) {
      const u = unit * (i === now ? BIG : 1);
      out.push({ x: x - u / 2, k: Math.min(u * 1.33 / b.kit.W, i === now ? 1 : .62) });
      x -= u;
    }
    return out;
  }
  function build(w, h, n) {
    const big = w > 860, id = [w, h, n, document.fonts.check('700 40px Karantina', '3')].join();
    if (id === key) return box;
    key = id;
    const b = { w, h, big, right: big ? w * .665 : w - 4, base: h - (big ? 26 : 12) };
    b.rowW = b.right - w * (big ? .17 : .195);
    const dw = Math.round(w * (big ? .3 : .34)), dh = big ? h : 176;
    b.kit = kit(Math.min(big ? h * .66 : 150, b.rowW * BIG * 1.33 / (n - 1 + BIG) * 280 / 300), R);
    b.dig = [0, 1, 2, 3].map(d => d && piece(dw, dh, R, p => digit(p, String(d), dw * (d === 1 ? .32 : .28), Y, big ? 1.12 : .98)));
    b.dy = h - dh;
    return (box = b);
  }
  function art(host, s) {
    cancelAnimationFrame(raf);
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    let c = host.querySelector('canvas');
    if (!c) { c = document.createElement('canvas'); host.appendChild(c); }
    const b = build(w, h, s.total), k = b.kit, x = c.getContext('2d');
    c.width = w * DP; c.height = h * DP;
    const go = s.moved >= 0 && s.done[s.moved] && !calm ? s.moved : -1;
    const before = s.done.map((d, i) => d && i !== go), was = before.indexOf(false);
    const A = row(s.total, go < 0 ? s.now : was, b), B = row(s.total, s.now, b);
    const img = (im, at, dx, dy) => { const W = k.W * at.k, H = k.H * at.k; x.drawImage(im, at.x - W / 2 + dx * at.k, b.base - H * 268 / 280 + dy * at.k, W, H); };

    /* n: the digit on show, up: 0..1 the way out, re: 0..1 the row closing up after it */
    function frame(n, up, re) {
      x.setTransform(DP, 0, 0, DP, 0, 0);
      x.clearRect(0, 0, w, h);
      if (n) x.drawImage(b.dig[n], 0, b.dy, b.dig[n].width / DP, b.dig[n].height / DP);
      const u = k.W / 300;
      s.done.forEach((on, i) => {
        const at = { x: mix(A[i].x, B[i].x, re), k: mix(A[i].k, B[i].k, re) }, flying = i === go;
        if (on && (!flying || up > 0)) img(k.s, at, 0, 0);
        img(k.p, at, 0, 0);
        if (on && (!flying || up >= 1)) return;
        const a = i === was || go < 0 && i === s.now ? NOW : NO, z = i === s.now ? NOW : NO;
        const o = flying ? (n === 3 ? NO : n === 2 ? [0, 0, 22] : [0, 0, 0]) : a.map((v, j) => mix(v, z[j], re));
        const y = flying ? -up * (b.base + 30) / at.k : 0;
        if (flying && up > 0) img(k.f, at, 0, y);
        img(k.b, at, o[1] * u, y + o[1] * u * .5);
        img(k.y, at, -o[0] * u, y + o[0] * u * .7);
        img(k.d, at, o[2] * u, y - o[2] * u * .6);
      });
    }
    const rest = s.now < 0 ? 0 : 3;
    if (go < 0) { frame(rest, 1, 1); return; }
    const T = performance.now();
    (function f(t) {
      const e = Math.max(0, t - T);
      if (e < 600) frame(3 - Math.floor(e / 200), 0, 0);
      else if (e < 1080) frame(1, Math.max(.001, Math.pow((e - 600) / 480, 2.4)), 0);
      else frame(rest, 1, ease(Math.min(1, (e - 1080) / 320)));
      if (e < 1400) raf = requestAnimationFrame(f);
    })(T);
  }

  function icon(host, st, ground) {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    let c = host.querySelector('canvas');
    if (!c) { c = document.createElement('canvas'); host.appendChild(c); }
    const p = new Print(c, w, h, st === 'now' ? R : ground);
    p.fit(300, 290);
    if (st === 'no') p.ink(D, q => { q.lineWidth = 7; q.setLineDash([16, 12]); q.stroke(new Path2D(BODY)); });
    if (st === 'now') p.ink(C, BODY).ink(Y, FINS, 0, 0, 'source-over').ink(D, WIN);
    p.ink(D, PAD);
    if (st === 'done') smoke(p);
  }
  window.bwcBook = {
    art,
    mark: (host, st) => icon(host, st, Y),
    write: (host, on) => icon(host, on ? 'done' : 'no', on ? Y : C),
  };
})();
