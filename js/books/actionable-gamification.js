/* actionable-gamification: an eight-sided toy. Every lesson finished drops its own wedge into the tray, the tray leans to
   its heavy side and turns by eighths, so the next empty socket faces the reader and the player who holds the next brick. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BOX=[27,20,100],WH=[250,250,255],SKY=[79,180,242],BK=[24,19,66],YE=[255,210,63],TR=[52,42,160],cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(c,a=1)=>`rgba(${c.map(v=>Math.round(cl(v,0,255))).join()},${a})`;
class Iso{constructor(g,cx,cy,u){Object.assign(this,{g,cx,cy,u,tx:0,ty:0})}
 p(x,y,z=0){z+=x*this.tx+y*this.ty;return[this.cx+(x-y)*.866*this.u,this.cy+((x+y)*.5-z)*this.u]}
 path(P){const g=this.g;g.beginPath();P.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()}
 prism(poly,z0,z1,c,{pin=0,shine=1,a=1}={}){const g=this.g,n=poly.length,dark=c[0]+c[1]+c[2]<160,hi=dark?[120,120,220]:[255,255,255];g.save();g.globalAlpha=a;g.lineJoin='round';const r=Math.max(1.2,this.u*.035);
  const F=[];for(let i=0;i<n;i++){const A=poly[i],B=poly[(i+1)%n],nx=B[1]-A[1],ny=A[0]-B[0],L=Math.hypot(nx,ny)||1;if((nx+ny)/L>.02)F.push([A,B,nx/L,ny/L])}
  for(const[A,B,nx,ny]of F){const q=[this.p(...A,z0),this.p(...B,z0),this.p(...B,z1),this.p(...A,z1)],lt=cl(.62+.36*(ny-nx)*.8,.3,1),base=dark?mix(c,hi,.2+lt*.3):mix(mix(c,BOX,.62),c,lt);
   const top=(q[2][1]+q[3][1])/2,bot=(q[0][1]+q[1][1])/2,ex=q[2][0]-q[3][0],ey=q[2][1]-q[3][1],el=Math.hypot(ex,ey)||1,dh=(bot-top)*Math.abs(ex)/el||.01,sg=ex<0?-1:1,G=g.createLinearGradient(q[3][0],q[3][1],q[3][0]-ey/el*sg*dh,q[3][1]+ex/el*sg*dh);G.addColorStop(0,css(mix(base,hi,dark?.34:.28)));G.addColorStop(.12,css(base));G.addColorStop(.75,css(mix(base,BOX,.12)));G.addColorStop(1,css(mix(base,BOX,.34)));
   this.path(q);g.fillStyle=G;g.fill();g.strokeStyle=G;g.lineWidth=r;g.stroke();if(dark){g.beginPath();g.moveTo(...q[3]);g.lineTo(...q[2]);g.strokeStyle=css([176,168,255],.9);g.lineWidth=Math.max(1.2,r*.7);g.lineCap='round';g.stroke()}
   const w=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),h=Math.abs(top-bot);if(shine&&w>12&&h>12){const s=(t,k)=>{const x=q[0][0]+(q[1][0]-q[0][0])*t,yb=q[0][1]+(q[1][1]-q[0][1])*t,yt=q[3][1]+(q[2][1]-q[3][1])*t;return[x,yb+(yt-yb)*k]};const e=Math.min(.12,5/w+.04);g.fillStyle=css([255,255,255],(dark?.3:.62)*(ny>nx?1:.45));this.path([s(e,.86),s(e+Math.min(.09,6/w+.02),.86),s(e+Math.min(.09,6/w+.02),.3),s(e,.22)]);g.fill()}}
  const T=poly.map(q=>this.p(...q,z1)),ys=T.map(q=>q[1]),xs=T.map(q=>q[0]),y0=Math.min(...ys),y1=Math.max(...ys),x0=Math.min(...xs),x1=Math.max(...xs),tc=dark?mix(c,hi,.46):mix(c,[255,255,255],.3),G=g.createLinearGradient(x0,y0,x1,y1);G.addColorStop(0,css(mix(tc,hi,dark?.38:.55)));G.addColorStop(.42,css(tc));G.addColorStop(1,css(mix(tc,c,.8)));
  this.path(T);g.fillStyle=G;g.fill();g.strokeStyle=dark?css([176,168,255],.95):G;g.lineWidth=dark?Math.max(1.2,r*.7):r;g.stroke();
  const mx=T.reduce((s,q)=>s+q[0],0)/n,my=T.reduce((s,q)=>s+q[1],0)/n,k=1-Math.min(.2,5/Math.max(10,x1-x0)+.03);this.path(T.map(q=>[mx+(q[0]-mx)*k,my+(q[1]-my)*k]));g.strokeStyle=dark?css(YE,.95):css([255,255,255],.75);g.lineWidth=dark?Math.max(1.5,r*.8):Math.max(.8,r*.45);g.stroke();
  if(shine&&x1-x0>26){g.save();this.path(T);g.clip();g.fillStyle=css([255,255,255],dark?.13:.3);g.beginPath();const w=x1-x0;g.moveTo(x0+w*.22,y0-2);g.lineTo(x0+w*.42,y0-2);g.lineTo(x0+w*.2,y1+2);g.lineTo(x0,y1+2);g.fill();g.restore()}
  g.restore();if(pin){const m=poly.reduce((s,q)=>[s[0]+q[0]/n,s[1]+q[1]/n],[0,0]);this.oct(m[0],m[1],pin,z1,z1+pin*.45,c,{shine:0,a})}}
 box(x,y,z,w,d,h,c,o){this.prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,z+h,c,o)}
 oct(x,y,r,z0,z1,c,o){this.prism(Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return[x+Math.cos(a)*r,y+Math.sin(a)*r]}),z0,z1,c,o)}
 shadow(P,a=.35){this.g.save();this.g.fillStyle=`rgba(7,4,34,${a})`;this.g.filter=`blur(${this.u*.06}px)`;this.path(P.map(q=>this.p(q[0]+.1,q[1]+.1,0)));this.g.fill();this.g.restore()}
 /* a playing piece: jointed, cut from eight-sided parts, same light and shine as the wedges. rings of eight points make one part */
 solid(R,c,{gl=1}={}){const g=this.g,m=R.flat().reduce((s,q)=>s.map((v,i)=>v+q[i]),[0,0,0]).map(v=>v/R.length/8),F=[],n=R.length,col=typeof c=='function'?c:()=>c;
  const add=(P,j,i)=>{const o=[0,1,2].map(k=>P.reduce((s,q)=>s+q[k],0)/P.length),a=P[2].map((v,k)=>v-P[0][k]),b=P[P.length>4?5:3].map((v,k)=>v-P[1][k]);let N=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const L=Math.hypot(...N)||1,sg=N.reduce((s,v,k)=>s+v*(o[k]-m[k]),0)<0?-1:1;N=N.map(v=>v/L*sg);if(N[0]+N[1]+N[2]>.01)F.push({P,j,i,N,d:o[0]+o[1]+o[2]})};
  for(let j=0;j<n-1;j++)for(let i=0;i<8;i++)add([R[j][i],R[j][(i+1)%8],R[j+1][(i+1)%8],R[j+1][i]],j,i);add(R[0],-1,0);add(R[n-1],n-1,0);F.sort((a,b)=>a.d-b.d);
  let best=null,bv=0;g.save();g.lineJoin='round';for(const f of F){const k=col(f.j,f.i),[nx,ny,nz]=f.N,dark=k[0]+k[1]+k[2]<160,hi=dark?[120,120,220]:[255,255,255],lt=cl(.62+.29*(ny-nx),.3,1),side=dark?mix(k,hi,.05+lt*.14):mix(mix(k,BOX,.55),k,lt),t=mix(side,nz>0?mix(k,hi,dark?.34:.42):mix(k,BOX,.6),Math.abs(nz)**1.3),Q=f.P.map(q=>this.p(...q)),ys=Q.map(q=>q[1]),y0=Math.min(...ys),y1=Math.max(...ys),G=g.createLinearGradient(0,y0,0,y1+.01);G.addColorStop(0,css(mix(t,hi,dark?.1:.2)));G.addColorStop(1,css(mix(t,BOX,.1)));this.path(Q);g.fillStyle=G;g.fill();g.strokeStyle=G;g.lineWidth=.7;g.stroke();
   const v=ny*.8+nz*.35-nx*.1,A=Math.hypot(Q[2][0]-Q[0][0],Q[2][1]-Q[0][1]);if(f.P.length==4&&v>.3&&v*A>bv){bv=v*A;best=[Q,dark]}}
  if(gl&&best){const[q,dk]=best,at=(u,v)=>[0,1].map(k=>(q[0][k]*(1-u)+q[1][k]*u)*(1-v)+(q[3][k]*(1-u)+q[2][k]*u)*v);this.path([at(.24,.14),at(.5,.14),at(.5,.84),at(.24,.92)]);g.fillStyle=css([255,255,255],(dk?.4:.72)*gl);g.fill()}g.restore()}
 limb(A,B,r,r2,c,o){const d=B.map((v,i)=>v-A[i]),L=Math.hypot(...d)||1,a=d.map(v=>v/L),h=Math.abs(a[2])>.8?[1,0,0]:[0,0,1],X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];let U=X(a,h);const l=Math.hypot(...U);U=U.map(v=>v/l);const V=X(a,U),R=(t,r)=>Array.from({length:8},(_,i)=>{const w=(i+.5)*Math.PI/4;return[0,1,2].map(k=>A[k]+a[k]*t+(U[k]*Math.cos(w)+V[k]*Math.sin(w))*r)});this.solid([R(-r*.55,r*.55),R(0,r),R(L,r2),R(L+r2*.55,r2*.55)],c,o)}
 /* face: degrees or x / y. A,B hands and fa,fb feet: [forward,outward,up]. A is the side that is nearer when it faces x */
 man(x,y,z,s=1,c=SKY,{face='y',arm=0,hold,A,B,fa=[.02,.1,0],fb=[.02,.1,0],lean=[0,0],hip=.43,look=0,nod=0,mood='glad',hair=BK,cut=0,skin=[255,214,180],legs,cast=1}={}){const T=(face=='x'?0:face=='y'?90:face)*Math.PI/180,g=this.g,parts=[],mk=t=>{const C=Math.cos(t),N=Math.sin(t);return(f,o,h)=>[x+s*(f*C-o*N),y+s*(f*N+o*C),z+s*h]},W=mk(T),put=(P,f,b=0)=>parts.push([P[0]+P[1]+P[2]+b*s,f]),mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
  const H=hold&&(hold.c?hold:{c:hold}),hs=H?H.s||.36:0,ha=H?H.at||[.36,0,.5+arm*.3]:0;if(H){A=A||[ha[0]-.02,ha[1]+hs/2+.05,ha[2]];B=B||[ha[0]-.02,hs/2+.05-ha[1],ha[2]]}A=A||[.08,.33,.45];B=B||[.08,.33,.45];legs=legs||(c==WH?[112,100,205]:mix(c,BOX,.5));const hem=mix(c,BOX,.3);
  if(cast){g.save();g.fillStyle='rgba(7,4,34,.34)';this.path(Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return this.p(x+(.07+Math.cos(a)*.31)*s,y+(.03+Math.sin(a)*.31)*s,z)}));g.fill();g.restore()}
  const ik=(a,b,l,po)=>{const d=b.map((v,i)=>v-a[i]);let D=Math.hypot(...d)||.01;if(D>l*1.98){b=a.map((v,i)=>v+d[i]/D*l*1.98);D=l*1.98}const u=b.map((v,i)=>(v-a[i])/D),k=po.reduce((q,v,i)=>q+v*u[i],0),w=po.map((v,i)=>v-u[i]*k),m=Math.hypot(...w)||1,h=Math.sqrt(Math.max(0,l*l-D*D/4));return[mid(a,b).map((v,i)=>v+w[i]/m*h),b]};
  const w3=(L,r,k)=>this.limb(W(...L[0]),W(...L[1]),r*s,(L[2]||r)*s,k),up=hip+.38,E=[];
  for(const[o,hand,foot]of[[1,A,fa],[-1,B,fb]]){const hp=[0,o*.1,hip],an=[foot[0],o*foot[1],foot[2]+.09],[kn,a2]=ik(hp,an,.2,[1,o*.15,.2]);
   put(W(...mid(hp,kn)),()=>w3([hp,kn],.098,legs),-.06);put(W(...mid(kn,a2)),()=>w3([kn,a2,.075],.088,legs));const sf=[a2[0]-.03,a2[1],a2[2]-.03],st=[a2[0]+.12,a2[1]+o*.015,a2[2]-.035];put(W(...mid(sf,st)),()=>w3([sf,st,.07],.075,[238,236,252]),.01);
   const sh=[lean[0]*.95,lean[1]+o*.235,up-.02],tg=[hand[0],o*hand[1],hand[2]],[el,h2]=ik(sh,tg,.245,[-.5,o*.8,-.7]),dl=Math.hypot(...h2.map((v,i)=>v-el[i])),e=h2.map((v,i)=>(v-el[i])/dl),cu=el.map((v,i)=>v+e[i]*dl*.72),fi=h2.map((v,i)=>v+e[i]*.05);
   put(W(...mid(sh,el)),()=>w3([sh,el,.072],.088,c));put(W(...mid(el,cu)),()=>w3([el,cu,.074],.07,c),.02);put(W(...h2),()=>{w3([cu,h2,.066],.05,skin);w3([h2,fi,.05],.07,skin);w3([h2,[h2[0]+e[0]*.03,h2[1]-o*.075,h2[2]+.05]],.028,skin)},.05)}
  /* eight-sided ring round a centre: flat half-widths forward and across, k = how wide the flats are */
  const ring=(w,f,o,h,a,b,k)=>[[a,-k*b],[a,k*b],[k*a,b],[-k*a,b],[-a,k*b],[-a,-k*b],[-k*a,-b],[k*a,-b]].map(q=>w(f+q[0],o+q[1],h));
  const tr=[[-.06,.13,.17],[0,.17,.205],[.09,.165,.2],[.33,.15,.235],[.42,.09,.13]].map(([h,a,b])=>{const t=cl(h/.4);return ring(W,lean[0]*t,lean[1]*t,hip+h,a,b,.5)});put(W(lean[0]/2,lean[1]/2,hip+.2),()=>this.solid(tr,(j)=>j<2?hem:c));
  const hw=mk(T+look*Math.PI/180),bx=lean[0]*1.25,by=lean[1]*1.25,hz=up+.33,cs=Math.cos(T)*bx-Math.sin(T)*by,sn=Math.sin(T)*bx+Math.cos(T)*by,h=(f,o,v)=>{const q=hw(f+nod*v,o,hz+v-nod*f);return[q[0]+cs*s,q[1]+sn*s,q[2]]},HR=(v,a,b=a,k=.56)=>ring(h,0,0,v,a,b,k),hd=mix(hair,BOX,.15);
  put(h(0,0,0),()=>{this.limb(W(lean[0]*.95,lean[1]*.95,up-.02),h(0,0,-.2),.085*s,.08*s,mix(c,[255,255,255],.55),{gl:0});
   const L=[];const ad=(P,f)=>L.push([P[0]+P[1]+P[2],f]);ad(h(0,0,0),()=>this.solid([HR(-.23,.13),HR(-.15,.215),HR(-.02,.23),HR(.12,.238),HR(.16,.22)],(j,i)=>j>0&&i>2&&i<6||j>1&&(i==2||i==6)?hair:skin,{gl:.55}));
   for(const o of[1,-1])ad(h(-.03,o*.25,-.02),()=>this.limb(h(-.03,o*.22,-.03),h(-.03,o*.25,-.02),.055*s,.045*s,skin,{gl:0}));
   if(cut==1){ad(h(-.27,0,.16),()=>this.limb(h(-.24,0,.17),h(-.33,0,.2),.1*s,.09*s,hair))}
   L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
   const n=h(1,0,0).map((v,i)=>v-h(0,0,0)[i]);if(n[0]+n[1]+n[2]>.12*s){const sp=(P,k)=>{this.path(P.map(q=>this.p(...h(.232,q[0],q[1]))));g.fillStyle=k;g.fill()},ey=mood=='wow'||mood=='fear'?.052:.04;for(const o of[1,-1]){sp([[-.014,-ey],[.014,-ey],[.026,-ey*.4],[.026,ey*.4],[.014,ey],[-.014,ey],[-.026,ey*.4],[-.026,-ey*.4]].map(q=>[o*.082+q[0],q[1]+.005]),'#1B1464');const a=mood=='fear'?.022:mood=='strain'?-.022:0;sp([[o*.045,.075+a],[o*.125,.075-a],[o*.125,.093-a],[o*.045,.093+a]],css(hd))}
    sp(mood=='glad'?[[-.065,-.092],[.065,-.092],[.035,-.135],[-.035,-.135]]:mood=='flat'?[[-.045,-.115],[.045,-.115],[.045,-.13],[-.045,-.13]]:mood=='strain'?[[-.05,-.1],[.05,-.1],[.05,-.128],[-.05,-.128]]:[[-.022,-.085],[.022,-.085],[.035,-.11],[.022,-.142],[-.022,-.142],[-.035,-.11]],mood=='glad'?'#7A2A4A':'#5A2350')}
   if(n[0]+n[1]>-.5*s)this.limb(h(.23,0,-.045),h(.265,0,-.05),.034*s,.028*s,mix(skin,[240,150,120],.25),{gl:0});
   /* hair: one moulded shell with a lit rim, and a swept lock or a bun */
   const top=HR(.29,.155),sh=[HR(.1,.24),HR(.19,.236),top];this.solid(sh,hair);this.path(top.map(q=>this.p(...q)));g.strokeStyle=css(hair==BK?[150,142,235]:[255,255,255],.7);g.lineWidth=Math.max(.7,this.u*s*.012);g.stroke();
   if(cut!=1&&n[0]+n[1]>-.6*s)this.limb(h(.2,-.15,.125),h(.2,.12,.215),.05*s,.085*s,hair,{gl:.8})},.03);
  if(H){const q=W(...ha),k=hs*s;put(q,()=>this.box(q[0]-k/2,q[1]-k/2,q[2]-k/2,k,k,k,H.c,{pin:k*.24}),H.b||0)}
  parts.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]())}
}
const DR=[WH,WH,SKY,BK,BK,BK,SKY,WH].map(c=>[0,0,c]);
const ang=i=>(225-45*i)*Math.PI/180;
function tilt(I,H,rot,k=.05){let x=0,y=0;H.forEach((h,i)=>{const a=ang(i)+rot;x+=Math.cos(a)*h;y+=Math.sin(a)*h});I.tx=cl(-x*k,-.2,.2);I.ty=cl(-y*k,-.2,.2)}
function wheel(I,H,{rot=0,R=1.55,drop=[],pin=1,base=1,empty=1}={}){const g=I.g,sv=[I.tx,I.ty];
 I.tx=I.ty=0;if(base){I.shadow(Array.from({length:8},(_,i)=>[Math.cos(i*.7854+.39)*1.9,Math.sin(i*.7854+.39)*1.9]),.4);I.oct(0,0,.62,0,.16,TR);I.oct(0,0,.3,.16,.5,[210,206,245])}[I.tx,I.ty]=sv;
 const Z=.5;I.prism(Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4+rot%(Math.PI/4);return[Math.cos(a)*R*1.09,Math.sin(a)*R*1.09]}),Z,Z+.16,TR,{shine:0});
 const w=H.map((h,i)=>({h,i,a:ang(i)+rot})).sort((a,b)=>(Math.cos(a.a)+Math.sin(a.a))-(Math.cos(b.a)+Math.sin(b.a)));let pinned=0;const P=()=>{pinned=1;if(!pin){I.path(Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return I.p(Math.cos(a)*.3,Math.sin(a)*.3,Z+.165)}));g.fillStyle='#120C4A';g.fill();g.strokeStyle='rgba(170,162,255,.7)';g.lineWidth=1.6;g.stroke()}else I.oct(0,0,.3,Z+.16,Z+.16+(pin===1?.95:pin),pin===1?YE:YE,{})};
 for(const{h,i,a}of w){if(!pinned&&Math.cos(a)+Math.sin(a)>-.3)P();const d=drop[i]||0,h8=Math.PI/8,q=(r,o)=>[Math.cos(a+o)*r,Math.sin(a+o)*r],m=.045,poly=[q(.42,-h8*.72),q(R-m,-h8*.93),q(R-m,h8*.93),q(.42,h8*.72)];
  if(h>0){for(let k=0;k<h;k++)I.prism(poly,Z+.16+k*.34+d,Z+.16+(k+1)*.34-.02+d,DR[i][2],{shine:k==h-1||k==0})}
  else if(empty){const T=poly.map(p=>I.p(...p,Z+.165));I.path(T);g.fillStyle='#120C4A';g.fill();g.strokeStyle='rgba(170,162,255,.7)';g.lineWidth=1.6;g.stroke()}}if(!pinned)P()}
