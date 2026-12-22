/* grit: a climbing wall that remembers. Lessons are holds, read from the ground up. A finished one keeps a chalk hand,
   the one being worked on has fresh smears under it, the rest are clean. Finishing moves the climber up in charcoal steps. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=3;const rn=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*rn(),clamp=v=>v<0?0:v>1?1:v,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
/* heavy drawing runs in short slices, so the page never waits for it. One job at a time, in order: every drawing sets its own seed */
const jobs=[];let busy=0;
function pump(){const t=performance.now();while(jobs.length){const j=jobs[0];let r;try{r=j.dead&&j.dead()?{done:1,dead:1}:j.it.next()}catch(e){console.warn('[grit]',e);r={done:1,dead:1}}if(r.done){jobs.shift();if(!r.dead&&j.then)j.then()}if(performance.now()-t>8)break}if(jobs.length)setTimeout(pump,0);else busy=0}
function job(it,then,dead){jobs.push({it,then,dead});if(!busy){busy=1;setTimeout(pump,0)}}
const Q=512;function*tile(cells,fall){const o=new Float32Array(Q*Q);let m=1,tot=0;for(const c of cells){const g=Q/c,v=Float32Array.from({length:g*g},rn);for(let y=0;y<Q;y++){if(!(y&63))yield;const j=y/c|0,w=y/c-j,j1=(j+1)%g;for(let x=0;x<Q;x++){const i=x/c|0,u=x/c-i,i1=(i+1)%g,p=v[j*g+i],q=v[j*g+i1],r=v[j1*g+i],s=v[j1*g+i1];o[y*Q+x]+=m*(p+(q-p)*u+(r-p+(p-q-r+s)*u)*w)}}tot+=m;m*=fall}for(let i=0;i<o.length;i++)o[i]/=tot;return o}
let FB,TO;const at=(a,x,y)=>a[((y|0)&511)*Q+((x|0)&511)];job(function*(){FB=yield*tile([128,64,32,16,8,4],.58);TO=yield*tile([4,2,1],1.25);for(let i=0;i<TO.length;i++)TO[i]=clamp((TO[i]-.22)/.56)}());
const smooth=(a,W,H,r)=>{r=Math.max(1,r|0);const t=new Float32Array(W*H),q=new Float32Array(W*H),k=1/(2*r+1);for(let y=0;y<H;y++){const o=y*W;let s=0;for(let x=-r;x<=r;x++)s+=x>=0&&x<W?a[o+x]:0;for(let x=0;x<W;x++){t[o+x]=s*k;s+=(x+r+1<W?a[o+x+r+1]:0)-(x-r>=0?a[o+x-r]:0)}}const c=new Float32Array(W);for(let y=0;y<=r&&y<H;y++)for(let x=0;x<W;x++)c[x]+=t[y*W+x];for(let y=0;y<H;y++)for(let x=0;x<W;x++){q[y*W+x]=c[x]*k;c[x]+=(y+r+1<H?t[(y+r+1)*W+x]:0)-(y-r>=0?t[(y-r)*W+x]:0)}return q};
const tmp=document.createElement('canvas'),tc=tmp.getContext('2d',{willReadFrequently:true});
const cm=document.createElement('canvas'),cc=cm.getContext('2d',{willReadFrequently:true});let BB=[0,0,0,0,0];
{const P=CanvasRenderingContext2D.prototype,hit=(x,y,r=0)=>{const q=cc.getTransform(),X=q.a*x+q.c*y+q.e,Y=q.b*x+q.d*y+q.f,g=r*Math.hypot(q.a,q.b);BB[0]=Math.min(BB[0],X-g);BB[1]=Math.min(BB[1],Y-g);BB[2]=Math.max(BB[2],X+g);BB[3]=Math.max(BB[3],Y+g)};for(const n of['moveTo','lineTo','quadraticCurveTo','bezierCurveTo'])cc[n]=function(...a){for(let i=0;i<a.length;i+=2)hit(a[i],a[i+1]);P[n].apply(cc,a)};cc.arc=(...a)=>{hit(a[0],a[1],a[2]);P.arc.apply(cc,a)};cc.ellipse=(...a)=>{hit(a[0],a[1],Math.max(a[2],a[3]));P.ellipse.apply(cc,a)};cc.stroke=()=>{const q=cc.getTransform();BB[4]=Math.max(BB[4],cc.lineWidth*Math.hypot(q.a,q.b)/2);P.stroke.call(cc)};cc.fillText=(t,x,y)=>{const w=cc.measureText(t).width;hit(x-w,y-w*.2-60);hit(x+w,y+40);P.fillText.call(cc,t,x,y)};cc.fillRect=(x,y,w,h)=>{hit(x,y);hit(x+w,y+h);P.fillRect.call(cc,x,y,w,h)}}
const facet=(x,y,c,s)=>{const gx=Math.floor(x/c),gy=Math.floor(y/c);let d1=1e9,d2=1e9,id=0,ex=0,ey=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=gx+i,b=gy+j;let h=Math.imul(a*374761393+b*668265263+s*1274126177,1103515245);h^=h>>>13;h=Math.imul(h,1274126177);const px=(a+((h>>>4)&255)/255)*c,py=(b+((h>>>14)&255)/255)*c,q=(x-px)**2*.7+(y-py)**2;if(q<d1){d2=d1;d1=q;id=((h>>>22)&255)/255;ex=x-px;ey=y-py}else if(q<d2)d2=q}return[id,Math.sqrt(d2)-Math.sqrt(d1),ex,ey]};
class Rock{
 constructor(cv,W,H,k){cv.width=W*k|0;cv.height=H*k|0;this.cv=cv;this.c=cv.getContext('2d');this.k=k;this.w=cv.width;this.h=cv.height;this.W=W;this.H=H;this.q=[]}
 op(f){this.q.push(f);return this}
 *run(){for(let i=0;i<this.q.length;i++){const r=this.q[i]();if(r&&r.next)yield*r;yield}this.q=[]}
 face(a,b){return this.op(()=>this.face_(a,b))}
 rub(a,b){return this.op(()=>{this.rub_(a,b)})}
 form(a,b){return this.op(()=>{this.form_(a,b)})}
 *face_(light,{cell=150,seed=1,gain=1}={}){const{w,h,k}=this,im=this.c.createImageData(w,h),p=im.data,gw=(w>>1)+2,gh=(h>>1)+2,V=new Float32Array(gw*gh);for(let y=0;y<gh;y++){if((y&3)==3)yield;for(let x=0;x<gw;x++){const X=x*2/k,Y=y*2/k,L=light(X,Y);if(L<=.01)continue;const f=at(FB,X*.8+seed*77,Y*.8),g=at(FB,X*.8+190,Y*.8+seed*131),wx=X+(f-.5)*110,wy=Y+(g-.5)*110,a=facet(wx,wy,cell,seed),b=facet(wx+40,wy,cell*.34,seed+9),d=at(FB,X*2.6+50,Y*2.6);let v=.12+.42*a[0]+.24*b[0]+(d-.5)*1.15-(a[2]*.6+a[3])*.0021;v*=.3+.7*clamp(a[1]/9);v*=.6+.4*clamp(b[1]/5);V[y*gw+x]=v*L*gain}}for(let y=0;y<h;y++){if((y&15)==15)yield;for(let x=0;x<w;x++){const o=(y>>1)*gw+(x>>1),u=(x&1)/2,e=(y&1)/2,v=(V[o]*(1-u)+V[o+1]*u)*(1-e)+(V[o+gw]*(1-u)+V[o+gw+1]*u)*e;if(v<.012)continue;const t=at(TO,x,y),q=ss(t*.62-.08,t*.62+.42,v),i=(y*w+x)*4;p[i]=222;p[i+1]=214;p[i+2]=203;p[i+3]=q*168}}
  yield;tmp.width=w;tmp.height=h;tc.putImageData(im,0,0);this.c.setTransform(1,0,0,1,0,0);this.c.drawImage(tmp,0,0)}
 cut(draw,m){const{w,h,k}=this;if(cm.width<w||cm.height<h){cm.width=Math.max(cm.width,w);cm.height=Math.max(cm.height,h)}cc.save();cc.setTransform(k,0,0,k,0,0);cc.fillStyle=cc.strokeStyle='#000';cc.lineCap=cc.lineJoin='round';BB=[1e9,1e9,-1e9,-1e9,0];draw(cc);cc.restore();cc.setTransform(1,0,0,1,0,0);const e=BB[4]+2;m=m*k+4;const l=Math.max(0,Math.floor(BB[0]-e-m)),t=Math.max(0,Math.floor(BB[1]-e-m)),W=Math.min(w,Math.ceil(BB[2]+e+m))-l,H=Math.min(h,Math.ceil(BB[3]+e+m))-t;if(W<2||H<2){cc.clearRect(0,0,cm.width,cm.height);return null}const d=cc.getImageData(l,t,W,H).data,a=new Float32Array(W*H);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]/255;cc.clearRect(BB[0]-e-2,BB[1]-e-2,BB[2]-BB[0]+e*2+4,BB[3]-BB[1]+e*2+4);return{a,l,t,W,H}}
 lay(b,fn){const im=tc.createImageData(b.W,b.H);fn(im.data);tmp.width=b.W;tmp.height=b.H;tc.putImageData(im,0,0);this.c.setTransform(1,0,0,1,0,0);this.c.drawImage(tmp,b.l,b.t);return this}
 rub_(draw,{p=.8,col=[245,237,226],soft=0,op=1,wob=5}={}){const b=this.cut(draw,soft*2+wob);if(!b)return this;let a=b.a;if(soft)a=smooth(smooth(a,b.W,b.H,soft*this.k),b.W,b.H,soft*this.k);const k=this.k;return this.lay(b,d=>{for(let y=0;y<b.H;y++)for(let x=0;x<b.W;x++){const X=x+b.l,Y=y+b.t,ox=wob?(at(FB,X*3/k,Y*3/k)-.5)*wob*k*3|0:0,sx=Math.min(b.W-1,Math.max(0,x+ox)),v=a[y*b.W+sx];if(v<.01)continue;const t=at(TO,X,Y),l=at(FB,X/k*1.4+90,Y/k*1.4),q=ss(t*.8-.05,t*.8+.24,v*p*(.55+.9*l))*op,i=(y*b.W+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=q*255}})}
 form_(draw,{r=9,base=.3,amp=1.5,top=[243,235,223],low=[20,20,22],rock=.5,wob=0,cap=9}={}){const b=this.cut(draw,3+wob*2);if(!b)return this;const R=Math.max(1.5,r*this.k),h=smooth(smooth(b.a,b.W,b.H,R),b.W,b.H,R*.6),{W,H}=b,k=this.k;return this.lay(b,d=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const o=wob?((at(FB,(x+b.l)*3/k,(y+b.t)*3/k)-.5)*wob*k*3|0):0,i=y*W+Math.min(W-2,Math.max(1,x+o)),a=b.a[i];if(a<.02)continue;const gx=(h[i-1]-h[i+1])*R,gy=(h[i-W]-h[i+W])*R,X=x+b.l,Y=y+b.t,t=at(TO,X,Y),f=at(FB,X/k*2.2,Y/k*2.2)-.5,v=Math.min(cap,base+amp*(-.62*gx-.78*gy)+f*rock*.6)+f*rock*.4,q=ss(t*.66-.14,t*.66+.34,v),j=(y*W+x)*4;for(let n=0;n<3;n++)d[j+n]=low[n]+(top[n]-low[n])*q;d[j+3]=ss(.18,.62,a+(t-.5)*.25)*255}})}
}
const blobP=(c,p)=>{c.beginPath();const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];i?c.quadraticCurveTo(...a,...m):c.moveTo(...m)}c.quadraticCurveTo(...p[0],(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);c.fill()},hard=(c,p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill()},line=(c,p,w)=>{c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()},bone=(c,a,b,w0,w1)=>{const d=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,x=Math.cos(d),y=Math.sin(d);hard(c,[[a[0]+x*w0,a[1]+y*w0],[b[0]+x*w1,b[1]+y*w1],[b[0]-x*w1,b[1]-y*w1],[a[0]-x*w0,a[1]-y*w0]]);for(const[q,w]of[[a,w0],[b,w1]]){c.beginPath();c.arc(q[0],q[1],w,0,7);c.fill()}};
function hold(R,x,y,s=1,v=1){const n=7,p=[];R.op(()=>{sd=v*991;for(let i=0;i<n;i++){const a=i/n*6.283+rr(-.25,.25);p.push([x+Math.cos(a)*56*s*rr(.8,1.15),y+Math.sin(a)*32*s*rr(.8,1.15)])}});R.rub(c=>hard(c,p.map(q=>[q[0]+9*s,q[1]+19*s])),{p:1.3,col:[14,14,15],soft:6*s,op:.9});R.form(c=>hard(c,p),{r:11*s,base:.4,amp:1.25,rock:1,top:[206,199,188]});R.form(c=>hard(c,[p[4],p[5],p[6],p[0]].map(q=>[q[0]*.86+x*.14,q[1]*.8+y*.2-3*s])),{r:7*s,base:.55,amp:1.1,rock:.9,top:[226,219,208]})}
const FI=[[-23,-20,-33,-54,-37,-79],[-7,-28,-10,-66,-10,-96],[10,-27,13,-65,16,-92],[25,-19,33,-49,39,-72]];
function print(R,x,y,s=1,rot=0,p=.95,mir=1){R.rub(c=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s*mir,s);blobP(c,[[-30,-14],[-10,-26],[14,-25],[31,-13],[30,14],[17,36],[-13,37],[-31,14]]);for(const f of FI){bone(c,[f[0],f[1]],[(f[0]+f[2])/2,(f[1]+f[3])/2],7.5,7);bone(c,[f[2]*.98,f[3]*.94],[f[4],f[5]],7,6)}bone(c,[-29,12],[-48,-4],9,8);bone(c,[-53,-9],[-62,-22],7,6);c.globalCompositeOperation='destination-out';c.globalAlpha=.62;c.beginPath();c.ellipse(2,7,13,11,.3,0,7);c.fill();c.globalAlpha=.8;line(c,[[-24,3],[-4,-9],[24,-12]],2.4);line(c,[[-19,20],[-9,2],[-13,-18]],2);c.restore()},{p,wob:2});R.rub(c=>{c.beginPath();c.arc(x,y-20*s,56*s,0,7);c.fill()},{p:.34,soft:15*s})}
function slip(R,x,y,s=1,len=150,p=.9,lean=0){R.rub(c=>{for(const[i,o]of[[0,-33],[1,-11],[2,12],[3,33]]){let px=x+o*s,py=y+rr(-8,8)*s;const L=len*rr(.68,1.05),n=16;for(let j=0;j<n;j++){const t=j/n,nx=px+lean*L/n+rr(-1.6,1.6)*s,ny=py+L/n;c.globalAlpha=(1-t)**.8*.95;line(c,[[px,py],[nx,ny]],(13-7*t)*s);px=nx;py=ny}}},{p,wob:3});R.rub(c=>{c.globalAlpha=.8;blobP(c,[[x-46*s,y-10*s],[x+46*s,y-14*s],[x+36*s+lean*len,y+len*.8],[x-26*s+lean*len,y+len*.9]])},{p:.4,soft:9*s})}
const crack=(a,b,j,n=5)=>{let p=[a,b];for(let i=0;i<n;i++){const o=[p[0]];for(let q=1;q<p.length;q++){const u=p[q-1],v=p[q];o.push([(u[0]+v[0])/2+rr(-j,j),(u[1]+v[1])/2+rr(-j,j)*.5],v)}p=o;j*=.55}return p};
function vein(R,p,w0,w1,op=1){const seg=(c,m)=>{const n=p.length;for(let i=1;i<n;i++)line(c,[p[i-1],p[i]],Math.max(.8,(w0+(w1-w0)*i/n)*m*(1+.5*Math.sin(i*2.3))))};if(op>.6)R.rub(c=>seg(c,6),{p:.55,col:[216,92,24],soft:Math.max(5,w1*1.4),op:.75});R.rub(c=>seg(c,1.9),{p:1.1,col:[196,78,22],op,wob:2});R.rub(c=>seg(c,1),{p:1.7,col:[240,138,60],op,wob:1});if(op>.6)R.rub(c=>seg(c,.34),{p:1.6,col:[255,205,140],op,wob:1})}
const REACH={n:[0,0],h:[3,-20],sl:[-20,-3],sr:[22,10],el:[-36,-41],hl:[-34,-82],er:[50,34],hr:[66,-4],pl:[-17,65],pr:[5,70],kl:[-39,104],fl:[-24,148],kr:[42,70],fr:[33,114],grip:1},STAND={n:[0,0],h:[0,-23],sl:[-21,8],sr:[21,8],el:[-31,42],hl:[-26,74],er:[34,38],hr:[22,64],pl:[-9,72],pr:[9,72],kl:[-14,120],fl:[-17,168],kr:[13,120],fr:[16,168]};
const elbow=(a,b,o)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)||1,h=Math.sqrt(Math.max(0,41*41-d*d/4))*o;return[(a[0]+b[0])/2-y/d*h,(a[1]+b[1])/2+x/d*h]},
grab=(hi,lo,s)=>{const f=hi[0]<lo[0]?1:-1,a=Math.min(60,Math.max(27,Math.abs(hi[0]-lo[0])/s*.44)),b=Math.sqrt(79*79-(a-20)**2)+3,x=hi[0]+a*f*s,y=hi[1]+b*s,P={...REACH,hl:[-a,-b]},S=P.sr;let u=(lo[0]-x)*f/s-S[0],v=(lo[1]-y)/s-S[1];const q=Math.min(1,80/Math.hypot(u,v));P.hr=[S[0]+u*q,S[1]+v*q];P.el=elbow(P.sl,P.hl,-1);P.er=elbow(S,P.hr,v<-20||u<20?1:u>0?1:-1);const t=(a-27)/33*9;for(const k of['pl','pr','kl','fl','kr','fr'])P[k]=[P[k][0]-t*(k[0]=='p'?.6:1),P[k][1]];return{P,f,x,y}};
const limb=(c,P,w)=>{const n=P.length,A=[],B=[],pt=i=>P[Math.max(0,Math.min(n-1,i))];for(let i=0;i<n-1;i++)for(let j=0;j<=8;j++){const t=j/8,p=pt(i-1),a=pt(i),b=pt(i+1),e=pt(i+2),v=k=>.5*(2*a[k]+(b[k]-p[k])*t+(2*p[k]-5*a[k]+4*b[k]-e[k])*t*t+(3*a[k]-p[k]-3*b[k]+e[k])*t*t*t),d=k=>.5*(b[k]-p[k]+2*(2*p[k]-5*a[k]+4*b[k]-e[k])*t+3*(3*a[k]-p[k]-3*b[k]+e[k])*t*t),X=v(0),Y=v(1),l=Math.hypot(d(0),d(1))||1,r=w[i]+(w[i+1]-w[i])*ss(0,1,t),nx=-d(1)/l*r,ny=d(0)/l*r;A.push([X+nx,Y+ny]);B.push([X-nx,Y-ny]);c.beginPath();c.arc(X,Y,r,0,7);c.fill()}};
function climber(R,x,y,s,P,f=1,dim=1){let keep;R.op(()=>{keep=sd;sd=71});
 const g=k=>[x+P[k][0]*s*f,y+P[k][1]*s],q=(a,b)=>[x+a*s*f,y+b*s],mix=(a,b,t,ox=0,oy=0)=>[a[0]+(b[0]-a[0])*t+ox*s*f,a[1]+(b[1]-a[1])*t+oy*s],W=a=>a.map(v=>v*s),out=k=>k=='l'?-1:1,
 o={r:5.5*s,amp:1.45*dim,rock:1.15,wob:2.6},skin={...o,base:.46*dim,rock:1,wob:1.6,cap:.8},cloth={...o,base:.24*dim,r:9*s,top:[200,193,182],cap:.6},dark={...o,base:.17*dim,r:7*s,amp:1.25*dim,top:[172,165,156],cap:.54},
 ink=(p,w,k=.8,so=1.6)=>R.rub(c=>line(c,p,w*s),{p:k,col:[15,15,16],soft:so*s,wob:3}),chalk=(p,w,k=.55,so=1)=>R.rub(c=>line(c,p,w*s),{p:k*dim,col:[238,230,218],soft:so*s,wob:4});
 R.rub(c=>{for(const[a,b]of[['sl','el'],['el','hl'],['sr','er'],['er','hr'],['n','pl'],['n','pr'],['pl','kl'],['kl','fl'],['pr','kr'],['kr','fr']])bone(c,g(a).map(v=>v+5*s),g(b).map(v=>v+8*s),15*s,12*s)},{p:1.05,col:[13,13,14],soft:6*s,op:.85});
 const leg=k=>{const p=g('p'+k),n=g('k'+k),F=g('f'+k),e=out(k)*f;R.form(c=>{limb(c,[F,[F[0]+2*e*s,F[1]+7*s],[F[0]+(P.grip?7:5)*e*s,F[1]+(P.grip?11:9)*s]],W([5,6.4,4]))},{...skin,base:.36*dim,r:3.5*s});R.form(c=>{limb(c,[n,mix(n,F,.32,out(k)*1.8),mix(n,F,.68),mix(n,F,.97)],W([9.4,10,7.6,6.4]));limb(c,[mix(p,n,-.05),mix(p,n,.45,out(k)*1.5),n],W([13.5,13.2,9.6]))},dark)};
 leg('l');leg('r');
 const a=g('sl'),b=g('sr'),pl=g('pl'),pr=g('pr'),hp=mix(pl,pr,.5);
 R.form(c=>{limb(c,[mix(pl,pr,-.12,0,1),mix(pl,pr,.5,0,-5),mix(pl,pr,1.12,0,1)],W([12.5,13,12.5]))},dark);
 ink([mix(pl,pr,.5,0,-2),mix(pl,pr,.5,.6,13)],2.6,.9);
 for(const k of['l','r']){const p=g('p'+k),n=g('k'+k),F=g('f'+k);ink([mix(p,n,.1,-out(k)*9,12),mix(p,n,.1,out(k)*7,14)],2.4,.7);ink([mix(n,F,.02,-6,2),mix(n,F,.02,6,1)],2.2,.75);chalk([mix(p,n,.25,-5,-3),mix(p,n,.8,-4,-3)],3.2,.42,1.6);chalk([mix(n,F,.25,-4),mix(n,F,.75,-2.5)],2.4,.4,1.2);R.rub(c=>{for(let i=0;i<12;i++){const t=i/11,z=t<.5?mix(p,n,t*2,rr(-6,4)):mix(n,F,t*2-1,rr(-5,3)),l=rr(7,14);line(c,[z,[z[0]+l*.5*s,z[1]+l*s]],rr(1.2,2.4)*s)}},{p:.55,col:[18,18,19],soft:.6*s,wob:5})}
 const h=g('h'),arm=k=>{const S=g('s'+k),E=g('e'+k),H=g('h'+k);R.form(c=>{limb(c,[S,mix(S,E,.5,out(k)*.8),E],W([8.6,8.4,6.3]));limb(c,[E,mix(E,H,.28,out(k)*1.2),mix(E,H,.7),H],W([6.3,7.2,5.2,4.1]))},skin);ink([mix(S,E,.55,2.5,2),mix(S,E,.96,2,2)],2,.6);ink([mix(E,H,.08,2,1),mix(E,H,.6,1.6,1)],1.8,.5);chalk([mix(E,H,.12,-2,-1),mix(E,H,.8,-1.4)],1.8,.6,.7)};
 R.form(c=>limb(c,[q(0,4),mix(g('n'),h,.5),h],W([8,6,6])),skin);arm('l');arm('r');
 const ml=mix(a,pl,.62),mr=mix(b,pr,.62);
 R.form(c=>{limb(c,[mix(a,g('el'),.46),mix(a,g('el'),.2),a],W([9.4,10.4,10]));limb(c,[mix(b,g('er'),.46),mix(b,g('er'),.2),b],W([9.4,10.4,10]));limb(c,[a,q(0,2),b],W([9.6,8.5,9.6]));hard(c,[[a[0]-8*s*f,a[1]+2*s],q(0,-4),[b[0]+8*s*f,b[1]+2*s],mix(b,pr,.34,8),[mr[0]+7*s*f,mr[1]],[pr[0]+10*s*f,pr[1]-2*s],[hp[0],hp[1]+2*s],[pl[0]-10*s*f,pl[1]-2*s],[ml[0]-7*s*f,ml[1]],mix(a,pl,.34,-8)])},cloth);
 const sp=[q(0,8),mix(q(0,8),hp,.35,1.5),mix(q(0,8),hp,.7,.5),mix(q(0,8),hp,.92)];ink(sp,3.4,.72,2);
 const S1=mix(a,q(0,8),.5,0,17),S2=mix(b,q(0,8),.5,0,16);
 ink([mix(a,q(0,8),.12,0,16),mix(S1,S1,0,-1,4),mix(S1,S1,0,6,1)],5,.62,2.6);ink([mix(b,q(0,8),.12,0,14),mix(S2,S2,0,1,4),mix(S2,S2,0,-6,2)],5,.62,2.6);
 chalk([mix(a,q(0,8),.1,0,5),mix(a,q(0,8),.62,0,9)],6,.44,2.4);chalk([mix(b,q(0,8),.25,0,5),mix(b,q(0,8),.68,0,8)],5,.4,2.4);
 ink([mix(a,pl,.34,-2),mix(q(0,8),hp,.62,-3),mix(pr,hp,.2,0,-7)],2.6,.55,1.5);chalk([mix(a,pl,.3,1,-3),mix(q(0,8),hp,.56,0,-3),mix(pr,hp,.3,0,-12)],2.2,.36,1.2);
 ink([mix(a,pl,.74,-8),mix(a,pl,.86,2,2),mix(pl,hp,.9,0,-7)],2.2,.6,1);ink([mix(a,pl,.88,-8),mix(a,pl,.96,1,1)],1.8,.55,.9);
 R.rub(c=>{for(let i=0;i<13;i++){const p=mix(b,pr,.12+i*.066,rr(1,7)),l=rr(12,24);line(c,[p,[p[0]-l*.8*s*f,p[1]+l*.62*s]],rr(1.4,2.8)*s)}},{p:.66,col:[17,17,18],soft:.7*s,wob:5});R.rub(c=>{for(let i=0;i<9;i++){const p=mix(a,pl,.1+i*.08,rr(-6,0)),l=rr(8,15);line(c,[p,[p[0]+l*.45*s*f,p[1]+l*s]],rr(1.2,2.4)*s)}},{p:.42,col:[24,24,25],soft:.6*s,wob:5});
 ink([mix(b,pr,.55,5),mix(b,pr,.8,-3,3),mix(b,pr,.95,-13,1)],1.9,.6,.8);ink([mix(pl,pr,-.4,0,0),mix(pl,pr,.5,0,3),mix(pl,pr,1.4,0,0)],2.4,.85,1);
 R.form(c=>{c.beginPath();c.ellipse(h[0],h[1]-3*s,10.4*s,12.6*s,.12*f,0,7);c.fill();c.beginPath();c.arc(h[0]+3*s*f,h[1]+5*s,7.4*s,0,7);c.fill()},{...dark,base:.1,r:6*s});R.rub(c=>{for(let i=0;i<11;i++){const t=-2.7+i*.23+rr(-.1,.1),l=rr(10,13);line(c,[[h[0]+Math.cos(t)*5*s,h[1]-3*s+Math.sin(t)*6*s],[h[0]+Math.cos(t+.25)*l*s*.86,h[1]-3*s+Math.sin(t+.25)*l*s]],2.4*s)}},{p:.9,col:[22,22,23],wob:2});chalk([[h[0]-7*s,h[1]-7*s],[h[0]-3*s,h[1]-13*s],[h[0]+2*s,h[1]-14*s]],1.7,.6,.6);
 for(const k of['l','r']){const E=g('e'+k),H=g('h'+k),op=P.grip?1:P.open?1.75:1.05;let u=[H[0]-E[0],H[1]-E[1]],l=Math.hypot(...u)||1;u=[u[0]/l,u[1]/l];if(P.grip){u=[u[0]*.35,Math.min(u[1]*.35,0)-.75];l=Math.hypot(...u);u=[u[0]/l,u[1]/l]}const v=[-u[1],u[0]],m=out(k)*f,z=(i,j)=>[H[0]+(u[0]*j+v[0]*i)*s,H[1]+(u[1]*j+v[1]*i)*s],L=P.grip?[17.5,20,19.6,16.6]:P.open?[20,24,23.6,19.5]:[18.5,21.5,21,17];
  R.rub(c=>{limb(c,[z(0,0),z(0,9),z(0,17)],W(P.grip||P.open?[6,10,10.5]:[5,7,7]))},{p:P.grip?1:.6,col:[14,14,15],soft:2.2*s,op:.9});
  R.form(c=>{limb(c,[z(0,-2),z(0,5),z(0,10.5)],W([4.3,6.3,7]));limb(c,[z(-5*m,4),z(-9*m,9),z(-9.5*m,13)],W([2.8,2.5,2]));L.forEach((e,i)=>limb(c,[z((i-1.5)*3.9,10),z((i-1.5)*4.2*(1+(op-1)*.55),e-3),z((i-1.5)*4.1*op,e)],W([2.3,2.3,2])))},{...skin,base:(P.grip||P.open?.72:.4)*dim,r:2.6*s,wob:.8,cap:.85});
  ink([z(-2.1,12),z(-2.2,17)],.9,.9,.2);ink([z(2.1,12),z(2.2,17)],.9,.9,.2);ink([z(0,12),z(0,18)],.9,.9,.2);ink([z(-6,11),z(0,12.4),z(6,11)],1,.45,.5)}
 R.rub(c=>{for(let i=0;i<7;i++){const t=i/6,p=mix(b,pr,t,rr(6,11)),e=rr(9,20);line(c,[p,[p[0]+e*.4*s,p[1]+e*s]],rr(1.2,2.6)*s)}},{p:.6,col:[16,16,17],soft:.8*s,wob:5});
 R.op(()=>{sd=keep})}
