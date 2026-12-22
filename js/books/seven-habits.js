/* seven-habits: the page drawings, ported from the brand book. An engraved compass: a lesson that was done is a red notch
   cut into a ring (first half inside, the rest outside), and the needle rests on the lesson that is open now. */
(function () {
'use strict';
const NAVY='#17324D',SANG='#8C3B1E',ROSE='#D2996F',WASH='#F8F0DD',TAU=Math.PI*2,S=290,C=S/2,R=133;
const D=()=>Math.min(2,window.devicePixelRatio||1),still=window.matchMedia('(prefers-reduced-motion: reduce)');
const NO=new Float32Array(65536);{let s=19;for(let i=0;i<65536;i++){s=(s*48271)%2147483647;NO[i]=s/2147483647}}
function soft(x,y){const X=Math.floor(x),Y=Math.floor(y);x-=X;y-=Y;x*=x*(3-2*x);y*=y*(3-2*y);const g=(a,b)=>NO[((X+a)&255)+((Y+b)&255)*256];const p=g(0,0)+(g(1,0)-g(0,0))*x,q=g(0,1)+(g(1,1)-g(0,1))*x;return p+(q-p)*y}
// heavy drawing runs in short slices, so the page never waits for it; whoever asked for a plate is called back when all are printed
const jobs=[],wait=new Map();let busy=0;
function pump(){const t=performance.now();while(jobs.length){const j=jobs[0];let r;try{r=j.dead&&j.dead()?{done:1}:j.it.next()}catch(e){console.warn('[seven-habits]',e);r={done:1}}if(r.done)jobs.shift();if(performance.now()-t>8)break}if(jobs.length)return setTimeout(pump,0);busy=0;const w=[...wait.values()];wait.clear();w.forEach(f=>f())}
function job(it,dead){jobs.push({it,dead});if(!busy){busy=1;setTimeout(pump,0)}}
// ---- the plate. every shape is laid on three sheets: darkness, hand colour and outline. then the burin turns darkness into lines
class Plate {
 constructor(w,h,k){Object.assign(this,{w,h,k});this.s=['t','c','l'].map(n=>{const v=document.createElement('canvas');v.width=Math.round(w*k);v.height=Math.round(h*k);const x=v.getContext('2d',{willReadFrequently:true});x.setTransform(k,0,0,k,0,0);x.lineJoin=x.lineCap='round';return this[n]=x});this.t.fillStyle='rgb(255,0,0)';this.t.fillRect(0,0,w,h);this.on=[]}
 tone(d,c=0){return`rgb(${Math.round(255*(1-d))},${c*30},0)`}
 // o: d darkness, g [x0,y0,x1,y1,d0,d1,(dmid)], cls hatch direction, w wash, l outline
 put(p,o={}){const q=typeof p=='string'?new Path2D(p):p,{t,c,l}=this;let f=this.tone(o.d||0,o.cls);if(o.g){const[x0,y0,x1,y1,a,b,m]=o.g;f=t.createLinearGradient(x0,y0,x1,y1);f.addColorStop(0,this.tone(a,o.cls));if(m!=null)f.addColorStop(.5,this.tone(m,o.cls));f.addColorStop(1,this.tone(b,o.cls))}if(o.r){const[x,y,r,a,b,fx=-.35,fy=-.4]=o.r;f=t.createRadialGradient(x+r*fx,y+r*fy,r*.05,x,y,r);f.addColorStop(0,this.tone(a,o.cls));f.addColorStop(.45,this.tone(a+(b-a)*.25,o.cls));f.addColorStop(1,this.tone(b,o.cls))}
  t.fillStyle=f;t.fill(q);for(const x of[c,l]){x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.fill(q);x.globalCompositeOperation='source-over'}
  if(o.w){c.fillStyle=o.w;c.fill(q)}if(o.l!==0){l.strokeStyle='#000';l.lineWidth=o.l||2;l.stroke(q)}return this}
 cut(p,w=2){const q=typeof p=='string'?new Path2D(p):p;this.l.strokeStyle='#000';this.l.lineWidth=w;this.l.stroke(q);return this}
 rub(p,w){const q=typeof p=='string'?new Path2D(p):p;this.l.globalCompositeOperation='destination-out';this.l.lineWidth=w;this.l.stroke(q);this.l.globalCompositeOperation='source-over';return this}
 band(p,w,o={}){const q=new Path2D(p);this.l.strokeStyle='#000';this.l.lineWidth=w+4;this.l.stroke(q);this.rub(q,w);this.t.strokeStyle=this.tone(o.d||0,o.cls);this.t.lineWidth=w+2;this.t.stroke(q);if(o.w){this.c.strokeStyle=o.w;this.c.lineWidth=w;this.c.stroke(q)}return this}
 at(x,y,s,f,a){for(const c of this.s){c.save();c.translate(x,y);c.rotate(f||0);c.scale(...(Array.isArray(s)?s:[s,s]))}a(this);for(const c of this.s)c.restore();return this}
 clip(p,a){const q=typeof p=='string'?new Path2D(p):p;for(const c of this.s){c.save();c.clip(q)}a(this);for(const c of this.s)c.restore();return this}
 *print(v,{cx=this.w/2,cy=this.h/2,period=4.7,ink=[23,50,77],mask}={},box){const W=this.t.canvas.width,H=this.t.canvas.height,k=this.k,T=this.t.getImageData(0,0,W,H).data,L=this.l.getImageData(0,0,W,H).data,C=this.c.getImageData(0,0,W,H).data,out=new ImageData(W,H),o=out.data,P=period;
  const at=(A,x,y,c)=>{x=x<0?0:x>=W?W-1:x|0;y=y<0?0:y>=H?H-1:y|0;return A[(y*W+x)*4+c]};
  const B=box||[0,0,this.w,this.h],i0=Math.max(0,Math.floor((B[0]-8)*k)),j0=Math.max(0,Math.floor((B[1]-8)*k)),i1=Math.min(W,Math.ceil((B[2]+8)*k)),j1=Math.min(H,Math.ceil((B[3]+8)*k));yield;
  for(let j=j0;j<j1;j++){if(!(j&7))yield;for(let i=i0;i<i1;i++){const x=i/k,y=j/k,n1=soft(x*.045,y*.045),n2=soft(x*.05+40,y*.05+9),dx=(n1-.5)*3.2*k,dy=(n2-.5)*3.2*k,sx=i+dx,sy=j+dy,d=1-at(T,sx,sy,0)/255,cl=Math.round(at(T,sx,sy,1)/30);let a=0;
   if(d>.045){let u,v;const rx=x-cx,ry=y-cy;if(cl==1){u=y+3*Math.sin(x*.03);v=(x+y)*.707}else if(cl==2){u=Math.hypot(rx,ry);v=(x+y)*.707}else if(cl==3){u=x;v=y}else if(cl==4){u=(x-y)*.707;v=(x+y)*.707}else if(cl==5){u=Math.atan2(ry,rx)*46;v=Math.hypot(rx,ry)}else if(cl==6){u=Math.hypot(x-cx+150,y-cy+190);v=Math.hypot(x-cx-170,y-cy+150)}else{u=(x+y)*.707;v=(x-y)*.707}
    u+=n2*2.4;const w=Math.min(.8,d*.92)*(.72+.56*soft(x*.13,y*.13))*P*.5,q=Math.abs(u/P-Math.floor(u/P)-.5)*P;a=Math.max(0,Math.min(1,(w-q)*k*1.1+.45))*(d<.12?Math.min(1,(soft((x+y)*.021+Math.floor(u/P)*7.3,Math.floor(u/P)*3.7)-.2)*6):1);if(a<0)a=0;
    if(d>.52){const w2=(d-.5)*1.15*P*.5,q2=Math.abs(v/P-Math.floor(v/P)-.5)*P;a=Math.max(a,Math.min(1,(w2-q2)*k*1.1+.45))}}
   const la=at(L,sx,sy,3)/255*(.5+.8*soft(x*.21+7,y*.21));a=Math.max(a,Math.min(1,la*1.6-.18));if(a<0)a=0;
   const m=i-2.2*k,n=j+1.6*k,ca=at(C,m,n,3)/255*(.44+.3*soft(x*.022+3,y*.022)),z=(j*W+i)*4,A=a*.94+ca*(1-a*.94);if(A>0){for(let c=0;c<3;c++)o[z+c]=(ink[c]*a*.94+at(C,m,n,c)*ca*(1-a*.94))/A;o[z+3]=A*255}}}
  yield;v.width=W;v.height=H;v.getContext('2d').putImageData(out,0,0)}
}
const O=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p};
const pol=(x,y,r,a)=>[x+r*Math.sin(a),y-r*Math.cos(a)];
const poly=(...p)=>{const q=new Path2D();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();return q};
const deg=a=>a*Math.PI/180;
// ---- instruments
function ringAt(E,x,y,R,r,{n=72,d=.1,w,major=6}={}){const p=new Path2D();p.arc(x,y,R,0,TAU);p.arc(x,y,r,0,TAU,true);E.put(p,{d,cls:2,w});for(let i=0;i<n;i++){const a=i/n*TAU,b=i%major==0,g=(R-r);const[u,v]=pol(x,y,R-g*.1,a),[m,q]=pol(x,y,R-g*(b?.62:.34),a);E.cut(`M${u} ${v}L${m} ${q}`,b?2.4:1.3)}}
function notch(E,x,y,r0,r1,a,s=1){const wd=(r1-r0)*.2*s,[ax,ay]=pol(x,y,r0,a),[bx,by]=pol(x,y,r1,a),px=Math.cos(a),py=Math.sin(a),[mx,my]=pol(x,y,r0+(r1-r0)*.62,a);
 E.put(poly([ax,ay],[mx-px*wd*.55,my-py*wd*.55],[mx-px*wd*1.7,my-py*wd*1.7],[bx,by],[mx+px*wd*1.7,my+py*wd*1.7],[mx+px*wd*.55,my+py*wd*.55]),{d:.16,cls:0,w:SANG,l:2.4});E.put(poly([ax,ay],[mx-px*wd*.55,my-py*wd*.55],[mx-px*wd*1.7,my-py*wd*1.7],[bx,by]),{d:.72,cls:4,w:SANG,l:1.6})}
function needle(E,x,y,R,a,w=.1){E.at(x,y,1,a,e=>{const b=R*w;e.put(poly([0,-R],[b,0],[0,0]),{d:.12,w:SANG});e.put(poly([0,-R],[-b,0],[0,0]),{d:.7,cls:3,w:SANG});e.put(poly([0,R*.72],[b,0],[0,0]),{d:.05});e.put(poly([0,R*.72],[-b,0],[0,0]),{d:.5,cls:3});e.put(O(0,0,b*.9),{r:[0,0,b,.05,.7],cls:6,w:ROSE});e.put(O(0,0,b*.25),{d:.9})})}
const ANG=[-52,64,186,12,132,252].map(deg);
function dial(E,x,y,R,done=[],opt={}){if(opt.outer!==0){ringAt(E,x,y,R,R*.8,{n:opt.n||120,major:10,w:'#E3C79A'});}if(opt.inner!==0){ringAt(E,x,y,R*.66,R*.5,{n:opt.m||60,major:5,w:'#C9D3BF',d:.16});}
 for(let i=0;i<8&&opt.rose!==0;i++){const a=i*TAU/8,l=R*(i%2?.26:.4),[tx,ty]=pol(x,y,l,a),[p,q]=pol(x,y,R*.1,a+.4),[u,v]=pol(x,y,R*.1,a-.4);E.put(poly([tx,ty],[p,q],[x,y]),{d:.55,cls:4,l:1.3});E.put(poly([tx,ty],[u,v],[x,y]),{d:.03,l:1.3})}
 done.forEach(i=>notch(E,x,y,i<3?R*.46:R*.76,i<3?R*.72:R*1.07,ANG[i]))}

// ---- the page
const spot=(i,n)=>{if(n==6)return ANG[i];const h=Math.ceil(n/2),q=i<h;return q?deg(-52)+TAU*i/h:deg(12)+TAU*(i-h)/(n-h)};
const inner=(i,n)=>i<Math.ceil(n/2);
const shop={};
// back: the shape is first knocked out of what lies under it, as on one plate
// a plate is printed in the queue; until v.ok it is not to be drawn. box: where its ink is, in plate units
let size=0;
function plate(key,w,h,k,f,o,back,box,keep){key+=k.toFixed(3);let v=shop[key];if(v)return v;v=shop[key]=document.createElement('canvas');job(function*(){const E=new Plate(w,h,k);f(E);yield;yield*E.print(v,o||{},box);if(back){const c=v.getContext('2d');c.setTransform(k,0,0,k,0,0);c.globalCompositeOperation='destination-over';c.fillStyle=WASH;c.fill(back)}v.ok=1}(),()=>!keep&&k!==size&&delete shop[key]);return v}
const base=k=>plate('dial',S,S,k,E=>dial(E,C,C,R,[],{n:72,m:48}));
const hand=k=>{const b=R*.56*.13,r=R*.56;return plate('hand',S,S,k,E=>needle(E,C,C,r,0,.13),0,poly([C,C-r],[C+b,C],[C,C+r*.72],[C-b,C]),[C-b,C-r,C+b,C+r*.72])};
const cut=(i,n,k)=>{const q=inner(i,n),a=spot(i,n),r0=R*(q?.46:.76),r1=R*(q?.72:1.07),wd=(r1-r0)*.2,m=pol(C,C,r0+(r1-r0)*.62,a),x=Math.cos(a),y=Math.sin(a),P=[pol(C,C,r0,a),[m[0]-x*wd*1.7,m[1]-y*wd*1.7],pol(C,C,r1,a),[m[0]+x*wd*1.7,m[1]+y*wd*1.7]],X=P.map(p=>p[0]),Y=P.map(p=>p[1]);
 return plate('cut'+i+'/'+n+'/',S,S,k,E=>notch(E,C,C,r0,r1,a),0,poly(...P),[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)])};