function size(cv,cap=2){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,cap);const w=cv.offsetWidth,h=cv.offsetHeight;cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.w=w;g.h=h;return g}
const snap=p=>{p=cl(p);return p<.72?1-Math.pow(1-p/.72,3)*1:1+Math.sin((p-.72)/.28*Math.PI)*.05*(1-p)*4};/* arrives, overshoots once, locks */
  let raf = 0;
  /* which of the eight sides belong to lesson i: up to eight lessons share the sides out, more than that build upwards */
  const sides = (i, n) => {
    if (n > 8) return [i % 8];
    const a = Math.floor(i * 8 / n), b = Math.floor((i + 1) * 8 / n);
    return Array.from({ length: b - a }, (_, k) => a + k);
  };
  const heights = s => { const H = Array(8).fill(0); s.done.forEach((d, i) => { if (d) sides(i, s.total).forEach(k => { H[k] += s.total > 8 ? 1 : 2; }); }); return H; };
  const front = k => Math.PI / 4 - ang(k), TURN = 2 * Math.PI;
  const lean = (H, rot) => { const J = {}; tilt(J, H, rot, .035); return [J.tx, J.ty]; };

  function art(host, s) {
    cancelAnimationFrame(raf);
    if (!host.clientWidth || !host.clientHeight) return;
    let c = host.querySelector('canvas');
    if (!c) { c = document.createElement('canvas'); host.appendChild(c); }
    const g = size(c), wide = g.w > 860, go = s.moved >= 0 && s.done[s.moved] && !calm;
    const H1 = heights(s), H0 = go ? heights({ ...s, done: s.done.map((d, i) => d && i !== s.moved) }) : H1;
    const next = s.now < 0 ? 0 : sides(s.now, s.total)[0], r1 = front(next);
    const cx = g.w * (wide ? .25 : .43), cy = g.h * (wide ? .5 : .5), u = wide ? Math.min(g.h * .235, g.w * .085) : Math.min(g.h * .235, g.w * .16);
    function draw(H, rot, T, drop, take) {
      g.clearRect(0, 0, g.w, g.h);
      const I = new Iso(g, cx, cy, u);
      [I.tx, I.ty] = T;
      wheel(I, H, { rot, drop, pin: H.some(Boolean) ? .42 : 0 });
      const J = new Iso(g, cx + u * (wide ? 2.75 : 2.05), cy + u * (wide ? 1.55 : 1.4), u * (wide ? 1.25 : 1.2));
      J.man(0, 0, 0, 1, SKY, s.now < 0 && take === 1 ? { face: 60 } : take < .06 ? { face: 105, look: 20, mood: 'wow', lean: [.08, 0], A: [.42, .24, .86], B: [.36, .28, .7] } : { face: 72, look: -10, mood: take < 1 ? 'wow' : 'glad', hold: { c: WH, at: [.36, 0, .74 + (1 - take) * .5], s: .36 * (take < 1 ? Math.max(.02, take) : 1) } });
    }
    if (!go) { draw(H1, r1, lean(H1, r1), [], 1); return; }
    const mine = sides(s.moved, s.total), r0 = front(mine[0]), gap = r1 - r0, dr = gap - TURN * Math.round(gap / TURN), a = lean(H0, r0);
    const T0 = performance.now();
    (function f(t) {
      const e = t - T0, p = cl(e / 520), q = cl((e - 640) / 480), k = q ? snap(q) : 0, drop = [], rot = r0 + dr * (q >= 1 ? 1 : k);
      mine.forEach(i => { drop[i] = p < 1 ? (1 - Math.min(1, snap(p))) * 2 : 0; });
      const b = lean(H1, rot), w = cl((p - .6) / .4);
      draw(H1, rot, [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w], drop, s.now < 0 ? 1 : q >= 1 ? 1 : Math.max(0, q));
      if (e < 1130) raf = requestAnimationFrame(f); else draw(H1, r1, lean(H1, r1), [], 1);
    })(T0);
  }

  const DARK = '<path d="M25 21 45 32.5 25 44 5 32.5Z" fill="#120C48" stroke="#A9A3EE" stroke-width="2" stroke-linejoin="round"/><path d="M25 21V28L11 36 5 32.5Z" fill="#0A0630"/>';
  const CUBE = {
    no: DARK,
    now: '<path d="M25 27 45 38.5 25 50 5 38.5Z" fill="#120C48" stroke="#A9A3EE" stroke-width="2" stroke-linejoin="round"/><g transform="translate(0 -9)"><path d="M5 14 25 25.5V44L5 32.5Z" fill="#fff"/><path d="M45 14 25 25.5V44L45 32.5Z" fill="#C9C5EE"/><path d="M25 2.5 45 14 25 25.5 5 14Z" fill="#fff"/><path d="M8 19 11 20.7V31L8 29.3Z" fill="#E4E1F8"/></g>',
    done: '<path d="M5 20 25 31.5V50L5 38.5Z" fill="#FFD23F"/><path d="M45 20 25 31.5V50L45 38.5Z" fill="#D9A01C"/><path d="M25 8.5 45 20 25 31.5 5 20Z" fill="#FFE585"/><path d="M17 17.5 21 15.2H29L33 17.5V21L29 23.3H21L17 21Z" fill="#E9B32A"/><path d="M17 15.5 21 13.2H29L33 15.5V18.5L29 20.8H21L17 18.5Z" fill="#FFF0B0"/><path d="M8 25.5 11 27.2V37L8 35.3Z" fill="#FFF3C2"/>',
  };
  const put = (host, k) => { host.innerHTML = '<svg viewBox="0 0 50 54" aria-hidden="true">' + CUBE[k] + '</svg>'; };
  window.bwcBook = { art, mark: put, write: (host, on) => put(host, on ? 'done' : 'no') };
})();
