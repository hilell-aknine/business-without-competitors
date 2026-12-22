/* next-five-moves: a dark board. The knight stands as many moves in as lessons were finished and only the next five squares
   are lit. Finishing a lesson is one knight's move, and the light rearranges itself ahead of him. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hs=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const ns=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hs(a,b)*(1-u)+hs(a+1,b)*u)*(1-v)+(hs(a,b+1)*(1-u)+hs(a+1,b+1)*u)*v};
const PAL={me:[[33,34,42],[255,220,155],.8]},HT={knight:.86},SP={};
function shade(n,c,occ,e=n[0]>0?1:.4){const[b,w,k]=PAL[c];const d=Math.max(0,-.45*n[0]+.62*n[1]+.64*n[2]),rim=Math.pow(1-cl(n[2]),2.2)*e,top=Math.pow(Math.max(0,n[1]),1.6),h=Math.max(0,-.3*n[0]+.45*n[1]+.84*n[2]),sp=Math.pow(h,c=='me'?46:22),un=Math.max(0,-n[1])*.5;
 return[0,1,2].map(i=>(b[i]*(c=='me'?.35+d*1.15:.1+d*.62)+w[i]*(rim*k*1.05+top*.3+un*.3)+[215,225,255][i]*sp*(c=='me'?.34:.16))*occ)}
/* heavy drawing runs in short slices, so the page never waits for it */
const jobs=[];let busy=0;
function pump(){const t=performance.now();while(jobs.length){const j=jobs[0];let r;try{r=j.dead&&j.dead()?{done:1,dead:1}:j.it.next()}catch(e){console.warn('[next-five-moves]',e);r={done:1,dead:1}}if(r.done){jobs.splice(jobs.indexOf(j),1);if(!r.dead&&j.then)j.then()}if(performance.now()-t>8)break}if(jobs.length)setTimeout(pump,0);else busy=0}
function job(it,then,dead,first){jobs[first?'unshift':'push']({it,then,dead});if(!busy){busy=1;setTimeout(pump,0)}}
const want={};let carved=()=>{};
function piece(t,c){const id=t+c;if(SP[id])return SP[id];if(!want[id]){want[id]=1;job(carve(t,c),()=>carved())}return null}
function*carve(t,c){const id=t+c,H=380,W=270,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),im=g.createImageData(W,H),D=im.data,put=(x,y,n,a,o=1,e)=>{const q=(y*W+x)*4,s=shade(n,c,o,e),gr=(hs(x,y)-.5)*5;D[q]=s[0]+gr;D[q+1]=s[1]+gr;D[q+2]=s[2]+gr;D[q+3]=a*255};
 {/* knight: a carved silhouette, inflated smoothly, with jaw, ear and mane locks raised on top of it */
  const N=W*H,mk=f=>{const m=document.createElement('canvas');m.width=W;m.height=H;const k=m.getContext('2d',{willReadFrequently:true});k.lineCap=k.lineJoin='round';f(k);const d=k.getImageData(0,0,W,H).data,o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=d[i*4+3]/255;return o};
  function*puff(M,n,w){const f=new Float32Array(N),I=[];for(let i=W;i<N-W;i++)if(M[i]>.5)I.push(i);const m=I.length;for(let p=0;p<n;p++){for(let q=0;q<m;q++){const i=I[q];f[i]+=w*((f[i-1]+f[i+1]+f[i-W]+f[i+W]+1)/4-f[i])}if((p&3)==3)yield}for(let i=0;i<N;i++)f[i]=Math.sqrt(2*Math.max(0,f[i]));return f}
  const body=new Path2D('M66 334C60 300 70 272 92 246 110 225 128 208 129 186 120 187 110 183 101 177 94 183 82 189 73 185 66 182 62 177 63 171 53 171 43 164 42 152 41 140 49 130 56 118 68 97 78 78 90 60 95 51 101 44 108 38 128 30 150 34 166 46 194 66 212 100 217 140 223 186 217 232 212 268 206 292 204 314 206 334Z'),
   ear=new Path2D('M112 50C108 32 114 16 128 3 137 17 142 34 136 54 130 62 118 60 112 50Z'),ear2=new Path2D('M98 52C96 36 99 22 107 11 115 20 119 32 118 46Z');
  /* mane: each lock leaves the crest line and sweeps back and down */
  const bz=(p,t)=>{const u=1-t;return[0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])},inn=[[136,48],[172,84],[178,140],[170,236]],out=[[142,30],[214,54],[244,150],[219,274]],L=8,locks=new Path2D();
  for(let i=0;i<L;i++){const a=bz(inn,i/L),b=bz(inn,(i+1)/L),c=bz(out,(i+.25)/L),t=bz(out,Math.min(1,(i+1.35)/L)),q=(p,r,s)=>p+(r-p)*s;locks.moveTo(a[0],a[1]);locks.bezierCurveTo(q(a[0],c[0],.5),q(a[1],c[1],.7),c[0],c[1],t[0]+1,t[1]);locks.bezierCurveTo(q(b[0],t[0],.6),q(b[1],t[1],.62),q(b[0],t[0],.02)-3,q(b[1],t[1],.3),a[0],a[1]);locks.closePath()}
  yield;const M=mk(k=>{k.fill(body);k.fill(ear);k.fill(ear2);k.fill(locks)}),MO=mk(k=>{k.fill(locks);k.globalCompositeOperation='destination-out';k.lineWidth=1.6;k.stroke(locks);k.fill(ear)}),EA=mk(k=>k.fill(ear));
  yield;const ink=mk(k=>{k.lineWidth=2.6;k.stroke(new Path2D('M64 170C71 169 78 168 86 169'));k.fill(new Path2D('M53 146C54 140 60 138 64 141 62 146 58 150 53 146Z'));k.lineWidth=2.2;k.stroke(new Path2D('M86 90C91 81 102 78 112 85'));k.fill(new Path2D('M90 88C95 82 103 81 108 86 104 93 95 94 90 88'));k.globalCompositeOperation='destination-out';k.beginPath();k.arc(97,85.6,1.3,0,7);k.fill();k.globalCompositeOperation='source-over';k.fill(new Path2D('M121 44C119 33 122 24 128 16 132 27 132 38 128 48Z'))});
  yield;const B=yield*puff(M,170,1.95),K=yield*puff(MO,60,1.8),E=yield*puff(EA,60,1.8),Z=new Float32Array(N),G=(x,y,a,b,s,r)=>Math.exp(-((x-a)**2/(s*s)+(y-b)**2/(r*r)));
  for(let y=0;y<H;y++){if(!(y&31))yield;for(let x=0;x<W;x++){const i=y*W+x;if(M[i]<.5)continue;const c=1-((x-118)/43)**2-((y-132)/52)**2;
   Z[i]=B[i]*.8+K[i]*1.1+E[i]*1.1+(c>0?9*Math.pow(c,.6)*sm(74,142,x+(y-132)*.35):0)+5*G(x,y,96,74,13,7)+4*G(x,y,100,86,6,4)-5*G(x,y,84,122,14,20)+5*G(x,y,58,150,12,12)-4*ink[i]}}
  for(let p=0;p<2;p++){yield;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(M[i]>.5)Z[i]=(Z[i]*4+Z[i-1]+Z[i+1]+Z[i-W]+Z[i+W])/8}}
  const set=(x,y,n,a,o)=>put(x,y,n,a,o,1+.55*sm(-.35,.35,n[0]));
  for(let y=1;y<H-1;y++){if(!(y&15))yield;for(let x=1;x<W-1;x++){const i=y*W+x,a=M[i];if(!a)continue;const gx=(Z[i+1]-Z[i-1])/2,gy=(Z[i+W]-Z[i-W])/2,L=Math.hypot(gx,gy,1),av=(Z[i-4]+Z[i+4]+Z[i-W*4]+Z[i+W*4])/4,o=cl(1-(av-Z[i])*.16,.35,1)*(1-.8*ink[i])*(1-.5*sm(300,328,y));set(x,y,[-gx/L,gy/L,1/L],a,o)}}yield;
  const Q=[[0,.225],[.02,.235],[.055,.235],[.07,.212],[.08,.2],[.095,.212],[.12,.212],[.135,.195],[.15,.17]];
  for(let y=Math.floor(H*.85);y<H;y++){const v=1-(y+.5)/H;let i=0;while(i<Q.length-2&&Q[i+1][0]<v)i++;const a=Q[i],b=Q[i+1],u=cl((v-a[0])/(b[0]-a[0])),s=u*u*(3-2*u),r=(a[1]+(b[1]-a[1])*s)*H,sl=cl((b[1]-a[1])/(b[0]-a[0])*(6*u*(1-u)*.8+.2),-3,3);for(let x=0;x<W;x++){const dx=x+.5-W/2,A=cl(r-Math.abs(dx)+.5);if(!A)continue;const nx=cl(dx/r,-1,1),L=Math.hypot(1,sl);set(x,y,[nx/L,-sl/L,Math.sqrt(Math.max(0,1-nx*nx))/L],A,1)}}}
 g.putImageData(im,0,0);SP[id]=cv}
