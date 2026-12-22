/* power-of-now: the page drawings, ported from its brand book. One ink, diluted with water.
   One stone per lesson: in fog = not yet, clear water = done, and one single ripple = you are here. Nothing is counted. */
(function () {
'use strict';
const N=256;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},R=(a,b)=>a+(b-a)*rnd();
/* heavy drawing runs in short slices, so the page never waits for it. One job at a time, in order: every drawing sets its own seed */
const jobs=[],wait=new Map();let busy=0;
function pump(){const t=performance.now();while(jobs.length){const j=jobs[0];let r;try{r=j.dead&&j.dead()?{done:1}:j.it.next()}catch(e){console.warn('[power-of-now]',e);r={done:1}}if(r.done)jobs.shift();if(performance.now()-t>8)break}if(jobs.length)return setTimeout(pump,0);busy=0;const w=[...wait.values()];wait.clear();w.forEach(f=>f())}
function job(it,dead){jobs.push({it,dead});if(!busy){busy=1;setTimeout(pump,0)}}
let nA,nB,nG,nL;
job(function*(){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');for(let i=0;i<520;i++){const l=40+rnd()*200,a=rnd()*512,b=rnd()*256;x.strokeStyle=`rgba(39,65,74,${rnd()*.026})`;x.lineWidth=.6+rnd();for(const o of[0,-512]){x.beginPath();x.moveTo(a+o,b);x.quadraticCurveTo(a+o+l/2,b+rnd()*5-2.5,a+o+l,b);x.stroke()}if(i%40==39)yield}yield;document.documentElement.style.setProperty('--fiber',`url(${c.toDataURL()})`);yield;nA=mk([64,32,16,8,4],.62);yield;nB=mk([64,32,16,8,4],.62);yield;nG=mk([4,2,1],.9);yield;nL=mk([128,64,32],.5)}());
function mk(cells,f){const o=new Float32Array(N*N);let amp=1,sum=0;for(const c of cells){const g=N/c,v=new Float32Array(g*g).map(()=>rnd());for(let y=0;y<N;y++)for(let x=0;x<N;x++){let u=x/c,w=y/c,i=u|0,j=w|0;u-=i;w-=j;u=u*u*(3-2*u);w=w*w*(3-2*w);const a=v[j*g+i],b=v[j*g+(i+1)%g],d=v[((j+1)%g)*g+i],e=v[((j+1)%g)*g+(i+1)%g];o[y*N+x]+=amp*(a+(b-a)*u+(d-a+(a-b-d+e)*u)*w)}sum+=amp;amp*=f}for(let i=0;i<o.length;i++)o[i]=o[i]/sum-.5;return o}
function blur(a,W,H,r){r|=0;if(r<1)return a;const t=new Float32Array(W*H),k=1/(2*r+1);for(let y=0;y<H;y++){let o=y*W,s=a[o]*(r+1);for(let x=0;x<r;x++)s+=a[o+(x<W?x:W-1)];const e=o+W-1;for(let x=0;x<W;x++){s+=a[x+r<W?o+x+r:e];t[o+x]=s*k;s-=a[x>r?o+x-r:o]}}
 const q=new Float32Array(W*H),c=new Float32Array(W);for(let y=-r;y<=r;y++){const o=Math.min(H-1,Math.max(0,y))*W;for(let x=0;x<W;x++)c[x]+=t[o+x]}for(let y=0;y<H;y++){const o=y*W,i=Math.min(H-1,y+r+1)*W,j=Math.max(0,y-r)*W;for(let x=0;x<W;x++){q[o+x]=c[x]*k;c[x]+=t[i+x]-t[j+x]}}return q}
class Sheet{
 constructor(w,h,W,H){this.w=w;this.h=h;this.k=w/W;this.D=new Float32Array(w*h);this.m=document.createElement('canvas');this.m.width=w;this.m.height=h;this.c=this.m.getContext('2d',{willReadFrequently:true});this.q=[]}
 lay(draw,o){this.q.push([draw,o]);return this}
 *run(){for(const[d,o]of this.q){yield*this.wash(d,o);yield}this.q=[]}
 *wash(draw,o={}){const{w,h,k,D,c}=this,{d=.5,run=10,rx=run,soft=0,rim=.5,grain=.5,fade,lift=0}=o;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(k,0,0,k,0,0);c.fillStyle=c.strokeStyle='#000';c.lineCap=c.lineJoin='round';c.globalAlpha=1;draw(c);
  const px=c.getImageData(0,0,w,h).data;let l=w,r=-1,t=h,b=-1;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(px[(y*w+x)*4+3]){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y}
  if(r<0)return;yield;const M=(Math.max(run,rx)*k*1.2+soft*k*3+9*k+3)|0;l=Math.max(0,l-M);t=Math.max(0,t-M);r=Math.min(w,r+M);b=Math.min(h,b+M);
  const W=r-l,H=b-t;let a=new Float32Array(W*H);const ox=(rnd()*N)|0,oy=(rnd()*N)|0,ry=run*k*2,rxx=rx*k*2;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const n=((y+oy)&255)*N+((x+ox)&255);let sx=(x+l+nA[n]*rxx)|0,sy=(y+t+nB[n]*ry)|0;sx=sx<0?0:sx>=w?w-1:sx;sy=sy<0?0:sy>=h?h-1:sy;a[y*W+x]=px[(sy*w+sx)*4+3]/255}
  yield;if(soft){a=blur(a,W,H,soft*k);yield;a=blur(a,W,H,soft*k);yield}
  if(lift){for(let y=0;y<H;y++)for(let x=0;x<W;x++)D[(y+t)*w+x+l]*=1-lift*a[y*W+x];return}
  const e=rim?blur(a,W,H,Math.max(2,7*k)):null;yield;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(a[i]<.004)continue;const g=nG[((y+oy)&255)*N+((x+oy)&255)],q=nL[(((y>>1)+ox)&255)*N+(((x>>1)+oy)&255)];let v=a[i]*(d*(1+1.7*q+grain*g*1.5)+(e?rim*d*2.4*(1-e[i])*a[i]:0));if(fade)v*=fade((x+l)/k,(y+t)/k);if(v>0)D[(y+t)*w+x+l]+=v}}
 out(cv,ex=.0,ey=.0){const{w,h,D}=this,c=cv.getContext('2d'),im=c.createImageData(w,h),p=im.data,F=(v,n,e)=>{if(!e)return 1;const t=Math.min(1,Math.min(v,n-1-v)/(n*e));return t*t*(3-2*t)},fx=Float32Array.from({length:w},(_,x)=>F(x,w,ex));for(let i=0;i<D.length;i++){const x=i%w,a=(1-Math.exp(-D[i]))*fx[x]*F((i-x)/w,h,ey),j=i*4,q=Math.min(1,D[i]*.55);p[j]=70-q*56;p[j+1]=96-q*60;p[j+2]=104-q*61;p[j+3]=a*255}c.putImageData(im,0,0);return cv}}
function curve(p,n=14){const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let j=0;j<n;j++){const t=j/n,u=t*t,v=u*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*u+(3*b[q]-a[q]-3*c[q]+d[q])*v)))}}o.push(p[p.length-1]);return o}
function brush(c,pts,w,{dry=.3,tip=t=>Math.sin(Math.PI*Math.min(1,t*1.15+.06))**.5,n}={}){const L=curve(pts),m=L.length;n=n||Math.max(5,w*1.1|0);const nor=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(m-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]});for(let b=0;b<n;b++){const u=(b/(n-1||1)*2-1)*.5,al=R(.35,1),st=R(0,dry*.25),gap=R(0,9);c.lineWidth=Math.max(1,w/n*R(.9,2.1));let on=false;for(let i=0;i<m;i++){const t=i/(m-1),s=tip(t)*w*u,x=L[i][0]+nor[i][0]*s,y=L[i][1]+nor[i][1]*s,skip=t<st||(dry&&Math.sin(t*23+gap*3)+Math.sin(t*51+gap)>2.05-dry*1.6-t*dry);if(skip){if(on){c.stroke();on=false}}else if(!on){c.globalAlpha=al;c.beginPath();c.moveTo(x,y);on=true}else c.lineTo(x,y)}if(on)c.stroke()}c.globalAlpha=1}
const blob=(c,x,y,rx,ry,a=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,a,0,7);c.fill()},poly=(c,p)=>{const L=curve([...p,p[0]],8);c.beginPath();L.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill()};
const ringPath=(x,y,rx,ry,a0=.35,a1=6.35)=>{const p=[];for(let i=0;i<=22;i++){const a=a0+(a1-a0)*i/22;p.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry])}return p};
const ring=(S,x,y,rx,ry=rx*.17,w=9,d=.9)=>{S.lay(c=>brush(c,ringPath(x,y,rx,ry),w,{dry:.32,tip:t=>.45+.55*Math.abs(Math.sin(t*Math.PI*2+.5))}),{d,run:3,rim:.3});S.lay(c=>brush(c,ringPath(x,y+ry*.1,rx*1.02,ry*1.06),w*2.6,{dry:0}),{d:d*.16,run:8,soft:4,rim:0})};
const mist=(S,x,y,w,h,k=.9)=>S.lay(c=>{for(let i=0;i<5;i++)blob(c,x+R(-.4,.4)*w,y+R(-.3,.3)*h,w*R(.3,.6),h*R(.35,.6))},{lift:k,soft:34,run:40});
const ripples=(S,y,x0,x1,n=5,d=.22)=>S.lay(c=>{for(let i=0;i<n;i++){const x=R(x0,x1),l=R(50,190);brush(c,[[x-l,y+R(0,60)],[x,y+R(0,60)],[x+l,y+R(0,60)]].map((p,j,a)=>[p[0],a[0][1]+Math.sin(j)*3]),R(2,5),{dry:.7})}},{d,run:3,rim:0});
const hills=(S,y,W,d=.2)=>{for(const[o,h,k]of[[0,95,.5],[.35,60,1]])S.lay(c=>{c.beginPath();c.moveTo(-20,y);for(let x=-20;x<=W+20;x+=20)c.lineTo(x,y-h*(Math.sin(x/W*7+o*9)*.35+Math.sin(x/W*17+o*3)*.16+.42)*(Math.abs(x/W-.5)*1.7+.12));c.lineTo(W+20,y);c.fill()},{d:d*k,run:26,rim:.7,fade:(x,yy)=>Math.max(0,Math.min(1,(y-yy)/h*1.6+.05))**.8})};
function stoneShape(c,x,y,s){poly(c,[[x-95*s,y],[x-82*s,y-46*s],[x-30*s,y-84*s],[x+34*s,y-72*s],[x+86*s,y-34*s],[x+100*s,y]])}
function stone(S,x,y,s,d=.7){S.lay(c=>stoneShape(c,x,y,s),{d,run:9,rim:.7,fade:(px)=>1.15-(px-x+95*s)/(260*s)});S.lay(c=>{brush(c,[[x-70*s,y-18*s],[x-40*s,y-58*s],[x+10*s,y-66*s]],26*s,{dry:.75});brush(c,[[x-20*s,y-8*s],[x+6*s,y-34*s],[x+50*s,y-30*s]],20*s,{dry:.85})},{d:d*.9,run:4,rim:.2});S.lay(c=>{c.save();c.translate(0,2*y);c.scale(1,-1);stoneShape(c,x,y,s);c.restore()},{d:d*.36,run:7,rx:26,rim:.2,fade:(px,py)=>Math.max(0,1-(py-y)/(80*s))})}
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=t=>1-(1-cl(t))**2.2,soft=t=>{t=cl(t);return t*t*(3-2*t)};
const misty=(W,H,k,f,sd,x,y,dead)=>{const c=document.createElement('canvas');c.width=Math.max(1,W*k|0);c.height=Math.max(1,H*k|0);c.W=W;c.H=H;job(function*(){seed=sd;const S=new Sheet(c.width,c.height,W,H);f(S);yield*S.run();S.out(c,x,y);c.ok=1}(),dead);return c},plain=(W,H,k,f,sd)=>misty(W,H,k,f,sd,0,0);
/* a stone with its reeds and its reflection: 260 x 250, waterline at 150 */
const reeds=(S,x,y,f,h)=>S.lay(c=>{brush(c,[[x,y+4],[x-4*f,y-60*h],[x-44*f,y-130*h]],6,{dry:.1});brush(c,[[x+9*f,y+4],[x+22*f,y-50*h],[x+52*f,y-104*h]],5,{dry:.1})},{d:.95,run:2,rim:.2});
const KIND=[[1,1,1],[.86,-1,.7],[.94,1,.82],[.78,-1,1]],ST={};
const rock=(v,k)=>ST[v+'/'+k]||(ST[v+'/'+k]=plain(260,250,k,S=>{const q=KIND[v];stone(S,130,150,q[0],.72);reeds(S,130-86*q[0]*q[1],150,q[1],q[2])},41+v*17));
let RS=null;const ringS=()=>RS||(RS=plain(1000,200,.8,S=>ring(S,500,100,470,80,13,1.25),5));
const put=(c,im,x,y,w,h,a)=>{if(a<=.003||!im.ok)return;c.globalAlpha=a;c.drawImage(im,x,y,w,h);c.globalAlpha=1};
const ripple=(c,x,y,r,a)=>put(c,ringS(),x-r*1.06,y-r*.213,r*2.12,r*.426,a);
const FOG=.2;
function fit(host,w,h){let cv=host.querySelector('canvas');if(!cv){cv=document.createElement('canvas');host.appendChild(cv)}const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return c}