const spot=(x,y,rx,ry,pw=1)=>(X,Y)=>Math.max(0,1-(((X-x)/rx)**2+((Y-y)/ry)**2))**pw;
const SX=118,SY=125,SPR={},sprite=(P,f,s,dim)=>{const id=JSON.stringify([P,f,s,dim]);let c=SPR[id];if(!c){if(Object.keys(SPR).length>8)for(const o in SPR)if(SPR[o].ok&&SPR[o].tk!==token)delete SPR[o];c=SPR[id]=document.createElement('canvas');const R=new Rock(c,SX*2*s,318*s,1);climber(R,SX*s,SY*s,s,P,f,dim);job(R.run(),()=>{c.ok=1},()=>c.tk!==token&&delete SPR[id])}c.tk=token;return c};
const steps=(R,q,s,v)=>['fl','fr'].forEach((k,i)=>hold(R,q.x+(q.P[k][0]+(i?6:-6))*q.f*s,q.y+(q.P[k][1]+19)*s,.27*s,v+i));
function palm(R,x,y,s=1,rot=0,mir=1){R.rub(c=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s*mir,s);blobP(c,[[-34,-16],[-10,-30],[16,-29],[35,-14],[33,16],[17,34],[-15,35],[-34,14]]);for(const f of FI)limb(c,[[f[0],f[1]+6],[f[2]*.95,f[3]*.86],[f[4]*.95,f[5]*.86]],[9.5,9,7.5]);limb(c,[[-24,12],[-46,-2],[-56,-16]],[10,9,7]);c.globalCompositeOperation='destination-out';c.globalAlpha=.4;c.beginPath();c.ellipse(3,8,13,10,.3,0,7);c.fill();c.restore()},{p:.78,wob:5,soft:1.6*s});R.rub(c=>{c.beginPath();c.arc(x,y-14*s,50*s,0,7);c.fill()},{p:.36,soft:15*s})}
  const mk = cls => { const c = document.createElement('canvas'); c.className = cls; return c; };
  let timers = [], base = null, key = '', token = 0, want = '', shown = '';

  /* up to seven holds are in view; on a longer course the wall slides up with the climber */
  function plan(w, h, s) {
    const wide = w > 860, n = Math.min(7, s.total), cur = s.now < 0 ? s.total - 1 : s.now, from = Math.max(0, Math.min(s.total - n, cur - 3));
    const gap = h * (wide ? .68 : .66) / (n - 1 || 1), ms = Math.min(1.05, Math.max(.5, gap / (wide ? 80 : 78))), cx = w * (wide ? .27 : .4);
    const H = Array.from({ length: n }, (_, i) => [cx + (i % 2 ? 64 : -64) * ms + [0, 6, 8, 12, -4, 2, 5][i] * ms, h * (wide ? .79 : .78) - i * gap]);
    return { w, h, wide, n, from, ms, cx, H, W: wide ? w * .7 : w };
  }
  function wall(p, k) {
    const id = [p.w, p.h, p.n, p.from, k].join();
    if (id === key) return base;
    key = id; base = mk('');
    const { w, h, wide, H, ms } = p, R = new Rock(base, p.W, h, k), it = base;
    R.face((x, y) => wide ? clamp((w * .62 - x + Math.sin(y * .011) * 60) / 300) * (.55 + .45 * y / h) : clamp(y / 130) * clamp((w * .94 - x) / 130) * .95, { seed: 6 + p.from, cell: wide ? 150 : 100 });
    const keep = sd; sd = 42 + p.from;
    const cr = crack(wide ? [w * .5, h + 10] : [w * .8, h + 8], wide ? [w * .43, -10] : [w * .7, h * .12], wide ? 100 : 40, 6);
    sd = keep;
    vein(R, cr, 3, wide ? 11 : 6);
    for (let i = 1; i < H.length; i++) steps(R, grab(H[i], H[i - 1], ms), ms, i * 2 + 30);
    H.forEach((q, i) => hold(R, ...q, ms * .74, i + 3 + p.from));
    job(R.run(), () => { it.ok = 1; }, () => it !== base);
    return base;
  }
  const seat = (p, now) => {
    const i = (now < 0 ? p.from + p.n - 1 : now) - p.from, m = p.ms;
    if (i < 1) return { P: STAND, f: 1, x: p.cx + 118 * m, y: p.h - 176 * m };
    return grab(p.H[i], p.H[i - 1], m);
  };
  function chalk(R, p, done, now) {
    p.H.forEach((q, i) => {
      const o = i + p.from, m = p.ms;
      if (done[o] || o === now) { R.op(() => { sd = 90 + o * 17; }); slip(R, q[0] + (done[o] ? 46 : 12) * m * (i % 2 ? 1 : -1), q[1] + 16 * m, .68 * m, (done[o] ? 62 : 104) * m, .95); }
      if (o === now && !done[o]) slip(R, q[0] - 26 * m, q[1] + 15 * m, .6 * m, 66 * m, .8);
      if (done[o]) { R.op(() => { sd = o * 31; }); palm(R, q[0], q[1], .72 * m, i % 2 ? .1 : -.1, i % 2 ? -1 : 1); }
    });
  }
  /* everything is drawn off the page, in slices, and put in place only when it is whole: nothing blinks */
  function art(host, s) {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    const k = Math.min(2, devicePixelRatio || 1) > 1.4 ? 1.3 : w > 860 ? .85 : 1.2, p = plan(w, h, s);
    const name = (done, now) => [w, h, k, p.n, p.from, now, done.map(Number).join('')].join(), end = name(s.done, s.now);
    const move = s.moved >= 0 && s.done[s.moved] && !calm;
    if (!move && end === want) return;
    timers.forEach(clearTimeout); timers = [];
    want = end;
    const tk = ++token, dead = () => tk !== token, src = wall(p, k), css = `inline-size:${p.W}px;block-size:${h}px`;
    const off = (z, q) => [(q.x - SX * p.ms) * k, (q.y - SY * p.ms) * k];
    /* the chalk layer and the climber for one state */
    const make = (done, now, then) => {
      const ch = mk('gr-chalk'), R = new Rock(ch, p.W, h, k), q = seat(p, now), z = sprite(q.P, q.f, p.ms * k, 1);
      ch.style.cssText = css; chalk(R, p, done, now);
      job(R.run(), () => then({ ch, q, z }), dead);
    };
    const place = (mn, L, glide) => {
      const z = L.z, q = L.q;
      if (glide) { mn.style.transition = ''; mn.getBoundingClientRect(); }
      mn.width = z.width; mn.height = z.height; mn.getContext('2d').drawImage(z, 0, 0);
      mn.style.cssText = `inline-size:${z.width / k}px;block-size:${z.height / k}px;left:${q.x - SX * p.ms}px;top:${q.y - SY * p.ms}px${glide ? '' : ';transition:none'}`;
    };
    const show = (L, id) => {
      const wl = mk('gr-wall'), mn = mk('gr-man');
      wl.width = src.width; wl.height = src.height; wl.style.cssText = css; wl.getContext('2d').drawImage(src, 0, 0);
      place(mn, L); host.replaceChildren(wl, L.ch, mn); shown = id;
    };
    if (!move) { make(s.done, s.now, L => show(L, end)); return; }
    const was = s.done.map((d, i) => d && i !== s.moved), old = Math.max(p.from, was.indexOf(false)), first = name(was, old), t0 = performance.now();
    const climb = A => make(s.done, s.now, B => {
      timers.push(setTimeout(() => {
        const ch = host.children[1], mn = host.children[2], g = ch.getContext('2d');
        shown = '';
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .22; g.drawImage(A.z, ...off(A.z, A.q)); g.globalAlpha = 1;
        place(mn, B, true);
        timers.push(setTimeout(() => {
          const r = B.ch.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha = .2; r.drawImage(A.z, ...off(A.z, A.q)); r.globalAlpha = 1;
          ch.replaceWith(B.ch); shown = end;
        }, 660));
      }, Math.max(0, 160 - (performance.now() - t0))));
    });
    if (shown === first && host.children.length === 3) {
      const q = seat(p, old), z = sprite(q.P, q.f, p.ms * k, 1);
      if (z.ok) { climb({ q, z }); return; }
    }
    make(was, old, A => { show(A, first); climb(A); });
  }

  /* one hold on its own patch of rock */
  const kept = {};
  const stamp = (host, c) => { const d = mk(''); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); host.replaceChildren(d); };
  function patch(host, st, i) {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    const id = [st, i % 9, w, h].join();
    let c = kept[id];
    host._id = id;
    if (!c) {
      c = kept[id] = mk(''); c.hosts = [];
      const W = 150, H = W * h / w, R = new Rock(c, W, H, w * Math.min(2, devicePixelRatio || 1) / W), x = W * (i % 2 ? .54 : .46), y = H * (st === 'done' ? .6 : st === 'now' ? .36 : .46);
      R.face(spot(W * .5, H * .5, W * .54, H * .56, .7), { seed: 60 + i % 9, cell: 74, gain: 1.05 });
      hold(R, x, y, .8, i % 9 + 2);
      R.op(() => { sd = 7 + i; });
      if (st === 'now') { slip(R, x + 4, y + 14, .72, 62, 1.1); slip(R, x - 34, y + 12, .5, 36, .9); }
      if (st === 'done') { slip(R, x + (i % 2 ? -52 : 52), y + 12, .46, 32, .9); print(R, x, y, .62, i % 2 ? .1 : -.1, 1.25, i % 2 ? -1 : 1); }
      job(R.run(), () => { c.ok = 1; c.hosts.forEach(e => e._id === id && stamp(e, c)); c.hosts = null; });
    }
    if (c.ok) stamp(host, c); else c.hosts.push(host);
  }
  window.bwcBook = { art, mark: (host, st, i) => patch(host, st, i), write: (host, on, i) => patch(host, on ? 'done' : 'no', +i || 0) };
})();
