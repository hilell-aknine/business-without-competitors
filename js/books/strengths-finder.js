/* strengths-finder: one rough stone with a facet for every lesson. An open facet means a lesson that was done and nothing else. The mineral and the paint are ported from the brand book. */
(function () {
'use strict';
const GEM=function(){
// ---- the mineral: a convex stone, ray traced on the CPU. raw planes swallow light, cut planes let it in
const RT=new Float32Array(4096*3);{let s=7;for(let i=0;i<RT.length;i++){s=(s*16807)%2147483647;RT[i]=s/2147483647}}
const cell=(x,y,z)=>((x&15)|((y&15)<<4)|((z&15)<<8))*3;
function vn(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 const g=(a,b,c)=>RT[cell(X+a,Y+b,Z+c)],m=(a,b,t)=>a+(b-a)*t;
 return m(m(m(g(0,0,0),g(1,0,0),x),m(g(0,1,0),g(1,1,0),x),y),m(m(g(0,0,1),g(1,0,1),x),m(g(0,1,1),g(1,1,1),x),y),z)}
const VO=[0,0,0];
function voro(x,y,z){const X=Math.floor(x-.5),Y=Math.floor(y-.5),Z=Math.floor(z-.5);let b=9,b2=9,k=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let l=0;l<2;l++){const c=cell(X+i,Y+j,Z+l),dx=X+i+RT[c]-x,dy=Y+j+RT[c+1]-y,dz=Z+l+RT[c+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<b){b2=b;b=d;k=c}else if(d<b2)b2=d}VO[0]=k;VO[1]=b;VO[2]=b2}
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
const nz=(a)=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
const rot=(ax,ay,az=0)=>{const[a,b,c,d,e,f]=[Math.cos(ax),Math.sin(ax),Math.cos(ay),Math.sin(ay),Math.cos(az),Math.sin(az)];
 const mx=[1,0,0,0,a,-b,0,b,a],my=[c,0,d,0,1,0,-d,0,c],mz=[e,-f,0,f,e,0,0,0,1],mul=(p,q)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(p[i*3]*q[j]+p[i*3+1]*q[j+3]+p[i*3+2]*q[j+6]);return r};return mul(mz,mul(mx,my))};
const ap=(R,v)=>[R[0]*v[0]+R[1]*v[1]+R[2]*v[2],R[3]*v[0]+R[4]*v[1]+R[5]*v[2],R[6]*v[0]+R[7]*v[1]+R[8]*v[2]];
// cuts: [nx,ny,nz,d]; dims stretches the rough lump
function makeStone(seed,cuts,dims=[1,1,1],rough=30){const r=rng(seed),P=cuts.map(c=>[...nz(c.slice(0,3)),c[3]]);
 for(let i=0;i<rough;i++){const y=1-2*(i+.5)/rough,a=i*2.39996+r()*.7,q=Math.sqrt(1-y*y),n=nz([q*Math.cos(a)+(r()-.5)*.3,y+(r()-.5)*.3,q*Math.sin(a)+(r()-.5)*.3]);
  P.push([...n,Math.hypot(n[0]*dims[0],n[1]*dims[1],n[2]*dims[2])*(.86+r()*.24)])}
 const F=P.map((p,i)=>{let u=nz(Math.abs(p[1])<.9?[p[2],0,-p[0]]:[0,-p[2],p[1]]),v=[p[1]*u[2]-p[2]*u[1],p[2]*u[0]-p[0]*u[2],p[0]*u[1]-p[1]*u[0]],o=p.slice(0,3).map(q=>q*p[3]);
  let g=[[-5,-5],[5,-5],[5,5],[-5,5]].map(([a,b])=>o.map((q,k)=>q+a*u[k]+b*v[k]));
  P.forEach((c,j)=>{if(j==i||!g.length)return;const s=g.map(q=>q[0]*c[0]+q[1]*c[1]+q[2]*c[2]-c[3]),h=[];g.forEach((q,k)=>{const m=(k+1)%g.length;if(s[k]<=0)h.push(q);if(s[k]*s[m]<0){const t=s[k]/(s[k]-s[m]);h.push(q.map((e,w)=>e+(g[m][w]-e)*t))}});g=h});return g});
 const kp=P.map((p,i)=>i<cuts.length||F[i].length);const Q=P.filter((p,i)=>kp[i]),G=F.filter((p,i)=>kp[i]);return{n:Q.length,P:Float64Array.from(Q.flat()),F:G,cut:new Float32Array(Q.length),nc:cuts.length}}
const L=nz([.62,.66,.5]);
function env(x,y,z){ // a small photo studio: one hard window up on the right, pale walls, one dark card
 const k=x*L[0]+y*L[1]+z*L[2];let v=.34+.42*Math.max(0,y)+.2*Math.max(0,x);
 if(k>.86)v+=3.4;else if(k>.8)v+=1.1*(k-.8)/.06;
 if(x<-.25&&y>-.1&&y<.42)v*=.22;if(y<-.55)v=.62+.5*x;if(x<-.6&&y>.5)v+=1.5;
 return v}
let OR=0,OG=0,OB=0;
function trace(st,R,W,H,sc,cx,cy,opt={}){ // sc: pixels per unit
 const out=new Uint8ClampedArray(W*H*4),{P,n,cut}=st,hue=opt.sig||[.56,1.32,.2],cl=opt.clear||0,dens=opt.dens||1;
 const dx=-R[6],dy=-R[7],dz=-R[8],dn=new Float64Array(n);for(let i=0;i<n;i++)dn[i]=P[i*4]*dx+P[i*4+1]*dy+P[i*4+2]*dz;
 const lx=R[0]*L[0]+R[3]*L[1]+R[6]*L[2],ly=R[1]*L[0]+R[4]*L[1]+R[7]*L[2],lz=R[2]*L[0]+R[5]*L[1]+R[8]*L[2];
 for(let py=0;py<H;py++)for(let px=0;px<W;px++){const wx=(px+.5-cx)/sc,wy=-(py+.5-cy)/sc;
  const ox=R[0]*wx+R[3]*wy+R[6]*5,oy=R[1]*wx+R[4]*wy+R[7]*5,oz=R[2]*wx+R[5]*wy+R[8]*5;
  let t=-1e9,f=1e9,h=-1;for(let i=0;i<n;i++){const k=i*4,s=P[k+3]-(P[k]*ox+P[k+1]*oy+P[k+2]*oz),q=dn[i];if(q<0){const u=s/q;if(u>t){t=u;h=i}}else if(q>0){const u=s/q;if(u<f)f=u}else if(s<0){f=-1e9;break}}
  if(t>=f||h<0)continue;
  let x=ox+dx*t,y=oy+dy*t,z=oz+dz*t,k=h*4,e=1e9,ej=-1;
  for(let i=0;i<n;i++)if(i!=h){const m=i*4,g=P[m+3]-(P[m]*x+P[m+1]*y+P[m+2]*z);if(g<e){e=g;ej=i}}
  const thin=f-t;let pol=cut[h]>0;
  if(pol){if(cut[h]<1){const c=st.F[h];let a=1e9,b=-1e9;if(!st.W)st.W={};let w=st.W[h];if(!w){for(const q of c){const s=q[0]*.5+q[1]+q[2]*.3;a=Math.min(a,s);b=Math.max(b,s)}w=st.W[h]=[a,b]}
    const s=(x*.5+y+z*.3-w[0])/(w[1]-w[0]);if(1-s+(vn(x*9+3,y*9,z*9)-.5)*.12>cut[h]*1.12-.06)pol=false}
   if(pol&&cut[ej]<=0&&e<.05*(vn(x*17,y*17,z*17)-.32))pol=false}
  let r=0,g=0,b=0;
  if(!pol){ // the crust
   voro(x*5.2,y*5.2,z*5.2);const c=VO[0],ed=VO[2]-VO[1];voro(x*15+5,y*15,z*15);const c2=VO[0];
   if(thin<.1&&thin<.10*vn(x*6,y*6,z*6))continue;
   let nx=P[k]+(RT[c]-.5)*1.15+(RT[c2]-.5)*.6,ny=P[k+1]+(RT[c+1]-.5)*1.15+(RT[c2+1]-.5)*.6,nq=P[k+2]+(RT[c+2]-.5)*1.15+(RT[c2+2]-.5)*.6;const l=1/Math.hypot(nx,ny,nq);nx*=l;ny*=l;nq*=l;
   const d=Math.max(0,nx*lx+ny*ly+nq*lz),up=.5+.5*(R[3]*nx+R[4]*ny+R[5]*nq),s=Math.pow(Math.max(0,nx*(lx-dx)*.56+ny*(ly-dy)*.56+nq*(lz-dz)*.56),26);
   const m=vn(x*2.6+9,y*2.6,z*2.6)*.65+vn(x*6,y*6+4,z*6)*.35,w=Math.min(1,Math.max(0,(m-.4)*3.6)),fr=RT[c2]>.86?.35:0;
   let cr=.36+.28*w+fr*.45,cg=.27+.29*w+fr*.45,cb=.58+.17*w+fr*.45;const ir=Math.max(0,vn(x*4+20,y*4,z*4)-.68)*2.2;cr+=ir*.1;cb-=ir*.22;cg-=ir*.05;
   const li=.46+.36*up+.85*d,cv=ed<.05?.78:1;r=cr*li*cv+s*.55;g=cg*li*cv+s*.5;b=cb*li*cv+s*.6;
  }else{let nx=P[k],ny=P[k+1],nq=P[k+2],c=-dn[h],F0=.045+.955*Math.pow(1-c,5);
   let q=2*c,ax=dx+q*nx,ay=dy+q*ny,az=dz+q*nq;const ev=(a,b2,c2)=>env(R[0]*a+R[1]*b2+R[2]*c2,R[3]*a+R[4]*b2+R[5]*c2,R[6]*a+R[7]*b2+R[8]*c2);
   const rf=ev(ax,ay,az)*F0*1.5;r=rf;g=rf;b=rf*1.04;
   const et=1/1.6,ct=Math.sqrt(1-et*et*(1-c*c));let vx=et*dx+(et*c-ct)*nx,vy=et*dy+(et*c-ct)*ny,vz=et*dz+(et*c-ct)*nq,wt=1-F0,Tr=1,Tg=1,Tb=1;
   for(let B=0;B<5&&wt>.05;B++){let bt=1e9,bi=-1;for(let i=0;i<n;i++){const m=i*4,dd=P[m]*vx+P[m+1]*vy+P[m+2]*vz;if(dd>1e-6){const u=(P[m+3]-(P[m]*x+P[m+1]*y+P[m+2]*z))/dd;if(u<bt&&u>-1e-4){bt=u;bi=i}}}
    if(bi<0)break;bt=Math.max(bt,0);const mx=x+vx*bt*.5,my=y+vy*bt*.5,mz=z+vz*bt*.5;x+=vx*bt;y+=vy*bt;z+=vz*bt;
    const zone=dens*(.28+1.0*vn(mx*2.2+4,my*2.2+mx,mz*2.2)+(Math.sin((my*1.0+mx*.6)*21)>.72?.28:0))*(1-cl*.7);Tr*=Math.exp(-hue[0]*bt*zone);Tg*=Math.exp(-hue[1]*bt*zone);Tb*=Math.exp(-hue[2]*bt*zone);
    const m=bi*4,cc=vx*P[m]+vy*P[m+1]+vz*P[m+2],s2=2.56*(1-cc*cc);
    if(cut[bi]<=0){voro(x*2.7+7,y*2.7,z*2.7);const o=VO[0],sp=RT[o],lt=Math.max(0,P[m]*lx+P[m+1]*ly+P[m+2]*lz),v=RT[o+1],gl=(.1+.5*v*v+1.5*lt*lt+(sp>.72?1.9*(sp-.5):0))*wt*.8;r+=gl*Tr*1.02;g+=gl*Tg*1.0;b+=gl*Tb*1.25;wt*=.74;
     const tx=P[m]+(RT[o]-.5)*.8,ty=P[m+1]+(RT[o+1]-.5)*.8,tz=P[m+2]+(RT[o+2]-.5)*.8,l=1/Math.hypot(tx,ty,tz),c3=(vx*tx+vy*ty+vz*tz)*l*l;vx-=2*c3*tx;vy-=2*c3*ty;vz-=2*c3*tz;if(vx*P[m]+vy*P[m+1]+vz*P[m+2]>=-.02)break}
    else{let Fr=1;if(s2<1){const co=Math.sqrt(1-s2);Fr=.05+.95*Math.pow(1-co,5);const xx=1.6*vx+(co-1.6*cc)*P[m],yy=1.6*vy+(co-1.6*cc)*P[m+1],zz=1.6*vz+(co-1.6*cc)*P[m+2],v=ev(xx,yy,zz)*(1-Fr)*wt;r+=v*Tr;g+=v*Tg;b+=v*Tb}
     wt*=Fr;vx-=2*cc*P[m];vy-=2*cc*P[m+1];vz-=2*cc*P[m+2]}}
   r+=wt*Tr*.2;g+=wt*Tg*.12;b+=wt*Tb*.3;
   if(e<.007&&cut[ej]>0){r+=.5;g+=.46;b+=.55}
   const sm=vn(x*30,y*4,z*30);r+=sm*.02}
  const j=py*W*4+px*4,gr=(RT[((px*73+py*179)%4096)*3]-.5)*9;
  out[j]=255*(1-Math.exp(-r*1.55))+gr;out[j+1]=255*(1-Math.exp(-g*1.55))+gr;out[j+2]=255*(1-Math.exp(-b*1.55))+gr;out[j+3]=Math.min(1,thin*sc*.3)*255}
 return out}

const STONES={main:[23,[[.12,.3,.95,.72],[.8,.34,.5,.66],[.3,.9,.42,.92],[.52,-.42,.74,.68],[.75,-.75,.2,.86],[.12,-.72,.68,.93]],[.95,1.25,.9],20],
pip:[3,[[.3,.28,.92,.3]],[1,1,.42],9],
};
const made={};function getStone(k){return made[k]||(made[k]=makeStone(...STONES[k]))}
function shoot(j){const s=getStone(j.k);s.cut.fill(0);for(const i in j.cuts)s.cut[i]=j.cuts[i];return trace(s,rot(...j.R),j.w,j.h,j.sc,j.cx,j.cy,j.opt||{})}


return{shoot,getStone,rot,ap,RT,vn}};
const {shoot,getStone,rot,ap,RT,vn}=GEM(),INK='#2C2352';
const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=RT[(i*7+3)%RT.length]>.5?255:20;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=RT[(i*3+1)%RT.length]*22}x.putImageData(d,0,0);return c})();
const P=(c,p)=>{c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath()};
function light(c,p,a=.5,col='255,255,255',from,to){c.save();P(c,p);const g=c.createLinearGradient(...(from||p[0]),...(to||p[2]));g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},${a*.25})`);c.fillStyle=g;c.fill();c.clip();c.globalAlpha=.8;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(-9,-9,1300,800);c.restore()}
const VI='107,53,216';
function spill(c,p,a=.6,from,to){c.save();c.globalCompositeOperation='multiply';light(c,p,a,VI,from,to);c.restore();const m=p.map(([x,y])=>[(x*2+p[0][0])/3+6,(y*2+p[0][1])/3+3]);light(c,m,a*.55,'214,190,255',from,to)}
function shade(c,x,y,rx,ry,a=.4,t=-.12){c.save();c.translate(x,y);c.rotate(t);c.scale(rx,ry);const g=c.createRadialGradient(0,0,.1,0,0,1);g.addColorStop(0,`rgba(30,20,66,${a})`);g.addColorStop(.6,`rgba(30,20,66,${a*.55})`);g.addColorStop(1,'rgba(30,20,66,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}
function pen(c,p,w=3,close=0,part=1,seed=1){const q=close?[...p,p[0]]:p,L=[];let tot=0;for(let i=1;i<q.length;i++)tot+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);let go=tot*part,s=0;c.save();c.fillStyle=INK;
 for(let i=1;i<q.length&&go>0;i++){const[x,y]=q[i-1],dx=q[i][0]-x,dy=q[i][1]-y,l=Math.hypot(dx,dy)||1,m=Math.min(l,go);go-=l;for(let k=0;k<m;k+=.7){s+=.7;const j=(vn(s*.05+seed,seed,1)-.5)*3,r=w*(.34+.4*vn(s*.09,seed+3,2));c.beginPath();c.arc(x+dx*k/l-dy/l*j,y+dy*k/l+dx/l*j,r,0,7);c.fill()}}c.restore()}
const face=(o,i,g=0)=>{const R=rot(...o.R),q=getStone(o.k).F[i].map(v=>{const p=ap(R,v);return[o.x+p[0]*o.sc,o.y-p[1]*o.sc]});if(!g)return q;const m=mid(q);return q.map(([x,y])=>[m[0]+(x-m[0])*g,m[1]+(y-m[1])*g])};
const mid=q=>[q.reduce((a,b)=>a+b[0],0)/q.length,q.reduce((a,b)=>a+b[1],0)/q.length];
/* ---------- this page ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)'),dpr=()=>Math.min(1.5,Math.max(1,window.devicePixelRatio||1)),ea=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
/* the stone is carved off the main thread; without a worker it is carved smaller, one at a time */
let crew=null,seq=0;const wait={},shelf=new Map();
try{const u=URL.createObjectURL(new Blob(['const G=('+GEM+')();onmessage=e=>{const o=G.shoot(e.data);postMessage({id:e.data.id,o},[o.buffer])}'],{type:'text/javascript'}));
  crew=new Worker(u);crew.onmessage=e=>{const f=wait[e.data.id];delete wait[e.data.id];f&&f(e.data.o)};
  crew.onerror=()=>{crew=null;for(const id in wait){const f=wait[id];delete wait[id];f(null)}}}catch(e){crew=null}
const cloth=(o,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(o,w,h),0,0);return c};
function carve(cuts,sc,q){
  const w=Math.round(sc*2.9*q),key=JSON.stringify(cuts)+w;if(shelf.has(key)){const v=shelf.get(key);shelf.delete(key);shelf.set(key,v);return v}
  const job=w=>({k:'main',R:POSE,cuts,w,h:w,sc:w/2.9,cx:w/2,cy:w/2}),slow=()=>new Promise(r=>setTimeout(()=>{const s=Math.min(w,260);r(cloth(shoot(job(s)),s,s))},30));
  const p=crew?new Promise(r=>{const id=++seq;wait[id]=o=>r(o?cloth(o,w,w):slow());crew.postMessage({...job(w),id})}):slow();
  shelf.set(key,p);if(shelf.size>10)shelf.delete(shelf.keys().next().value);return p}
/* one facet a lesson. with many lessons several share a facet, and the raw side always stays */
const POSE=[-.12,.11,0];
const facets=n=>Math.min(n,6),facetOf=(i,n)=>Math.floor(i*facets(n)/n);
function cutsOf(done){const n=done.length,m=facets(n),all=Array(m).fill(0),on=Array(m).fill(0),c={};done.forEach((d,i)=>{const f=facetOf(i,n);all[f]++;if(d)on[f]++});on.forEach((v,f)=>{if(v)c[f]=+(v/all[f]).toFixed(2)});return c}
let turn=0,raf=0,shown=null;
async function art(host,s){
  cancelAnimationFrame(raf);const me=++turn,W=host.clientWidth,H=host.clientHeight,n=s.total;if(W<150||H<100||!n)return;
  const k=Math.min(W/392,H/338),d=dpr(),X=(W-392*k)/2+8*k,Y=(H-338*k)/2,o={k:'main',x:196,y:160,sc:118,R:POSE},cuts=cutsOf(s.done),px=o.sc*k*d,num=s.done.filter(Boolean).length;
  let cv=host.querySelector('canvas');if(!cv){cv=document.createElement('canvas');host.appendChild(cv)}
  const size=()=>{const w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
  const B=o.sc*1.45,put=(c,im)=>c.drawImage(im,o.x-B,o.y-B,2*B,2*B);
  const scene=(lit,body)=>{size();const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(k*d,0,0,k*d,X*d,Y*d);
    light(c,[[380,44],[312,4],[190,110],[270,220]],.85,'255,255,255',[346,24],[230,160]);shade(c,188,313,122,17,.42);
    if(lit>.02){const e=Math.min(1,.45+lit*.55);spill(c,[[150,206],[150-154*e,206+42*e],[150-122*e,206+112*e],[132,300]],.3+.4*lit,[150,206],[8,302])}
    body(c)};
  const ring=(c,i,part)=>{if(i>=0)pen(c,face(o,facetOf(i,n),.95),4,1,part)};
  const still=im=>scene(num/n,c=>{put(c,im);ring(c,s.now,1)});
  const old=shown&&shown.px===px?shown:null,m=s.moved,play=m>=0&&old&&!calm.matches;
  if(!old)still(await carve(cuts,px,.3));
  else if(play)scene(old.num/n,c=>{put(c,old.im);ring(c,m,1)});
  if(me!==turn)return;
  const im=await carve(cuts,px,1);if(me!==turn)return;
  const rest=()=>{still(im);shown={px,im,num};
    /* the facet most likely to open next is carved ahead of time */
    if(s.now>=0){const nx=s.done.slice();nx[s.now]=true;setTimeout(()=>{if(me===turn)carve(cutsOf(nx),px,1)},500)}};
  if(!play){rest();return}
  shown={px,im,num};
  const add=s.done[m],F=face(o,facetOf(m,n)),ys=F.map(p=>p[1]),a=Math.min(...ys)-26,b=Math.max(...ys)+26,t0=performance.now();
  (function go(now){const t=Math.max(0,(now-t0)/1000);if(t>=1.4){rest();return}
    const w=ea(t/.85),y=add?a+(b-a)*w:b-(b-a)*w,g=ea((t-.6)/.6);
    scene((old.num+(num-old.num)*g)/n,c=>{put(c,add?old.im:im);
      /* the wipe goes down the facet with a torn edge */
      c.save();c.beginPath();c.moveTo(-10,-40);c.lineTo(410,-40);for(let x=410;x>=-10;x-=7)c.lineTo(x,y+(x-196)*.22+(vn(x*.09,3,1)-.5)*17);c.closePath();c.clip();put(c,add?im:old.im);c.restore();
      if(w<.98)ring(c,m,1);else ring(c,s.now,ea((t-.85)/.5))});
    raf=requestAnimationFrame(go)})(t0);
}

/* ---------- small signs: crust, crust with an ink line, open facet ---------- */
const chips={};
function chip(st){if(chips[st])return chips[st];const w=112,sc=43,o={k:'pip',x:56,y:56,sc,R:[0,0,0]},c=cloth(shoot({k:'pip',R:o.R,cuts:st==='done'?{0:1}:{},w,h:w,sc,cx:56,cy:56}),w,w);
  if(st==='now')pen(c.getContext('2d'),face(o,0,.96),6,1);return chips[st]=c}
function sign(host,st){const s=chip(st),c=document.createElement('canvas');c.width=c.height=112;c.getContext('2d').drawImage(s,0,0);host.replaceChildren(c)}
window.bwcBook={art,mark(host,st){sign(host,st)},write(host,on){sign(host,on?'done':'no')}};
})();
