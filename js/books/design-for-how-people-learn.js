/* design-for-how-people-learn: a bridge of planks over the gap. A plank with tracks is a lesson that was done. Drawing functions ported from the brand book. */
(function () {
'use strict';
const INK='#23324A',WOOD='#D98E4A',LEAF='#6E9E5B',ELE='#8E9FBF',EARTH='#B98A5E',PINK='#E08E98';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const dice=s=>{const f=()=>{s=Math.imul(s^s>>>15,2246822507)+0x9E3779B9|0;let t=Math.imul(s^s>>>13,3266489909);return((t^t>>>16)>>>0)/4294967296};f.at=v=>v===undefined?s:(s=v);return f};
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,soft=x=>(x=lim(x),x*x*(3-2*x)),lerp=(a,b,t)=>a+(b-a)*t;
function through(P,closed){const o=[],n=P.length,at=i=>closed?P[(i+n)%n]:P[lim(i,0,n-1)];for(let i=0;i<n-(closed?0:1);i++){const[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],k=Math.max(2,Math.hypot(c[0]-b[0],c[1]-b[1])/4|0);for(let j=0;j<k;j++){const t=j/k,h=q=>b[q]+.5*t*(c[q]-a[q]+t*(2*a[q]-5*b[q]+4*c[q]-d[q]+t*(3*(b[q]-c[q])+d[q]-a[q])));o.push([h(0),h(1)])}}if(!closed)o.push(at(n-1));return o}
const straight=(P,closed)=>{const o=[],n=P.length;for(let i=0;i<n-(closed?0:1);i++){const a=P[i],b=P[(i+1)%n],k=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])/7|0);for(let j=0;j<k;j++)o.push([lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k)])}if(!closed)o.push(P[n-1]);return o};
let tooth;function getTooth(){if(tooth)return tooth;const n=300,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n),r=dice(5),g=[];for(let i=0;i<n*n;i++)g.push(r());for(let y=0;y<n;y++)for(let i=0;i<n;i++){const v=(g[y*n+i]*2+g[y*n+(i+1)%n]+g[((y+1)%n)*n+i])/4;d.data[(y*n+i)*4+3]=v>.62?215:v>.5?95:v>.4?30:0}x.putImageData(d,0,0);return tooth=c}
const pair=()=>[0,1].map(()=>document.createElement('canvas')),pads=pair(),stage=pair(); // pads: every small drawing, one at a time. stage: the hero, which is drawn in slices
class Sketch{
  constructor(w,h,m,seed=1,P=pads){const mk=i=>{const c=P[i];c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.setTransform(...m);g.lineCap=g.lineJoin='round';return g};this.c=mk(0);this.k=mk(1);this.r=dice(seed*7919+3);this.w=w;this.h=h;this.tk=this.lk=1;this.a=1.1;this.T=null}
  put(P){return this.T?P.map(this.T):P}
  shake(Q){const r=this.r,p=r()*6,q=r()*6,s=r()*6,A=this.a;return Q.map(([x,y],i)=>[x+A*(Math.sin(i*.31+p)+.6*Math.sin(i*.093+q)),y+A*(Math.sin(i*.27+s)+.6*Math.sin(i*.11+p))])}
  path(Q){const p=new Path2D;Q.forEach((a,i)=>i?p.lineTo(a[0],a[1]):p.moveTo(a[0],a[1]));return p}
  /* colour: pencil strokes in one direction, pressed harder on the shaded side */
  fill(p,Q,col,{dir=-.7,gap=4.6,press=.62,shade=0}={}){const g=this.c,r=this.r;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[a,b]of Q){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}const cx=(x0+x1)/2,cy=(y0+y1)/2,R=Math.hypot(x1-x0,y1-y0)/2+6,u=Math.cos(dir),v=Math.sin(dir);g.save();g.clip(p);g.globalAlpha=.3;g.fillStyle=col;g.fill(p);g.strokeStyle=col;
    /* strokes go down in four batches, each pressed a little differently: far cheaper than one by one */
    const pass=(from,al,sp,tw)=>{const U=Math.cos(dir+tw),V=Math.sin(dir+tw),bt=[0,1,2,3].map(()=>new Path2D);for(let d=from;d<R;d+=sp*(.7+r()*.6)){const e=(r()-.5)*5,sx=cx-V*d,sy=cy+U*d,q=bt[r()*4|0];q.moveTo(sx-U*R,sy-V*R);q.quadraticCurveTo(sx-V*e,sy+U*e,sx+U*R,sy+V*R)}bt.forEach((q,i)=>{g.globalAlpha=al*(.68+i*.15);g.lineWidth=sp*(1.18-i*.13);g.stroke(q)})};
    pass(-R,press,gap,0);if(shade){g.strokeStyle=shade;pass(R*.12,.5,gap*1.25,.22)}g.restore()}
  shape(P,col,{sharp,open,lw=2.5,ink=INK,tone={},noink}={}){const Q=this.shake((sharp?straight:through)(this.put(P),!open)),p=this.path(Q);p.closePath();for(const g of[this.c,this.k]){g.save();g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.fill(p);g.restore()}if(col)this.fill(p,Q,col,tone);if(!noink)this.stroke(open?Q:[...Q,Q[0],Q[1]],lw,ink);return this}
  stroke(Q,lw,ink=INK,g=this.k){const r=this.r,p=r()*6,A=[],B=[],n=Q.length;for(let i=0;i<n;i++){const a=Q[Math.max(0,i-1)],b=Q[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l,y=(b[0]-a[0])/l,h=lw*this.lk*(.42+.2*Math.sin(i*.17+p)+.1*Math.sin(i*.61))*(i<2||i>n-3?.6:1);A.push([Q[i][0]+x*h,Q[i][1]+y*h]);B.push([Q[i][0]-x*h,Q[i][1]-y*h])}g.fillStyle=ink;g.globalAlpha=1;const t=this.path([...A,...B.reverse()]);t.closePath();g.fill(t)}
  line(P,lw=2.2,ink=INK,sharp){this.stroke(this.shake((sharp?straight:through)(this.put(P))),lw,ink);return this}
  to(g){const c=this.c;c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';c.fillStyle=c.createPattern(getTooth(),'repeat');c.fillRect(0,0,this.w,this.h);c.restore();g.drawImage(c.canvas,0,0);g.drawImage(this.k.canvas,0,0)}
}
function* elephantG(S,x,y,s,o={}){const f=o.flip?-1:1,tilt=o.tilt||0,T=S.T;S.T=p=>{const a=p[0]*s*f,b=p[1]*s;return[x+a*Math.cos(tilt)-b*Math.sin(tilt),y+a*Math.sin(tilt)+b*Math.cos(tilt)]};const A=S.a;S.a=A*Math.min(1,s*.8+.15);const lw=o.lw||2.6*Math.max(.62,Math.min(1.25,s)),st=o.step,t={dir:-.9,gap:4.4*Math.max(.7,s),shade:'#66779E'},far={...t,press:.75,shade:'#4F6087'};
  const leg=(X,ph,tone)=>{const d=st==null?0:Math.sin(st+ph)*9,l=st==null?0:Math.max(0,Math.cos(st+ph))*7;S.shape([[X-10,-34],[X-10+d*.5,-18],[X-11+d,-5-l],[X-9+d,-l],[X+10+d,-l],[X+11+d,-6-l],[X+10+d*.5,-18],[X+11,-34]],ELE,{open:1,lw,tone});for(let i=0;i<3;i++)S.line([[X-7+d+i*4,-1-l],[X-6+d+i*4,-5-l],[X-3+d+i*4,-1-l]],lw*.5)};
  if(!o.head){S.line([[56,-58],[68,-48],[66,-32]],lw);S.line([[66,-34],[61,-24]],lw*1.5).line([[66,-34],[70,-23]],lw*1.3);
  leg(-14,2.4,far);leg(44,5.2,far);yield;
  S.shape([[-36,-66],[-14,-80],[18,-82],[46,-74],[60,-54],[58,-32],[44,-22],[4,-18],[-26,-22],[-40,-42]],ELE,{lw,tone:t});
  yield;leg(-28,0,t);leg(30,3.2,t);yield}
  const nod=o.nod||0;const H=p=>[p[0],p[1]+nod];
  S.shape([[-22,-72],[-26,-92],[-44,-103],[-64,-98],[-76,-80],[-76,-60],[-64,-46],[-44,-44],[-28,-54]].map(H),ELE,{lw,tone:t});yield;
  const[tx,ty]=o.trunk||[-92,-4],b=[-70,-62+nod],P1=[-90,-60+nod],P2=[lerp(tx,-96,.35),ty<-50?ty+14:lerp(ty,-60,.42)],N=9,sp=[];for(let i=0;i<=N;i++){const u=i/N,v=1-u;sp.push([v*v*v*b[0]+3*v*v*u*P1[0]+3*v*u*u*P2[0]+u*u*u*tx,v*v*v*b[1]+3*v*v*u*P1[1]+3*v*u*u*P2[1]+u*u*u*ty])}
  const L=[],R=[];sp.forEach((p,i)=>{const a=sp[Math.max(0,i-1)],c=sp[Math.min(N,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,w=lerp(13,5.2,i/N);L.push([p[0]-(c[1]-a[1])/l*w,p[1]+(c[0]-a[0])/l*w]);R.push([p[0]+(c[1]-a[1])/l*w,p[1]-(c[0]-a[0])/l*w])});
  S.shape([...L,...R.reverse()],ELE,{open:1,lw,tone:{...t,shade:0}});yield;if(!o.bare)for(let i=3;i<8;i++){const a=L[i],c=R[N-i];S.line([[lerp(a[0],c[0],.15),lerp(a[1],c[1],.15)],[lerp(a[0],c[0],.6),lerp(a[1],c[1],.6)]],lw*.5)}
  const fl=o.flap||0;S.shape([[-38,-90],[-22,-104],[0,-100],[14-fl,-80],[10-fl,-56],[-8,-42],[-26,-50],[-34,-66]].map(H),ELE,{lw,tone:{...t,dir:.6,shade:0}});S.shape([[-28,-86],[-14,-94],[0,-86],[4-fl,-70],[-8,-54],[-22,-62]].map(H),PINK,{noink:1,tone:{dir:.5,gap:t.gap,press:.5}});
  yield;const[ex,ey]=H(o.bare?[-60,-78]:[-59,-76]),e=S.put([[ex,ey]])[0],g=S.k,rr=(o.bare?7:4.3)*s;if(o.blink)S.line([[ex-5,ey],[ex,ey+3],[ex+5,ey]],lw*.8);else{g.fillStyle=INK;g.beginPath();g.ellipse(e[0],e[1],rr,rr*1.15,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(e[0]-rr*.35,e[1]-rr*.4,rr*.36,0,7);g.fill()}
  if(!o.bare){S.line([[ex-6,ey-11-(o.brow||0)],[ex,ey-14-(o.brow||0)*1.4],[ex+5,ey-11]],lw*.7);S.line([H([-46,-103]),H([-50,-113])],lw*.8).line([H([-41,-103]),H([-39,-114])],lw*.8).line([H([-36,-100]),H([-30,-109])],lw*.8)}
  S.T=T;S.a=A}
const elephant=(...a)=>{for(const _ of elephantG(...a));};
function plank(S,x,y,w,o={}){const d=o.d||15,h=o.h||9,c=Math.cos(o.rot||0),s=Math.sin(o.rot||0),q=(u,v)=>[x+u*c-v*s,y+u*s+v*c],W=w/2,col=o.col||WOOD;
  if(o.ghost){const L=[q(-W,-d),q(W,-d),q(W,h),q(-W,h),q(-W,-d)];for(let i=0;i<4;i++){const a=L[i],b=L[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/(o.gap||15)));for(let j=0;j<n;j++)S.line([[lerp(a[0],b[0],(j+.12)/n),lerp(a[1],b[1],(j+.12)/n)],[lerp(a[0],b[0],(j+.62)/n),lerp(a[1],b[1],(j+.62)/n)]],2.6,INK,1)}return}
  S.shape([q(-W,0),q(W-1,1),q(W,h),q(-W+2,h+1)],col,{sharp:1,tone:{dir:.04,gap:4,press:.8,shade:o.dark||'#A5602A'}});S.shape([q(-W+4,-d),q(W-5,-d+1),q(W,0),q(-W,1)],col,{sharp:1,tone:{dir:.05+(o.rot||0),gap:4.2,press:.5}});
  S.line([q(-W+12,-d*.62),q(-W*.2,-d*.7),q(W*.3,-d*.58)],1.1).line([q(-W*.3,-d*.3),q(W*.2,-d*.36),q(W-14,-d*.28)],1.1);for(const u of[-W+9,W-10])S.k.fillStyle=INK,S.k.beginPath(),S.k.arc(...q(u,-d*.45),1.9,0,7),S.k.fill();
  if(o.steps)for(let i=0;i<Math.max(2,w/38|0);i++){const u=-W+22+i*(w-40)/Math.max(1,(w/38|0)-1),v=i%2?-d*.68:-d*.3,p=q(u,v);S.k.globalAlpha=.8;S.k.fillStyle=INK;S.k.beginPath();S.k.ellipse(p[0],p[1],5,3,0,0,7);S.k.ellipse(p[0]-6.4,p[1]-1.8,1.5,1.2,0,0,7);S.k.ellipse(p[0]-6.8,p[1]+1.6,1.5,1.2,0,0,7);S.k.fill();S.k.globalAlpha=1}}
function* cliff(S,side,edge,y,far,bot,foot,o={}){const m=side,X=v=>m>0?edge+v:edge-v,outer=m>0?far+40:far-40,F=foot;const f=(bot-y)/240,P=[[outer,y-3],[X(90),y-5],[X(18),y+2],[X(-7),y+13],[X(4),y+44*f],[X(22),y+82*f],[X(15),y+124*f],[lerp(X(34),F,.3),y+168*f],[lerp(X(34),F,.72),y+208*f],[F,bot-4],[F,bot+30],[outer,bot+30]];
  S.shape(P,EARTH,{lw:3,tone:{dir:m>0?.9:-.9,gap:6.5,press:.5,shade:'#8C6340'}});yield;
  const kk=S.k,rock=S.path(through(P,1));kk.save();kk.clip(rock);for(let i=1;i<9;i++){const yy=y+24+i*(bot-y)/8.2;S.line([[X(40+i%3*16),yy],[X(84+i%2*22),yy+7],[X(132+i%4*20),yy+2]],1.7)}kk.restore();yield;
  S.shape([[outer,y-14],[X(110),y-16],[X(20),y-13],[X(-13),y-2],[X(-8),y+15],[X(8),y+9],[X(22),y+23],[X(40),y+9],[X(66),y+21],[X(92),y+8],[X(130),y+20],[X(180),y+9],[outer,y+16]],LEAF,{lw:2.6,tone:{dir:1.35,gap:4.6,press:.7,shade:'#4C7A44'}});yield;
  for(let i=0;i<(o.tufts??7);i++){const x=X(14+i*31+S.r()*12);S.line([[x-5,y-12],[x-9,y-23]],1.7).line([[x,y-12],[x,y-27]],1.7).line([[x+5,y-12],[x+10,y-22]],1.7)}}
const ropes=(S,L,R,y,sag)=>{for(const d of[-8,6])S.line([[R+34,y+d-4],[R,y+d],[lerp(R,L,.25),y+d+sag*.75],[(L+R)/2,y+d+sag],[lerp(R,L,.75),y+d+sag*.75],[L,y+d],[L-34,y+d-4]],2.4)};

/* ---------- this page ---------- */
const dpr=()=>Math.min(2,Math.max(1,window.devicePixelRatio||1));
const sheet=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
const print=(S,w,h)=>{const o=sheet(w,h);S.to(o.getContext('2d'));return o};
function prints(S,x,y,n){for(let j=0;j<n;j++){const a=x+j*17,b=y-(j%2)*6;S.k.globalAlpha=.8;S.k.fillStyle=INK;S.k.beginPath();S.k.ellipse(a,b,4.6,3,0,0,7);S.k.ellipse(a-6,b-2,1.4,1.2,0,0,7);S.k.ellipse(a-6.4,b+1.6,1.4,1.2,0,0,7);S.k.fill();S.k.globalAlpha=1}}
function wood(W,H,seed,steps){const d=dpr(),w=Math.round(W*d),h=Math.round(H*d),S=new Sketch(w,h,[d,0,0,d,0,0],seed),r=S.r;
  S.shape([[5,5+r()*4],[W*.5,4],[W-5,6+r()*3],[W-4,H-8],[W*.45,H-6],[6,H-7-r()*3]],WOOD,{sharp:1,lw:3,tone:{dir:.02,gap:5,press:.3}});
  for(let i=0;i<Math.max(2,W/170);i++){const y=i%2&&H>70?10+r()*3:H-13-r()*3,x=24+r()*(W-70);S.line([[x,y],[Math.min(W-16,x+30+r()*W*.1),y+1.6],[Math.min(W-14,x+60+r()*W*.16),y]],1)}
  for(const[x,y]of[[12,H*.3],[12,H*.7],[W-13,H*.3],[W-13,H*.7]]){S.k.fillStyle=INK;S.k.beginPath();S.k.arc(x,y,2.4,0,7);S.k.fill()}
  if(steps)prints(S,28,H-15,3);return print(S,w,h)}

/* work queue: every drawing is a job, the big ones give the page back between parts, so nothing holds it for long.
   Timers only, no animation frames: nothing runs once the queue is empty. Lower number goes first. */
const Q=[];let pumping=0;
function pump(){pumping=0;const t=performance.now();try{while(Q.length){const j=Q[0];if(j.dead||j.it.next().done)Q.splice(Q.indexOf(j),1);if(performance.now()-t>6)break}}finally{if(Q.length&&!pumping)pumping=setTimeout(pump,0)}}
function job(pr,fn){const j={pr,it:fn(),dead:0};let i=Q.length;while(i>0&&Q[i-1].pr>pr)i--;Q.splice(i,0,j);if(!pumping)pumping=setTimeout(pump,0);return j}
const copy=c=>{const o=sheet(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o};

/* the scene: the cliffs and ropes are drawn once per size and kept, the planks go on a copy, the elephant on top */
let timer=0,cur=null,shown='',base=null,halo=null;
function art(host,s){
  clearInterval(timer);if(cur)cur.dead=1;cur=null;
  const W=host.clientWidth,H0=host.clientHeight;if(!W||!H0)return;
  let cv=host.querySelector('canvas');if(!cv){cv=sheet(1,1);host.appendChild(cv);shown=''}
  const ph=W<700,U=ph?390:1366,d=dpr(),w=Math.round(W*d),h=Math.round(H0*d),z=w/U,H=h/z,n=s.total;
  const now=s.now,key=[w,h,n,now,s.done.map(Number).join('')].join();
  if(s.moved<0&&key===shown)return; // asked again for what is already on the page (fonts, a resize that changed nothing)
  shown='';
  const y=H*(ph?.58:.5),L=ph?24:408,R=ph?290:958,k=ph?.86:1.2,sag=ph?7:14,pw=(R-L)/n,px=i=>R-(i+.5)*pw,py=i=>{const u=lim((i+.5)/n);return y+sag*4*u*(1-u)};
  const add=s.moved>=0&&s.done[s.moved],off=s.moved>=0&&!s.done[s.moved];
  const pen=q=>{const S=new Sketch(w,h,[z,0,0,z,0,0],q,stage);if(ph)S.lk=1.15;return S};
  const lay=(S,i,o)=>plank(S,px(i),py(i)+(o.dy||0),pw-(ph?4:7),{d:ph?13:16,h:ph?8:10,steps:1,...o});
  /* the elephant stands so that the tip of the trunk is on the first plank that is missing */
  const spot=q=>q<0?L-14+96*k:Math.min(q?1e9:Math.max(R+33*k,px(0)+90*k),ph?U-52*k:1e9,px(q)+96*k+(q?0:1e9));
  const goal=q=>q<0?L-14:px(q);
  const before=s.done.slice();if(s.moved>=0)before[s.moved]=!before[s.moved];
  const from=spot(before.indexOf(false)),to=spot(now);
  function* back(skip){const S=pen(1),bk=w+'x'+h;
    if(base&&base.key===bk){for(const[g,im]of[[S.c,base.c],[S.k,base.k]]){g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(im,0,0);g.restore()}S.r.at(base.r)}
    else{base=null;yield* cliff(S,1,R,y,U,H,U-(ph?16:73/z),{tufts:ph?2:7});yield;yield* cliff(S,-1,L,y,0,H,ph?14:73/z,{tufts:ph?1:7});yield;ropes(S,L,R,y+4,sag);yield;base={key:bk,c:copy(S.c.canvas),k:copy(S.k.canvas),r:S.r.at()};yield}
    for(let i=0;i<n;i++)if(i!==skip){if(s.done[i]){lay(S,i,{});yield}else if(i===now){lay(S,i,{ghost:1,gap:ph?8.5:15});yield}}return print(S,w,h)}
  const place=x=>{const u=lim((R-x)/(R-L)),onLand=x>R+20*k;return onLand?y-10:y+sag*4*u*(1-u)-6};
  const beast=(S,x,o)=>elephant(S,x,place(x),k,o);
  const show=(b,S)=>{if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const g=cv.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(b,0,0);
    const m=halo||(halo=sheet(w,h));if(m.width!==w||m.height!==h){m.width=w;m.height=h}const q=m.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,w,h);for(let i=0;i<5;i++)q.drawImage(S.c.canvas,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#FFF3C9';q.fillRect(0,0,w,h);g.drawImage(m,0,0);S.to(g);cv.classList.add('is-in')};
  function* rest(){const b=yield* back(-1);yield;const S=pen(2);yield* elephantG(S,to,place(to),k,{trunk:[(goal(now)-to)/k,now<0?-2:3],brow:now<0?5:2});yield;show(b,S);shown=key}
  if(s.moved<0||calm.matches){cur=job(0,rest);return}
  cur=job(0,function*(){
    const still=yield* back(s.moved);yield;const t0=performance.now();let f=0;
    const tick=()=>{const t=(performance.now()-t0)/1000;if(t>=1.4){clearInterval(timer);cur=job(0,rest);return}
      const S=pen(f++%3+1),go=soft((t-(add?.62:.1))/.75),x=lerp(from,to,go),walk=go>0&&go<1&&from!==to;
      if(add){const v=t-.42;lay(S,s.moved,{steps:v>.3,...(v<0?{dy:-(y+40)*(1-(t/.42)**2)}:{dy:4*Math.exp(-v*3)*Math.sin(v*11),rot:.13*Math.exp(-v*3.4)*Math.cos(v*9)})})}
      else if(off&&t<.8)lay(S,s.moved,{steps:0,dy:H*t*t*1.4,rot:-t*1.1});
      const fr=before.indexOf(false);
      beast(S,x,walk?{step:x/(13*k),trunk:[-94,-22]}:{trunk:go>0?[(goal(now)-to)/k,3]:[(goal(fr)-from)/k,t<.42?-16:3+6*Math.abs(Math.sin(t*14))],brow:4});show(still,S)};
    tick();timer=setInterval(tick,95)});
}

/* a lesson in the list: laid plank with tracks, a dashed place, or only the rope. The list is rebuilt often, so a sign that was drawn is kept and put back */
const kept=new Map,waits=new WeakMap;
function mark(host,st,i){
  const W=host.clientWidth,H=host.clientHeight;
  if(!W||!H){const p=host.closest('details');if(p)p.addEventListener('toggle',()=>mark(host,st,i),{once:true});return}
  const d=dpr(),w=Math.round(W*d),h=Math.round(H*d),key=[st,i,W,H,d].join(),old=waits.get(host);if(old)old.dead=1;
  const put=o=>host.replaceChildren(o.isConnected&&o.parentNode!==host?copy(o):o),have=kept.get(key);
  if(have){put(have);return}
  waits.set(host,job(2,function*(){if(!host.isConnected)return;let o=kept.get(key);if(!o){
    if(st==='done')o=wood(W,H,i+30,1);
    else{const S=new Sketch(w,h,[d,0,0,d,0,0],i+3);if(st==='now')plank(S,W/2,H-8,W-12,{ghost:1,d:H-16,h:2});else S.line([[2,5],[W/2,8],[W-2,5]],1.8).line([[2,H-8],[W/2,H-4],[W-2,H-8]],1.8);o=print(S,w,h)}
    if(kept.size>150)kept.clear();kept.set(key,o)}put(o)}));
}
/* beside an answer: an empty dashed box, ticked in ink once the words are saved. Drawn once each, then copied */
const stamps={};
function write(host,on){
  const d=dpr(),q=(on?1:0)+'@'+d;let m=stamps[q];
  if(!m){const S=new Sketch(30*d,30*d,[d,0,0,d,0,0],5);S.a=.5;
    if(on){S.shape([[4,7],[25,6],[26,26],[5,27]],'#EDBB7C',{sharp:1,lw:2.2,tone:{gap:3,press:.5}});S.line([[9,16],[14,22],[27,3]],3.6)}
    else for(const m of[6,25])for(const v of[6,14,22]){S.line([[m,v],[m,v+4]],2,INK,1);S.line([[v,m],[v+4,m]],2,INK,1)}
    m=stamps[q]=print(S,30*d,30*d)}
  host.replaceChildren(copy(m));
}

/* wood under the lesson title and the main button, and the two cliffs down the sides of the page: after the hero, each as its own job */
const root=document.documentElement,url=c=>`url(${c.toDataURL('image/webp',.85)})`;
function* strips(){const W=184,H=1040,S=new Sketch(W,H,[1,0,0,1,0,0],9,pair()),e=y=>34+9*Math.sin(y/H*6.283)+6*Math.sin(y/H*6.283*3+1)+3*Math.sin(y/H*6.283*8),P=[];S.a=0;for(let y=-20;y<=H+20;y+=10)P.push([e(y),y]);S.shape([...P,[W+20,H+20],[W+20,-20]],EARTH,{sharp:1,noink:1,tone:{dir:.9,gap:6.5,press:.5}});yield;S.stroke(P,3);const r=S.r;
  for(let i=0;i<15;i++){const y=30+i*66,x=e(y)+18+r()*40;S.line([[x,y],[x+34,y+9],[x+66,y+3]],1.7)}yield;for(let i=0;i<5;i++){const y=90+i*205,x=e(y);S.shape([[x+4,y-6],[x-12,y-11],[x-8,y],[x-15,y+9],[x-2,y+10],[x+7,y+18]],LEAF,{lw:2,tone:{gap:4,press:.8}});yield}
  const o=print(S,W,H);yield;const m=sheet(W,H),g=m.getContext('2d');g.translate(W,0);g.scale(-1,1);g.drawImage(o,0,0);root.style.setProperty('--cliff-r',url(o));yield;root.style.setProperty('--cliff-l',url(m))}
function planks(){
  const el=document.getElementById('pcLessonTitle'),b=document.getElementById('pcDone');if(!el||!b||!window.ResizeObserver)return;
  const size=new Map,ro=new ResizeObserver(()=>{[[el,'--wood-t',12,0],[b,'--wood-b',7,0],[b,'--wood-d',8,1]].forEach(([e,v,seed,steps])=>{const W=e.offsetWidth,H=e.offsetHeight,key=W+'x'+H;if(!W||!H||size.get(v)===key)return;size.set(v,key);job(1,function*(){if(size.get(v)!==key)return;const c=wood(W,H,seed,steps);yield;root.style.setProperty(v,url(c))})})});ro.observe(el);ro.observe(b)}
setTimeout(()=>{planks();if(innerWidth>1100)job(3,strips)},60);
window.bwcBook={art,mark,write};

})();