let P=null,raf=0;
function pond(W,H,n){
  const ph=W<700,Z=ph?2:1.15,y=H*.5,k=(ph?1.1:.62)/Z,pad=ph?34:Math.max(90,W*.09),gap=n>1?(W-2*pad)/(n-1):0,size=Math.min(ph?.4:.82,gap/(ph?190:262)),dep=ph?22:46;
  return{W,H,n,at:Array.from({length:n},(_,i)=>{const near=[.2,.95,.45,1,0,.7][i%6];return{x:W-pad-i*gap+(i&&i<n-1?[0,.1,-.14,.12,-.08,.06][i%6]*gap*(ph?.45:1):0),y:y+near*dep*(n>7?1.5:1),s:Math.max(ph?.26:.3,size)*(.7+near*.5),v:i%4}}),
    land:misty(W*Z,H*Z,k,S=>{hills(S,y*Z,W*Z,.2);S.lay(c=>c.fillRect(-20,y*Z-1,W*Z+40,3),{d:.16,run:3,soft:2,rim:0});ripples(S,(y+H*.24)*Z,0,W*Z,6,.13)},21,.05,.04,()=>!P||P.W!==W||P.H!==H||P.n!==n)}
}
function art(host,s){
  cancelAnimationFrame(raf);
  const W=host.clientWidth,H=host.clientHeight;if(!W||!H)return;
  if(!P||P.W!==W||P.H!==H||P.n!==s.total)P=pond(W,H,s.total);
  /* everything this picture needs; while some of it is still being painted the old picture stays */
  if(![P.land,ringS(),...P.at.map(q=>rock(q.v,W<700?1:1.3))].every(v=>v.ok)){wait.set(host,()=>art(host,Object.assign({},s,{moved:-1})));return}
  wait.delete(host);
  const c=fit(host,W,H),m=s.moved,up=m>=0&&s.done[m],R=W<700?78:150;
  const back=P.at.map((q,i)=>i).sort((a,b)=>P.at[a].y-P.at[b].y);
  const paint=t=>{ /* 0..1 : the ring opens around the finished stone and is gone; only then the next one is there */
    c.clearRect(0,0,W,H);c.drawImage(P.land,0,0,W,H);
    back.forEach(i=>{const q=P.at[i],w=260*q.s,h=250*q.s;let a=s.done[i]?1:i===s.now?.8:FOG;
      if(i===m)a=up?FOG+(1-FOG)*soft((t-.1)/.7):1-(1-a)*soft(t/.6);else if(m>=0&&i===s.now)a=FOG+(a-FOG)*soft((t-.72)/.28);
      put(c,rock(q.v,W<700?1:1.3),q.x-w/2,q.y-150*q.s,w,h,a)});
    if(m>=0&&up&&t<.8){const q=P.at[m],u=t/.8;ripple(c,q.x,q.y+16*q.s,126*q.s+R*2*ease(u),(1-u)**1.2)}
    if(s.now>=0){const q=P.at[s.now];ripple(c,q.x,q.y+16*q.s,132*q.s,m<0?1:soft((t-.74)/.26))}
  };
  if(m<0||calm.matches)return paint(1);
  const t0=performance.now();(function go(n){const t=cl((n-t0)/1450);paint(t);if(t<1)raf=requestAnimationFrame(go)})(t0);
}
function mark(host,st,i){
  if(!(rock(i%4,1).ok&&ringS().ok)){wait.set(host,()=>mark(host,st,i));return}
  wait.delete(host);
  const c=fit(host,128,76),v=i%4,s=.4,x=64,y=46;
  put(c,rock(v,1),x-130*s,y-150*s,260*s,250*s,st==='done'?1:st==='now'?.8:.26);
  if(st==='now')ripple(c,x,y+7,58,1)
}
/* workbook: one ripple when something was laid down, then clear water and a small stone that stays */
function write(host,on){
  if(host._on===on)return;
  if(!(rock(2,1).ok&&ringS().ok)){wait.set(host,()=>write(host,on));return}
  wait.delete(host);const first=host._on===undefined;host._on=on;cancelAnimationFrame(host._r);
  const c=fit(host,150,64),d=t=>{c.clearRect(0,0,150,64);if(!on)return;put(c,rock(2,1),75-39,42-45,78,75,soft(t*1.6));if(t<1)ripple(c,75,46,8+66*ease(t),(1-t)**1.1)};
  if(!on||first||calm.matches)return d(1);
  const t0=performance.now();(function go(n){const t=cl((n-t0)/1450);d(t);if(t<1)host._r=requestAnimationFrame(go)})(t0)
}
window.bwcBook={art,mark,write};
})();
