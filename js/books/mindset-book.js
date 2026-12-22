/* mindset-book: the page drawings, ported from its brand book. One stone wall, one place per lesson.
   Whole stone with a blank tag = not yet, one open empty crack = now, a leaf beside its crack = done. */
(function () {
'use strict';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
/* long drawing is done in short turns between other work, so the page never waits for it */
const T={until:Infinity},late=()=>performance.now()>T.until,turns=(g,done)=>{const o={off:false};setTimeout(function go(){if(o.off)return;T.until=performance.now()+10;const r=g.next();T.until=Infinity;if(r.done)done(r.value);else setTimeout(go,0)},0);return o};
/* the noise is filled first; every drawing waits for it */
const NS=256,LOW=new Float32Array(65536),GR=new Float32Array(65536);let ready=0;const after=[];
function* tables(){const r=rnd(7);let amp=.5;for(const n of[4,8,16,32]){const g=Float32Array.from({length:n*n},r),c=NS/n,X=[];for(let x=0;x<NS;x++){const q=x/c|0;X.push([q,ease(x/c-q),(q+1)%n])}for(let y=0;y<NS;y++){const[gy,fy,y1]=X[y];for(let x=0;x<NS;x++){const[gx,fx,x1]=X[x],a=g[gy*n+gx],b=g[gy*n+x1],d=g[y1*n+gx],e=g[y1*n+x1],t=a+(b-a)*fx;LOW[y*NS+x]+=amp*(t+(d+(e-d)*fx-t)*fy)}}amp/=2;if(late())yield}
const w=new Float32Array(65536);for(let i=0;i<65536;i++){LOW[i]=Math.min(1,Math.max(0,(LOW[i]/.94-.5)*1.9+.5));w[i]=r()}
yield;for(let i=0;i<65536;i++)GR[i]=(w[i]+w[(i+1)&65535]+w[(i+NS)&65535])/3}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
function trace(c,p,smooth){c.beginPath();if(!smooth){p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]))}else{const n=p.length;c.moveTo((p[0][0]+p[n-1][0])/2,(p[0][1]+p[n-1][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}}c.closePath()}
function wash(c,p,o){o=Object.assign({c1:'#4C7F2E',c2:null,d:.6,e:.45,g:.25,wob:3,rim:4,op:'multiply',s:0,sm:true,sc:1},o);let k=c._k;const pad=o.wob+3;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of p){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}x0-=pad;y0-=pad;x1+=pad;y1+=pad;const ar=(x1-x0)*(y1-y0)*k*k;if(ar>90000)k*=Math.max(.6,Math.sqrt(90000/ar));const w=Math.ceil((x1-x0)*k),h=Math.ceil((y1-y0)*k);if(w<2||h<2)return;
const m=mk(w,h),mc=m.getContext('2d',{willReadFrequently:true});mc.scale(k,k);mc.translate(-x0,-y0);trace(mc,p,o.sm);mc.fill();
const f=Math.max(1.5,o.rim*k*.9),sw=Math.max(2,Math.ceil(w/f)),sh=Math.max(2,Math.ceil(h/f)),z=mk(sw+2,sh+2),zc=z.getContext('2d');zc.drawImage(m,0,0,w,h,1,1,sw,sh);const v=mk(w,h),vc=v.getContext('2d',{willReadFrequently:true});vc.imageSmoothingQuality='high';vc.drawImage(z,1,1,sw,sh,0,0,w,h);
const M=mc.getImageData(0,0,w,h).data,B=vc.getImageData(0,0,w,h).data,im=mc.createImageData(w,h),D=im.data,wb=o.wob*k*2,ox=(o.s*67)&255,oy=(o.s*29)&255,q=o.sc/k*.5,q2=q*2.2,gs=1/Math.max(1,k*.8),a=hex(o.c1),b=hex(o.c2||o.c1),a0=a[0],a1=a[1],a2=a[2],b0=b[0]-a0,b1=b[1]-a1,b2=b[2]-a2,d0=o.d*.45,dn1=o.d*.95,e=o.e,g2=o.g*2;
let G=o.gr,gx=0,gy=0,g0=0;if(G){const dx=G[2]-G[0],dy=G[3]-G[1],l=dx*dx+dy*dy;gx=dx/l/k;gy=dy/l/k;g0=((x0-G[0])*dx+(y0-G[1])*dy)/l}
for(let y=0,i=0;y<h;y++){const ny=((y*q2+oy)&255)<<8,ny2=((y*q2+oy+100)&255)<<8,ly=((y*q+oy)&255)<<8,ry=((y*gs+oy)&255)<<8;for(let x=0;x<w;x++,i+=4){let xx=x+(LOW[ny|((x*q2+ox)&255)]-.5)*wb|0,yy=y+(LOW[ny2|((x*q2+ox+45)&255)]-.5)*wb|0;xx=xx<0?0:xx>=w?w-1:xx;yy=yy<0?0:yy>=h?h-1:yy;const j=(yy*w+xx)*4+3,al=M[j];if(!al)continue;const n=LOW[ly|((x*q+ox)&255)];let ed=(255-B[j])*.0075,t=n;if(ed>1)ed=1;if(G){t=g0+x*gx+y*gy+(n-.5)*.5;t=t<0?0:t>1?1:t}const v=d0+dn1*n+ed*ed*e+(GR[ry|((x*gs+ox)&255)]-.5)*g2;D[i]=a0+b0*t;D[i+1]=a1+b1*t;D[i+2]=a2+b2*t;D[i+3]=v<=0?0:v>=1?al:al*v}}
mc.setTransform(1,0,0,1,0,0);mc.clearRect(0,0,w,h);mc.putImageData(im,0,0);c.save();c.globalCompositeOperation=o.op;c.drawImage(m,x0,y0,w/k,h/k);c.restore()}
const bez=(a,b,c,d,n=26)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]});
function ribbon(p,f){const L=[],R=[];p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=f(i/(p.length-1),i)/2;L.push([q[0]-dy/l*w,q[1]+dx/l*w]);R.unshift([q[0]+dy/l*w,q[1]-dx/l*w])});return L.concat(R)}
const stem=(c,p,w0,w1,o)=>wash(c,ribbon(p,t=>w0+(w1-w0)*t),Object.assign({c1:'#5D7F33',c2:'#8FB04A',d:.8,e:.5,g:.12,wob:.8,rim:1.6,sm:false},o));
const LC={};const GREEN=[['#2F6A33','#8DB53C'],['#3F7A2B','#B7CC48'],['#5C9135','#D2DC6A'],['#28593A','#6FA04A']],DRY=[['#8A6536','#C9A964'],['#7A5630','#B79A63']];
function leafArt(L,W,seed,pal,k,bite){const id=[L|0,W|0,seed,pal,k.toFixed(2),bite].join();if(LC[id])return LC[id];const pad=10,r=rnd(seed*97+3),cv=mk((L+pad*2)*k,(W*2.6+pad*2)*k),c=cv.getContext('2d');c._k=k;c.scale(k,k);c.translate(pad,pad+W*1.3);const bend=(r()-.5)*W*.7,mid=t=>bend*Math.sin(Math.PI*t),wd=t=>W*Math.pow(Math.sin(Math.PI*Math.pow(t,.78)),.92)*(1-.16*t),half=s=>{const p=[];for(let i=0;i<=22;i++){const t=i/22;p.push([t*L,mid(t)+s*wd(t)*(1+(r()-.5)*.07)])}for(let i=22;i>=0;i--){const t=i/22;p.push([t*L,mid(t)+s*Math.min(.9,wd(t)*.12)])}return p};
const[c1,c2]=pal;wash(c,half(-1),{c1,c2,gr:[0,0,L,-W*.6],d:.62,e:.42,g:.14,wob:1.6,rim:Math.max(1.6,W*.12),s:seed,sm:false,op:'source-over'});wash(c,half(1),{c1,c2,gr:[-L*.2,0,L*1.15,W*.6],d:.86,e:.4,g:.14,wob:1.6,rim:Math.max(1.6,W*.12),s:seed+9,sm:false,op:'source-over'});
c.globalCompositeOperation='destination-out';c.lineCap='round';const nv=Math.max(3,Math.min(8,L/16|0));for(let s of[-1,1])for(let i=1;i<=nv;i++){const t=i/(nv+1)*.86,x=t*L,y=mid(t),t2=Math.min(.97,t+.17),e=wd(t2)*.8;c.strokeStyle='rgba(0,0,0,.42)';c.lineWidth=Math.max(.5,W*.028);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+L*.09,y+s*e*.4,t2*L,mid(t2)+s*e);c.stroke()}
if(bite){c.beginPath();const bx=L*.62,by=mid(.62)+wd(.62);c.arc(bx,by,W*.36,0,7);c.arc(bx+W*.4,by-W*.02,W*.24,0,7);c.fill()}
c.globalCompositeOperation='source-over';return LC[id]={cv,ox:pad,oy:pad+W*1.3,w:L+pad*2,h:W*2.6+pad*2}}
const leafOf=(L,o,k)=>leafArt(L,o.w||L*.27,o.s||1,o.dry?DRY[(o.s||0)%2]:GREEN[(o.p??o.s??0)%4],k,o.bite);
function leaf(c,x,y,ang,L,o={}){const a=leafOf(L,o,c._k),s=o.grow??1;if(s<=0)return;c.save();c.translate(x,y);c.rotate(ang);if(o.flip)c.scale(1,-1);c.scale(s,s*(.4+.6*s));c.globalCompositeOperation='multiply';c.drawImage(a.cv,-a.ox,-a.oy,a.w,a.h);c.restore()}
function jag(a,b,r,amp){let p=[a,b];for(let k=0;k<5;k++){const q=[p[0]];for(let i=1;i<p.length;i++){const u=p[i-1],v=p[i],m=.35+r()*.3;q.push([u[0]+(v[0]-u[0])*m+(r()-.5)*amp,u[1]+(v[1]-u[1])*m+(r()-.5)*amp*.35],v)}p=q;amp*=.52}return p}
function crack(c,a,b,W,seed,o={}){const r=rnd(seed),p=jag(a,b,r,o.amp||Math.hypot(b[0]-a[0],b[1]-a[1])*.2),ws=p.map(()=>.6+r()*.75),wz=p.map(()=>.6+r()*.75);wash(c,ribbon(p,(t,i)=>W*1.9*(1-t)+3),{c1:'#59615C',d:.34,e:.05,g:.4,wob:2,rim:3,sm:false,s:seed});const nl=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/nl,ny=-(b[0]-a[0])/nl,hw=i=>Math.max(.35,W*.5*Math.pow(1-i/(p.length-1),.85)),rb=p.map((q,i)=>[q[0]-nx*hw(i)*ws[i],q[1]-ny*hw(i)*ws[i]]).concat(p.map((q,i)=>[q[0]+nx*hw(i)*wz[i],q[1]+ny*hw(i)*wz[i]]).reverse());trace(c,rb);c.fillStyle='#17201B';c.fill();c.save();c.strokeStyle='rgba(250,252,244,.75)';c.lineWidth=Math.max(.7,W*.09);c.beginPath();rb.slice(0,p.length).forEach((q,i)=>i?c.lineTo(q[0]-.9,q[1]):c.moveTo(q[0]-.9,q[1]));c.stroke();c.restore();
if(!o.bare)for(const f of[.3,.55,.72]){const q=p[f*p.length|0],s=r()<.5?-1:1,l=Math.hypot(b[0]-a[0],b[1]-a[1])*(.18+r()*.2),z=jag(q,[q[0]+s*l,q[1]+l*(.2+r()*.6)],r,l*.35);trace(c,ribbon(z,t=>Math.max(.4,W*.3*(1-t))));c.fillStyle='#222C26';c.fill()}return p}
const RC={};function* rockG(c,x,y,w,h,seed,o={}){const id=[w,h,seed,o.f,o.flat,o.air,c._k.toFixed(2)].join(),P=30;if(!RC[id])RC[id]=yield* layerG(c._k,-P,-P-h*.1,w+P*2+w*.08,h*1.2+P*2,q=>rock0(q,0,0,w,h,seed,o));const a=RC[id];c.save();c.globalCompositeOperation='multiply';c.drawImage(a.cv,x+a.x,y+a.y,a.w,a.h);c.restore()}
function* rock0(c,x,y,w,h,seed,o){const r=rnd(seed),N=o.flat?26:18,top=[],bot=[];for(let i=0;i<=N;i++){const t=i/N,s=o.flat?0:Math.pow(Math.abs(t*2-1),3.2)*h*.2;top.push([x+w*t+(i&&i<N?(r()-.5)*w/N*.7:0),y+s+(r()-.5)*h*.045])}for(let i=N;i>=0;i--){const t=i/N;bot.push([x+w*t+(o.flat?0:(t<.5?1:-1)*w*.02),y+h-(o.flat?0:Math.pow(Math.abs(t*2-1),5)*h*.13)+(r()-.5)*h*(o.flat?.13:.03)])}
const all=top.concat(bot),lip=top.map((q,i)=>[q[0],q[1]+h*(.13+.1*Math.sin(i*1.7+seed)+r()*.09)]);
if(!o.flat&&!o.air){wash(c,[[x-w*.03,y+h*.97],[x+w*.4,y+h*.93],[x+w*1.05,y+h*.96],[x+w*1.08,y+h*1.03],[x+w*.5,y+h*1.07],[x,y+h*1.03]],{c1:'#5E7466',d:.3,e:.05,g:.15,wob:5,rim:7,s:seed});if(late())yield}
wash(c,all,{c1:'#A7ABA2',c2:'#C3C2B6',d:.55,e:.3,g:.42,wob:4,rim:4,sm:false,s:seed,sc:.9});if(late())yield;
wash(c,lip.concat(bot),{c1:'#747D79',c2:'#949A95',d:.62,e:.32,g:.5,wob:5,rim:4,sm:false,s:seed+5,sc:1.1});if(late())yield;
const n=o.f||4;for(let i=0;i<n;i++){const a=(i+r()*.4)/n,b=a+(.55+r()*.5)/n,m=lip[Math.min(N,a*N|0)],q=lip[Math.min(N,b*N|0)],yb=y+h*(.93);if(r()<.2)continue;wash(c,[m,[(m[0]+q[0])/2,m[1]+h*.12],q,[q[0]-w*.03*r(),yb-h*.25*r()],[m[0]+w*.03*r(),yb]],{c1:i%2?'#5C6A6B':'#7B7468',d:.33,e:.2,g:.4,wob:5,rim:4,sm:false,s:seed+i*3});if(late())yield}
c.save();trace(c,all);c.clip();for(let i=0;i<w*h/260;i++){c.fillStyle=r()<.5?'rgba(40,50,46,.2)':'rgba(255,255,250,.3)';const s=.5+r()*1.7;c.fillRect(x+r()*w,y+r()*h,s,s)}c.restore();return{top,lip}}
function layer(k,x,y,w,h,f){const cv=mk(w*k,h*k),c=cv.getContext('2d');c._k=k;c._d=1;c.scale(k,k);c.translate(-x,-y);f(c);return{cv,x,y,w,h}}
function* layerG(k,x,y,w,h,f){const cv=mk(w*k,h*k),c=cv.getContext('2d');c._k=k;c._d=1;c.scale(k,k);c.translate(-x,-y);yield* f(c);return{cv,x,y,w,h}}
function sprout(k,x,y,o){const r=rnd(o.s),H=o.h,lean=o.lean||0,n=o.n||5,pts=bez([x,y+o.cr*.16],[x+lean*.1-H*.1,y-H*.35],[x+lean*.9+H*.12,y-H*.55],[x+lean,y-H]),W=o.w||Math.max(5,H*.045);
const ck=layer(k,x-o.cr*.6,y-6,o.cr*1.2,o.cr+14,c=>crack(c,[x,y-3],[x+(r()-.5)*o.cr*.3,y+o.cr],o.cw||Math.max(7,H*.07),o.s)),sx=Math.min(...pts.map(p=>p[0]))-W*2,ex=Math.max(...pts.map(p=>p[0]))+W*2,st=layer(k,sx,y-H-8,ex-sx,H+o.cr*.2+12,c=>stem(c,pts,W,W*.36,{s:o.s}));
const lv=[];for(let i=0;i<n;i++){const f=.24+.7*(i/Math.max(1,n-1)),q=pts[Math.round(f*26)],sd=(i%2?1:-1)*(o.m||1),L=H*(.42-.2*Math.abs(f-.42))*(.85+r()*.3)*(o.ls||1);lv.push({f,x:q[0],y:q[1],a:i==n-1?-Math.PI/2+sd*.28:(sd>0?-.32-r()*.45:Math.PI+.32+r()*.45),L,s:o.s%50+i*2+1,p:i==n-1?2:(i%2?1:0),b:i==1&&n>3,fl:sd<0})}return{ck,st,lv,y,H,cr:o.cr}}
function growAt(c,P,cr,g){c.save();c.beginPath();c.rect(P.ck.x,P.ck.y,P.ck.w,P.ck.h*cr);c.clip();if(cr>0)c.drawImage(P.ck.cv,P.ck.x,P.ck.y,P.ck.w,P.ck.h);c.restore();if(g<=0)return;const top=P.st.y+P.st.h*(1-g);c.save();c.beginPath();c.rect(P.st.x-5,top,P.st.w+10,P.st.h);c.clip();c.drawImage(P.st.cv,P.st.x,P.st.y,P.st.w,P.st.h);c.restore();for(const l of P.lv){const s=ease((g-l.f*.86)/.24);leaf(c,l.x,l.y,l.a,l.L,{s:l.s,p:l.p,grow:s,bite:l.b,flip:l.fl})}}
function fit(host,W,H){let cv=host.querySelector('canvas');if(!cv){cv=document.createElement('canvas');host.appendChild(cv)}const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';const c=cv.getContext('2d');c._k=d;c._d=1;c.setTransform(d,0,0,d,0,0);return c}
/* the tied paper tag, still blank */
function tag(c,x,y,fx,fy,u,a){c.save();c.translate(x,y);c.strokeStyle='#5B4A33';c.lineWidth=1.3;c.beginPath();c.moveTo(fx-x,fy-y);c.quadraticCurveTo((fx-x)*.5+u*.3,(fy-y)*.4+u*.4,0,0);c.stroke();c.rotate(a);const w=-u*3.3,h=u*1.75,p=[[u*.55,-h*.22],[0,-h/2],[w,-h/2+1],[w+1,h/2],[0,h/2],[u*.55,h*.22]];c.save();c.translate(2,3);trace(c,p);c.fillStyle='rgba(31,58,44,.2)';c.fill();c.restore();trace(c,p);c.fillStyle='#FBF8E9';c.fill();c.strokeStyle='#8B7B55';c.lineWidth=1;c.stroke();c.beginPath();c.arc(0,0,Math.max(1.6,u*.17),0,7);c.fillStyle='#5B4A33';c.fill();c.strokeStyle='#6E7E74';c.lineWidth=1.2;c.setLineDash([u*.32,u*.22]);c.beginPath();c.moveTo(-u*.7,u*.28);c.lineTo(w+u*.5,u*.28);c.stroke();c.restore()}

let wall=null,raf=0,job=null,ask=null;
const SEED=[8,21,14,5,17,33,26,44];
function* build(W,H,n){
  while(!ready)yield;
  const k=Math.min(devicePixelRatio||1,2),ph=W<700,y=Math.round(H*.62),pad=Math.min(84,W*.085),gap=n>1?(W-2*pad)/(n-1):0;
  const spots=[];for(let i=0;i<n;i++){const r=rnd(i*13+5),x=W-pad-i*gap,tall=i%2?.74:1,h=Math.min(y-14,Math.max(ph?56:92,Math.min(ph?86:128,gap*1.2)))*tall*(.92+r()*.16),cr=(H-y)*(.62+r()*.2);
    spots.push({x,cr,P:sprout(k,x,y+3,{h,cr,cw:Math.max(8,Math.min(15,h*.12)),s:SEED[i%8]+(i>>3)*50,n:tall===1?4:3,lean:(r()-.5)*h*.24,ls:1.15,m:i%3===2?-1:1})});if(late())yield}
  const bg=yield* layerG(k,0,0,W,H,q=>rockG(q,-14,y,W+28,H-y+16,64,{flat:1,f:Math.max(4,Math.round(W/150))}));
  for(const q of spots)for(const l of q.P.lv){leafOf(l.L,{s:l.s,p:l.p,bite:l.b},k);if(late())yield}   /* the leaves too, so that growing one costs nothing */
  return {key:W+'/'+H+'/'+n,W,H,n,y,gap,spots,bg};
}
function art(host,s){
  cancelAnimationFrame(raf);ask=[host,s];
  const W=host.clientWidth,H=host.clientHeight;if(!W||!H)return;
  /* the wall is built in the background; until it stands the last drawing stays, in its new size */
  const key=W+'/'+H+'/'+s.total;
  if(!wall||wall.key!==key){
    if(!job||job.key!==key){if(job)job.run.off=true;for(const k in LC)delete LC[k];for(const k in RC)delete RC[k];
      job={key,run:turns(build(W,H,s.total),v=>{job=null;const fresh=!wall;wall=v;art(ask[0],Object.assign({},ask[1],{moved:-1}));const cv=fresh&&!calm.matches&&ask[0].querySelector('canvas');if(cv&&cv.animate)cv.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'})})}}
    const old=host.querySelector('canvas');if(old){old.style.width=W+'px';old.style.height=H+'px'}
    return}
  if(job){job.run.off=true;job=null}
  const c=fit(host,W,H),m=s.moved>=0&&s.done[s.moved]&&!calm.matches?s.moved:-1;
  const wasNow=m>=0&&s.done.slice(0,m).every(Boolean);           /* its crack was already open */
  const draw=t=>{                                                 /* seconds */
    c.clearRect(0,0,W,H);c.drawImage(wall.bg.cv,0,0,W,H);
    const u=Math.max(8,Math.min(13,wall.gap*.16));
    wall.spots.forEach((q,i)=>{
      if(s.done[i])growAt(c,q.P,i===m&&!wasNow?ease(t/.3):1,i===m?1-Math.pow(1-clamp((t-.3)/.95),1.5):1);
      else if(i===s.now){const open=m>=0&&wasNow?ease((t-.95)/.45):1;growAt(c,q.P,open,0);if(open<=0)hang(q,i,u)}
      else hang(q,i,u);
    });
  };
  function hang(q,i,u){const up=(i%2?2.5:3.7)*u;tag(c,Math.max(q.x-u*.2,u*3.3+6),wall.y-up,q.x+u*.9,wall.y+7,u,(i%2?.06:-.05))}
  if(m<0)return draw(9);
  const t0=performance.now();(function go(n){const t=Math.max(0,(n-t0)/1000);draw(t);if(t<1.42)raf=requestAnimationFrame(go);else draw(9)})(t0);
}
/* the six small signs are each drawn once, in the background, and then only copied */
const MK={},MW={};
function* markG(st,v,d){
  while(!ready)yield;
  const cv=mk(Math.round(46*d),Math.round(54*d)),c=cv.getContext('2d');c._k=d;c._d=1;c.setTransform(d,0,0,d,0,0);
  if(st==='done'){yield* rockG(c,3,24,40,27,v?9:5,{f:2});if(late())yield;if(v){crack(c,[26,24],[24,47],5,6,{bare:1});leaf(c,25,25,-2.1,27,{s:6,w:9,p:1,flip:1})}else{crack(c,[17,24],[19,47],5,8,{bare:1});leaf(c,18,25,-1,27,{s:3,w:9,p:0})}}
  else{yield* rockG(c,3,v?18:20,40,v?31:29,v?12:5,{f:2});if(st==='now'){if(late())yield;crack(c,[23,20],[25,46],6,8,{bare:1})}}
  return cv;
}
function need(st,v,d){
  const id=st+v+'/'+d;
  if(!MW[id]){MW[id]=[];turns(markG(st,v,d),z=>{MK[id]=z;const w=MW[id];delete MW[id];w.forEach(f=>f());
    for(const a of['no','now','done'])for(const b of[0,1]){const k=a+b+'/'+d;if(!MK[k]&&!MW[k])need(a,b,d)}})}
  return MW[id];
}
function mark(host,st,i){
  const v=i%2,d=Math.min(devicePixelRatio||1,2),id=st+v+'/'+d,c=fit(host,46,54);host._m=id;
  const put=()=>{const q=host._m===id&&host.isConnected&&host.querySelector('canvas');if(q){const g=q.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,q.width,q.height);g.drawImage(MK[id],0,0)}};
  if(MK[id])put();else need(st,v,d).push(put);
}
/* workbook: an open crack beside the answer; a sprig comes out of it once something was saved */
let WP=null;
function write(host,on){
  if(!ready){after.push(()=>write(host,on));return}
  if(host._on===on)return;const first=host._on===undefined;host._on=on;cancelAnimationFrame(host._r);
  const c=fit(host,64,150);WP=WP||sprout(c._k,32,70,{h:62,cr:74,cw:11,s:8,n:3,ls:1.15});
  const d=g=>{c.clearRect(0,0,64,150);growAt(c,WP,1,g)};
  if(!on||first||calm.matches)return d(on?1:0);
  const t0=performance.now()+250;(function go(n){const g=ease((n-t0)/1150);d(g);if(g<1)host._r=requestAnimationFrame(go)})(t0);
}
/* paper tooth for the ground */
turns(tables(),()=>{ready=1;const v=mk(256,256),c=v.getContext('2d'),im=c.createImageData(256,256);for(let i=0;i<65536;i++){im.data[i*4]=30;im.data[i*4+1]=60;im.data[i*4+2]=45;im.data[i*4+3]=Math.max(0,(GR[i]-.5)*34)}c.putImageData(im,0,0);document.documentElement.style.setProperty('--tooth','url('+v.toDataURL()+')');after.splice(0).forEach(f=>f())});
window.bwcBook={art,mark,write};
})();