let NT,GT;const tmp=document.createElement('canvas'),blo=document.createElement('canvas');
function size(cv,cap=1.5){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,cap);const W=Math.round(r.width*d),H=Math.round(r.height*d),g=cv.getContext('2d');g.fresh=cv.width!==W||cv.height!==H;if(g.fresh){cv.width=W;cv.height=H}g.setTransform(d,0,0,d,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.w=r.width;g.h=r.height;return g}
function*scene(g,{cam,lit=[],pcs=[],shadow,q=.55}){pcs=pcs.filter(p=>piece(p.t,p.c||'me'));const{w,h}=g,F=cam.f*(cam.byH?h:w),cx=w*(cam.cx??.5),hy=h*(cam.hy??.1),CH=cam.h,CX=cam.x,CZ=cam.z;
 const pj=(X,Z,Y=0)=>{const D=Z-CZ;return[cx+F*(X-CX)/D,hy+F*(CH-Y)/D,F/D]};
 const W=Math.round(w*q),H=Math.round(h*q);tmp.width=W;tmp.height=H;const t=tmp.getContext('2d'),im=t.createImageData(W,H),D=im.data,LM=new Map();lit.forEach(l=>LM.set(l[0]*1000+l[1],l[2]??1));
 if(!NT){NT=new Float32Array(65536);GT=new Float32Array(65536);for(let i=0;i<65536;i++){const x=i&255,y=i>>8;NT[i]=(ns(x/14,y/14)-.5)*.13;GT[i]=(hs(x,y)-.5)*.1}yield}
 for(let y=0;y<H;y++){if((y&15)==15)yield;const yy=(y+.5)/q-hy;let o=y*W*4;if(yy<=1){for(let x=0;x<W;x++,o+=4){D[o]=15;D[o+1]=16;D[o+2]=22;D[o+3]=255}continue}
  const d=F*CH/yy,Z=d+CZ,iz=Math.floor(Z),fz=Z-iz,ez=Math.min(fz,1-fz),dx1=d/F/q,fade=1/(1+Math.pow(d/9,2.6)),gw=.012+d*.0006,nz=((Z*60)&255)<<8,gy=(y&255)<<8;
  const nl=lit.filter(l=>Math.abs(Z-l[1]-.5)<1.6).map(l=>[l[0]+.5,(Z-l[1]-.5)**2,l[2]??1]),np=pcs.filter(p=>!(p.y>.4)&&Math.abs(Z-p.z-.5)<.5).map(p=>[p.x+.5,(Z-p.z-.5)**2,1-(p.y||0)*2]);let X=(.5/q-cx)*d/F+CX;
  for(let x=0;x<W;x++,o+=4,X+=dx1){const ix=Math.floor(X),fx=X-ix,par=(ix+iz)&1,tex=.92+NT[nz|((X*60)&255)]+GT[gy|(x&255)],e=Math.min(fx,1-fx,ez),A=(par?31:14)*tex*(e<gw?.35:1)*fade;let r=15+A*.9,gg=16+A*.92,b=22+A*1.12;
   const I=LM.get(ix*1000+iz);if(I){const c2=(fx-.5)*(fx-.5)+(fz-.5)*(fz-.5);let p=(e<.012?0:e>.075?1:sm(.012,.075,e))*(1.02-.84*c2)*I;if(shadow)p*=1-shadow(X,Z);const al=(par?1:.72)*tex*p,c=Math.sqrt(c2);r+=al*238;gg+=al*(200-c*26);b+=al*(128-c*70)}
   else if(nl.length){let s=0;for(const l of nl){const dx=X-l[0],u=dx*dx+l[1];if(u<3)s+=Math.exp(-u*1.7)*l[2]}r+=s*26*tex;gg+=s*20*tex;b+=s*9*tex}
   for(const p of np){const dx=X-p[0],u=dx*dx+p[1]*1.3;if(u<.25){const s=1-.82*Math.exp(-u*17)*p[2];r*=s;gg*=s;b*=s}}
   D[o]=r;D[o+1]=gg;D[o+2]=b;D[o+3]=255}}
 t.putImageData(im,0,0);g.imageSmoothingQuality=q<.5?'low':'high';g.globalCompositeOperation='source-over';g.drawImage(tmp,0,0,w,h);
 blo.width=Math.max(8,W/14|0);blo.height=Math.max(8,H/14|0);const bl=blo.getContext('2d');bl.drawImage(tmp,0,0,blo.width,blo.height);g.globalCompositeOperation='lighter';g.globalAlpha=.2;g.drawImage(blo,0,0,w,h);g.globalAlpha=1;
 for(const l of lit){const a=pj(l[0]+.06,l[1]+.5),b=pj(l[0]+.94,l[1]+.5),T=a[1]-(b[0]-a[0])*2.6,gr=g.createLinearGradient(0,T,0,a[1]);gr.addColorStop(0,'rgba(255,220,150,0)');gr.addColorStop(1,`rgba(255,220,150,${.1*(l[2]??1)})`);g.fillStyle=gr;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],a[1]);const m=(a[0]+b[0])/2,n=(b[0]-a[0])*.3;g.lineTo(m+n,T);g.lineTo(m-n,T);g.fill()}
 g.globalCompositeOperation='source-over';
 [...pcs].sort((a,b)=>b.z-a.z).forEach(p=>{const s=piece(p.t,p.c||'me'),[X,Y,k]=pj(p.x+.5,p.z+.5,p.y||0),hh=HT[p.t]*1.28*k*(p.s||1),ww=hh*270/380,far=cl(1.12-(p.z-CZ)/22,.35,1);g.save();g.translate(X,Y+hh*.035);if(p.fall)g.rotate(p.fall),g.translate(p.fall>0?-hh*.02:hh*.02,-hh*.0);if(p.flip)g.scale(-1,1);g.drawImage(dimmed(p.t,p.c||'me',(p.b??1)*far),-ww/2,-hh,ww,hh);g.restore()});
 const v=g.createRadialGradient(w/2,h*.55,h*.3,w/2,h*.55,Math.max(w,h)*.75);v.addColorStop(0,'rgba(12,13,18,0)');v.addColorStop(1,'rgba(12,13,18,.72)');g.fillStyle=v;g.fillRect(0,0,w,h)}