function canvas(host,w,h){let v=host.querySelector('canvas');if(!v){v=document.createElement('canvas');host.appendChild(v)}v.width=w;v.height=h;return v.getContext('2d')}
let raf=0,rest=null;
function art(host,s){
 const w=host.clientWidth;if(!w)return;
 const k=w/S*D(),W=Math.round(S*k),m=W/2,n=s.total;size=k;
 // while a plate is still being printed the picture on the page stays as it is
 if(![base(k),hand(k),...s.done.map((on,i)=>on&&cut(i,n,k))].every(v=>!v||v.ok)){wait.set(host,()=>art(host,s));rim();return}
 wait.delete(host);cancelAnimationFrame(raf);const to=s.now<0?spot(s.moved>=0?s.moved:n-1,n):spot(s.now,n),from=rest==null?to:rest;
 let turn=((to-from)%TAU+TAU*1.5)%TAU-Math.PI;rest=to;
 const fresh=s.moved>=0&&s.done[s.moved]&&!still.matches?s.moved:-1,c=canvas(host,W,W),dialV=base(k),handV=hand(k);
 const cuts=s.done.map((on,i)=>on?cut(i,n,k):null);
 const draw=t=>{ // seconds. the burin cuts from the centre outward, then the needle looks for its next rest
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,W);c.drawImage(dialV,0,0,W,W);
  cuts.forEach((v,i)=>{if(!v)return;c.save();if(i===fresh&&t<.5){const q=inner(i,n),u=1-Math.pow(1-t/.5,3);c.beginPath();c.arc(m,m,R*k*((q?.45:.75)+(q?.29:.34)*u),0,TAU);c.clip()}c.drawImage(v,0,0,W,W);c.restore()});
  const q=Math.max(0,t-.5),a=fresh<0||t>=1.45?to:from+turn*(1-Math.exp(-4.6*q)*Math.cos(9*q)*Math.min(1,(1.45-t)*5));
  c.translate(m,m);c.rotate(a);c.drawImage(handV,-m,-m,W,W)};
 if(fresh<0)draw(9);else{const t0=performance.now();(function go(){const t=(performance.now()-t0)/1000;draw(t);if(t<1.45)raf=requestAnimationFrame(go)})()}
 rim()}