const DM={};function dimmed(t,c,b){const s=piece(t,c),k=Math.round(cl(b)*10);if(k>9)return s;const id=t+c+k;if(DM[id])return DM[id];const v=document.createElement('canvas');v.width=s.width;v.height=s.height;const g=v.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(14,15,21,${1-k/10})`;g.fillRect(0,0,s.width,s.height);return DM[id]=v}
/* knight hop: two forward, then one across, with a small lift */
const hop=(a,b,p)=>{const dx=b[0]-a[0],dz=b[1]-a[1],long=Math.abs(dz)>=Math.abs(dx),u=sm(0,.62,p),v=sm(.55,1,p);return{x:a[0]+dx*(long?v:u),z:a[1]+dz*(long?u:v),y:.28*Math.sin(Math.PI*cl(p))}};
  /* a walk made only of knight's moves; it repeats every eight, so any number of lessons fits */
  const KM = [[0, 0], [-1, 2], [1, 3], [0, 5], [-2, 6], [-1, 8], [-3, 9], [-2, 11]], sq = i => [KM[i % 8][0], KM[i % 8][1] + 12 * Math.floor(i / 8)];
  let raf = 0, tok = 0, shown = '', last = null, live = 0;
  function art(host, s) {
    cancelAnimationFrame(raf); live = 0;
    if (!host.clientWidth || !host.clientHeight) return;
    let c = host.querySelector('canvas');
    if (!c) { c = document.createElement('canvas'); host.appendChild(c); }
    const g = size(c), wide = g.w > 860, n = s.done.filter(Boolean).length;
    last = [host, s];
    /* i: moves already made, p: how far into the next one */
    const draw = (i, p, q) => {
      const a = sq(i), b = sq(i + 1), k = p ? hop(a, b, p) : { x: a[0], z: a[1], y: 0 }, m = sm(0, 1, p), lit = [];
      for (let d = 1; d <= 6 && i + d <= s.total; d++) {
        const on = d === 1 ? 1 - sm(.55, .85, p) : d === 6 ? sm(.7, 1, p) : 1, v = sq(i + d);
        if (on > 0) lit.push([v[0], v[1], on]);
      }
      if (i + (p > 0) >= s.total) lit.push([...sq(s.total), p ? sm(.7, 1, p) : 1]);
      const x = a[0] + (b[0] - a[0]) * m, z = a[1] + (b[1] - a[1]) * m;
      return scene(g, { cam: wide ? { byH: 1, f: 1.58, h: 2.3, x: x * .6 - 1.98, z: z - 3.5, hy: .06 } : { byH: 1, f: 1.5, h: 2.4, x: x * .7 - .2, z: z - 3.5, hy: .04 }, lit, pcs: [{ t: 'knight', x: k.x, z: k.z, y: k.y }], q });
    };
    const now = it => { for (const _ of it); };
    /* the resting picture: a quick coarse one at once after a resize, the fine one in slices right after */
    const rest = () => {
      const key = [c.width, c.height, n, s.total, !!SP.knightme].join(), had = shown;
      if (key === shown && !g.fresh) return;
      if (g.fresh && had) now(draw(n, 0, .42));
      const t = ++tok; shown = key;
      job(draw(n, 0, .8), null, () => t !== tok, 1);
    };
    if (!(s.moved >= 0 && s.done[s.moved]) || calm || !n) { rest(); return; }
    const T = performance.now(); ++tok; shown = ''; live = 1;
    (function f(t) {
      const p = cl((t - T) / 1300);
      if (p >= 1) { live = 0; rest(); return; }
      now(draw(n - 1, Math.max(.0001, p), .42));
      raf = requestAnimationFrame(f);
    })(T);
  }
  carved = () => { if (last && !live) art(last[0], Object.assign({}, last[1], { moved: -1 })); };

  const KN = 'M26.4 80.2C24.3 73.1 27.9 67.2 35.8 61.8 42.3 57.4 48.8 53.8 49.1 49.2 43.0 49.2 41.6 48.0 39.0 47.4 36.5 48.8 32.2 50.1 29.0 49.0 26.1 48.4 25.4 47.2 25.0 46.1 20.7 45.9 17.8 44.2 17.4 41.3 17.8 38.4 20.7 36.7 23.6 33.8L34.4 22.5 38.7 10.6 44.1 15.8 49.5 9.7 55.2 16.6C74.7 18.7 85.5 31.3 85.5 45.9 85.5 58.4 77.9 68.9 79.0 80.2Z M20 83H84V89H20Z M14 92H90V100H14Z';
  const SQ = 'M20 16H80L98 66H2Z';
  let id = 0;
  function square(host, kind) {
    const u = 'nf' + ++id;
    host.innerHTML = `<svg viewBox="0 0 100 74" aria-hidden="true">` + (kind === 'done'
      ? `<linearGradient id="${u}"><stop offset="0" stop-color="#8E8776"/><stop offset=".16" stop-color="#2A2B33"/><stop offset=".7" stop-color="#16171D"/><stop offset=".94" stop-color="#C9AE6E"/></linearGradient><path d="${SQ}" fill="#282A36"/><ellipse cx="52" cy="53" rx="24" ry="6" fill="#08090D"/><g transform="translate(24 -4) scale(.56)"><path d="${KN}" fill="url(#${u})" stroke="#D8C79B" stroke-width="2.5"/></g>`
      : kind === 'off' ? `<path d="${SQ}" fill="#1D1F2A" stroke="#7F7F88" stroke-width="2.5"/>`
      : `<radialGradient id="${u}" cy=".45" r=".7"><stop offset="0" stop-color="#FFF7DF"/><stop offset=".5" stop-color="#FAE6B2"/><stop offset="1" stop-color="#EDCB84"/></radialGradient><path d="${SQ}" fill="url(#${u})"/>`) + '</svg>';
    host.dataset.sq = kind;
  }
  window.bwcBook = {
    art,
    mark(host, st, i, s) {
      if (st !== 'no') { square(host, st); return; }
      const n = s.done.length, from = Math.max(0, s.now);
      let ahead = 0;
      for (let k = from; k < from + n && k % n !== i; k++) if (!s.done[k % n]) ahead++;
      square(host, ahead < 5 ? 'lit' : 'off');
    },
    write: (host, on) => square(host, on ? 'done' : 'now'),
  };
})();