const KIND={no:0,now:E=>{E.put(poly([26,14],[34,58],[26,58]),{d:.1,w:SANG});E.put(poly([26,14],[18,58],[26,58]),{d:.75,cls:3,w:SANG})},done:E=>notch(E,26,104,58,103,0,1.1)};
function mark(host,st){const k=D(),v=plate('m'+st,52,60,k,E=>{ringAt(E,26,104,92,66,{n:54,major:6,w:'#E3C79A'});KIND[st]&&KIND[st](E)},{cx:26,cy:104,period:4},0,0,1);if(!v.ok){wait.set(host,()=>mark(host,st));return}wait.delete(host);canvas(host,v.width,v.height).drawImage(v,0,0)}
// the graduated edge under the lesson title, and the quiet grain of the vellum
let rimW=0;const root=document.documentElement;
function rim(){const W=root.clientWidth;if(W===rimW)return;rimW=W;job(function*(){const big=W>960,h=big?110:60,H=h+2,v=document.createElement('canvas'),d=D();v.width=W*d;v.height=H*d;const c=v.getContext('2d');c.scale(d,d);c.strokeStyle=NAVY;const A=W/2,n=Math.round(W/9);c.lineWidth=1.8;c.beginPath();
 for(let i=1;i<200;i++){const a=i/200*Math.PI;c.lineTo(A-A*Math.cos(a),h*Math.sin(a)-1)}c.stroke();
 for(let i=1;i<n;i++){const x=i/n*W,u=(x-A)/A,g=Math.sqrt(1-u*u),y=h*g,nx=-u*h/A,ny=-g,l=Math.hypot(nx,ny)||1,L=(i%10==0?24:i%5==0?16:9)*(big?1:.7);if(g/l<.35)continue;c.lineWidth=i%5?1:1.8;c.beginPath();c.moveTo(x+nx/l*4,y+ny/l*4-1);c.lineTo(x+nx/l*(4+L),y+ny/l*(4+L)-1);c.stroke()}
 yield;if(W===rimW)root.style.setProperty('--rim','url('+v.toDataURL()+')')}())}
job(function*(){const v=document.createElement('canvas');v.width=v.height=256;const c=v.getContext('2d'),d=c.createImageData(256,256);for(let i=0;i<65536;i++){const m=NO[(i*7+(i>>8)*13)&65535];d.data.set([120,84,40,m>.93?26:m*7],i*4)}c.putImageData(d,0,0);yield;root.style.setProperty('--grain','url('+v.toDataURL()+')')}());
window.bwcBook={art,mark,write:(host,on)=>mark(host,on?'done':'no')};
})();
