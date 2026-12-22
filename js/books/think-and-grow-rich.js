/* think-and-grow-rich: the page drawings, ported from the brand book. Heat is born in the ember and climbs a ray.
   Ten lessons are ten rays, lit from the axis outward. The eleventh, the practice, is the ember: once it was done it carries a flame. */
(function () {
'use strict';
const TAU=Math.PI*2,lim=v=>v<0?0:v>1?1:v,sm=t=>(t=lim(t),t*t*(3-2*t));
const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* temperature to colour */
const HOT=new Uint8ClampedArray(768);(()=>{const p=[[0,20,9,5],[.18,52,18,8],[.4,134,38,10],[.6,216,97,31],[.8,249,168,74],[1,255,241,206]];for(let i=0;i<256;i++){const t=i/255;let k=0;while(k<4&&t>p[k+1][0])k++;const f=(t-p[k][0])/(p[k+1][0]-p[k][0]);for(let j=0;j<3;j++)HOT[i*3+j]=p[k][j+1]+(p[k+1][j+1]-p[k][j+1])*f}})();
/* long drawing is done in short turns between other work, so the page never waits for it */
const T={until:Infinity},late=()=>performance.now()>T.until,turns=(g,done)=>{const o={off:false};setTimeout(function go(){if(o.off)return;T.until=performance.now()+10;const r=g.next();T.until=Infinity;if(r.done)done(r.value);else setTimeout(go,0)},0);return o};
/* cloud noise, sparks of grain, and the checked surface of burnt timber. They are filled first; every drawing waits for them */
const CL=new Float32Array(65536),GN=new Float32Array(65536),CK=new Float32Array(65536);let ready=0;
function* tables(){const r=dice(11);let am=.55;for(const n of[4,8,16,32]){const g=Float32Array.from({length:n*n},r),c=256/n;for(let y=0;y<256;y++){const gy=y/c|0,fy=sm(y/c-gy),a=gy*n,b=(gy+1)%n*n;for(let x=0;x<256;x++){const gx=x/c|0,fx=sm(x/c-gx),h=(gx+1)%n,t=g[a+gx]+(g[a+h]-g[a+gx])*fx,u=g[b+gx]+(g[b+h]-g[b+gx])*fx;CL[y*256+x]+=am*(t+(u-t)*fy)}}am/=2;if(late())yield}for(let i=0;i<65536;i++){CL[i]=lim((CL[i]-.5)*1.8+.5);GN[i]=r()}
yield;const nx=9,ny=6,P=Array.from({length:nx*ny},()=>[r(),r()]);for(let y=0;y<256;y++){if(!(y&7)&&late())yield;for(let x=0;x<256;x++){const u=x/256*nx,v=y/256*ny,cx=u|0,cy=v|0;let a=9,b=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=P[((cy+j+ny)%ny)*nx+(cx+i+nx)%nx],dx=cx+i+.15+p[0]*.7-u,dy=cy+j+.15+p[1]*.7-v,d=Math.max(Math.abs(dx),Math.abs(dy))*.6+Math.hypot(dx,dy)*.4;if(d<a){b=a;a=d}else if(d<b)b=d}CK[y*256+x]=lim((b-a)*3.2)}}}
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
/* every solid thing: copper, char, ash, raw wood, flame, paper. heat = {x,y,r,a,b}: a at the source, b at distance r */
function cast(c,ps,o){ps=Array.isArray(ps[0][0])?ps:[ps];let k=c._k,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of ps)for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}const wob=o.wob??({cu:0,char:2.4,ash:3,raw:1.6,fire:7,paper:9})[o.m],pd=wob+(o.m=='fire'?10:3);x0-=pd;y0-=pd;x1+=pd;y1+=pd;const ar=(x1-x0)*(y1-y0)*k*k,mx=o.max||150000;if(ar>mx)k*=Math.max(.5,Math.sqrt(mx/ar));const w=Math.ceil((x1-x0)*k),h=Math.ceil((y1-y0)*k);if(w<2||h<2)return;
const A=cvs(w,h),a=A.getContext('2d',{willReadFrequently:true});a.scale(k,k);a.translate(-x0,-y0);a.beginPath();for(const p of ps){p.forEach((q,i)=>i?a.lineTo(q[0],q[1]):a.moveTo(q[0],q[1]));a.closePath()}a.fill();
const f=Math.max(1.4,(o.rim||3)*k),sw=Math.max(2,Math.ceil(w/f)),sh=Math.max(2,Math.ceil(h/f)),z=cvs(sw+4,sh+4);z.getContext('2d',{willReadFrequently:true}).drawImage(A,0,0,w,h,2,2,sw,sh);const V=cvs(w,h),v=V.getContext('2d',{willReadFrequently:true});v.drawImage(z,2,2,sw,sh,0,0,w,h);
const M=a.getImageData(0,0,w,h).data,B=v.getImageData(0,0,w,h).data,im=a.createImageData(w,h),D=im.data,H=o.heat||{x:0,y:0,r:1,a:0,b:0},sd=(o.s||1)*37&255,wk=wob*k*2,ca=Math.cos(o.ang||0),sa=Math.sin(o.ang||0),s1=.9/k,s2=1.7/k,m=o.m,hx=(H.x-x0)*k,hy=(H.y-y0)*k,ir=1/(H.r*k),e=Math.max(1,Math.round(1.2*k)),cg=(o.cg||.7)/k*2;
const rows=(ya,yb)=>{for(let y=ya,i=ya*w*4;y<yb;y++)for(let x=0;x<w;x++,i+=4){const n1=CL[((y*s2+sd&255)<<8)|(x*s2+sd&255)],n2=CL[((y*s2+sd+99&255)<<8)|(x*s2+sd+50&255)];let X=x+(n1-.5)*wk|0,Y=y+(n2-.5)*wk*(m=='fire'?1.6:1)|0;X=X<0?0:X>=w?w-1:X;Y=Y<0?0:Y>=h?h-1:Y;const j=(Y*w+X)*4+3,al=m=='fire'?B[j]:M[j];if(!al)continue;const dx=x-hx,dy=y-hy,ds=lim(Math.sqrt(dx*dx*(H.sx||1)+dy*dy)*ir),n=CL[((y*s1+sd*3&255)<<8)|(x*s1+sd&255)],g=GN[((y+sd&255)<<8)|(x&255)];let t=H.a+(H.b-H.a)*Math.pow(ds,H.p||.8),r,G,b;
if(m=='fire'){const u=lim(B[j]/255*1.5-.2),T=lim((o.T||.7)-.14*(1-u)-.16*ds+(n-.5)*.16)*255|0;D[i]=HOT[T*3];D[i+1]=HOT[T*3+1];D[i+2]=HOT[T*3+2];D[i+3]=255*lim(u*1.8)*(o.al||1);continue}
if(m=='cu'){const an=Math.atan2(dy,dx),st=o.rad?GN[((an*220&255)<<8)|((ds*5+sd)&255)]*.6+CL[((an*90&255)<<8)|((ds*20)&255)]*.4:CL[(((o.v?x:y)*9/k+sd&255)<<8)|(((o.v?y:x)*.35/k+sd)&255)],bv=(B[Math.max(3,j-e*4*w)]-B[Math.min(B.length-1,j+e*4*w)])/255,ed=1-lim(B[j]/255*1.9-.9),L=.34+.36*st+.3*n-bv*.75+ed*.42;t=lim(t+(st-.5)*.12*(t>.05)+(n-.5)*.1*(t>.05)-ed*.1*t);const T=t*255|0,c1=1-lim(t*2.6);r=122*L*c1+HOT[T*3]*lim(t*2.6);G=66*L*c1+HOT[T*3+1]*lim(t*2.6);b=38*L*c1+HOT[T*3+2]*lim(t*2.6);if(t>.2){r+=ed*40;G+=ed*30}}
else if(m=='char'||m=='raw'){const U=(x*ca+y*sa)*cg,W=(y*ca-x*sa)*cg,c0=CK[((W*1.15+(n-.5)*14+sd&255)<<8)|(U*.62+(n2-.5)*14+sd*2&255)],gr=CL[((W*5&255)<<8)|(U*.5+sd&255)],ed=1-lim(B[j]/255*2-1),cr=lim(1-c0*3.1),gl=o.core?lim(t*1.7-lim((n-.6)*3.4)*.75+cr*.5):lim(t*1.25+(n-.5)*.4)*lim(cr*1.2+Math.max(0,t-.55)*1.9);if(m=='raw'){const w2=GN[((y+sd&255)<<8)|(x*.05+sd&255)],L=.62+.3*n+.16*w2-ed*.3;r=196*L;G=142*L;b=86*L}else{const L=(.3+.7*lim(c0*2.6))*(.3+.75*n+.65*gr)+ed*.2+(g-.5)*.14;r=48*L;G=32*L;b=25*L;const as=(o.ash||0)*lim(n*1.6-.25)*lim(c0*2);r+=(128-r)*as;G+=(116-G)*as;b+=(106-b)*as}const T=lim(t*.85+cr*.2)*255|0;r+=(HOT[T*3]-r)*gl;G+=(HOT[T*3+1]-G)*gl;b+=(HOT[T*3+2]-b)*gl}
else if(m=='ash'){const ed=1-lim(B[j]/255*2-1),L=.42+.5*n+(g-.5)*.34-ed*.2,gl=t*lim(1.35-n*1.4);r=150*L;G=138*L;b=128*L;const T=lim(t)*255|0;r+=(HOT[T*3]-r)*gl;G+=(HOT[T*3+1]-G)*gl;b+=(HOT[T*3+2]-b)*gl}
else{const q=CL[((y*s1*.43+sd&255)<<8)|(x*s1*.31+90&255)],d=lim((B[j]/255-.5)*2),u=lim(d*1.5+(n-.5)*.5),L=.93+.08*q+.03*n+(g-.5)*.04;r=243*L;G=223*L;b=172*L;const bn=lim(1-u*1.35);r+=(74-r)*lim(bn*1.5);G+=(34-G)*lim(bn*1.6);b+=(14-b)*lim(bn*1.7);const gz=lim((.16-d)*7)*lim(n*2-.7);r+=(240-r)*gz;G+=(110-G)*gz;b+=(34-b)*gz}
D[i]=r;D[i+1]=G;D[i+2]=b;D[i+3]=al}},
end=()=>{a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,w,h);a.putImageData(im,0,0);c.save();if(o.op||m=='fire')c.globalCompositeOperation=o.op||'lighter';c.drawImage(A,x0,y0,w/k,h/k);c.restore()};
if(o.part)return{h,rows,end};rows(0,h);end()}
const halo=(c,x,y,r,a=.5,sx=1)=>{c.save();c.translate(x,y);c.scale(sx,1);c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(255,150,60,${a})`);g.addColorStop(.3,`rgba(216,97,31,${a*.45})`);g.addColorStop(1,'rgba(120,30,5,0)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()};
/* light bleeds around whatever is hot */
function bloom(c,a=.4){const v=c.canvas,z=cvs(v.width/14,v.height/14);z.getContext('2d').drawImage(v,0,0,z.width,z.height);c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='lighter';c.globalAlpha=a;c.imageSmoothingQuality='high';c.drawImage(z,0,0,v.width,v.height);c.restore()}
const rot=(p,x,y,a)=>p.map(q=>[x+q[0]*Math.cos(a)-q[1]*Math.sin(a),y+q[0]*Math.sin(a)+q[1]*Math.cos(a)]);
/* a timber of length l, one end can be broken */
function timber(c,x,y,l,h,a,o={}){const r=dice((o.s||1)*31),p=[],n=Math.max(4,l/26|0);for(let i=0;i<=n;i++)p.push([l*i/n,-h/2+(r()-.5)*h*.12]);if(o.brk)for(let i=1;i<6;i++)p.push([l+(i%2?1:-.3)*h*(.15+r()*.5),-h/2+h*i/6]);for(let i=n;i>=0;i--)p.push([l*i/n,h/2+(r()-.5)*h*.12]);cast(c,rot(p,x,y,a),Object.assign({m:'char',ang:a},o))}
const coal=(c,x,y,r,t=1,s=3,nh)=>{const d=dice(s),p=Array.from({length:11},(_,i)=>{const a=i/11*TAU,q=r*(.82+d()*.3);return[x+Math.cos(a)*q*1.3,y+Math.sin(a)*q*.8]});if(!nh)halo(c,x,y,r*4,.4*t);cast(c,p,{m:'char',s,cg:1.7,core:1,heat:{x,y:y+r*.1,r:r*1.5,a:t,b:t*.42}})};
const flame=(c,x,y,w,h,s=1,o={})=>{const le=o.lean||0,q=o.t??1;halo(c,x,y-h*.35,h*.75,.3*q,Math.min(1,w/h+.35));[[1,1,.6],[.68,.74,.77],[.38,.46,.95]].forEach(([a,b,T],j)=>{const W=w*a,H=h*b,L=[],Q=[],n=16;for(let i=0;i<=n;i++){const t=i/n,v=W/2*1.55*Math.pow(t+.05,.42)*Math.pow(1-t,.95)*(1+.1*Math.sin(t*9+s)),m=le*t*t*b+Math.sin(t*5+s*2)*w*.07*t;L.push([x+m-v,y-H*t]);Q.unshift([x+m+v,y-H*t])}cast(c,L.concat(Q),{m:'fire',s:s+j,rim:Math.max(1.6,W*.09),wob:Math.min(4,w*.05),op:'source-over',T:T*(.82+.18*q),heat:{x,y,r:H,a:1,b:1},al:o.al})})};
/* stepped ray, pointing at angle a from the source */
const ray=(x,y,a,r0,r1,w0,w1)=>{const L=r1-r0,st=[[r0,w0],[r0+L*.62,w0+(w1-w0)*.62],[r0+L*.62,(w0+(w1-w0)*.62)*.7],[r0+L*.84,w1*.66],[r0+L*.84,w1*.36],[r1,w1*.36]],p=st.map(s=>[s[0],-s[1]]).concat(st.slice().reverse().map(s=>[s[0],s[1]]));return rot(p,x,y,a-Math.PI/2)};
const ORD=[5,4,6,3,7,2,8,1,9,0],LEN=[.74,.8,.9,.86,1,1,.86,.9,.8,.74];
/* the fan: cold and hot castings, revealed ray by ray from the source */
function* makeFan(k,W,H,x,y,R,n=10,lit=0){const base=cvs(W*k,H*k),hot=cvs(W*k,H*k),mid=cvs(W*k,H*k),[b,h,e]=[base,hot,mid].map(z=>z.getContext('2d',{willReadFrequently:true}));for(const c of[b,h,e]){c._k=k;c._d=1;c.scale(k,k)}const rs=[],r0=R*.17,stp=n==10?18:n==4?40:70;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*stp*Math.PI/180,L=R*(n==10?LEN[i]:n==4?[.78,1,1,.78][i]:1),p=ray(x,y,a,r0,L,R*.014*10/n,R*(n==10?.088:n==4?.16:.24));rs.push({a,L,p});if(!lit){cast(b,p,{m:'cu',rad:1,s:i+1,heat:{x,y,r:R,a:0,b:0},max:60000});if(late())yield}cast(h,p,{m:'cu',rad:1,s:i+1,heat:{x,y,r:R,a:.98,b:.44,p:.75},max:60000});if(late())yield;if(!lit){cast(e,p,{m:'cu',rad:1,s:i+1,heat:{x,y,r:R,a:.6,b:.4},max:30000});if(late())yield}}bloom(h,.2);return{base,hot,mid,rs,W,H,x,y,R,r0,n}}
function drawFan(c,F,st){c.drawImage(F.base,0,0,F.W,F.H);const hw=Math.PI/180*(F.n==10?9:F.n==4?20:35);F.rs.forEach((r,i)=>{const s=st[i];if(s<=.01)return;const rad=F.r0+(r.L*1.06-F.r0)*s,m=r.a-Math.PI/2,put=(im,q,al)=>{c.save();c.beginPath();c.moveTo(F.x,F.y);c.arc(F.x,F.y,q,m-hw,m+hw);c.closePath();c.clip();c.globalAlpha=al;c.drawImage(im,0,0,F.W,F.H);c.restore()};if(s>.999)put(F.hot,rad,1);else{const g=(rad-F.r0)*.13;for(let z=0;z<4;z++)put(F.mid,rad-z*g*.6,z==3?1:.34);for(let z=0;z<5;z++)put(F.hot,rad-g*(2.4+z*.8),z==4?.9:.3)}if(s<.999){const u=rad;halo(c,F.x+Math.cos(m)*u*.96,F.y+Math.sin(m)*u*.96,F.R*.09,.2*Math.min(1,s*3))}})}
/* ---- the page ---- */
const still=window.matchMedia('(prefers-reduced-motion: reduce)'),dpr=()=>Math.min(2,window.devicePixelRatio||1);
const RAYS=10,COLD=0,WARM=.3;let K=null,raf=0,job=null,ask=null;
const layer=(W,H,k,f)=>{const z=cvs(W*k,H*k),q=z.getContext('2d',{willReadFrequently:true});q._k=k;q._d=1;q.scale(k,k);f(q);return z};
function* kit(W,H,k){while(!ready)yield;const R=Math.min(H*.82,W*.47),x=W/2,y=H*.86,F=yield* makeFan(k,W,H,x,y,R);
  const bed=t=>layer(W,H,k,c=>{timber(c,x-R*.72,y+R*.12,R*1.44,R*.13,0,{s:5,heat:{x,y,r:R*(.25+.3*t),a:t,b:0}});coal(c,x,y+R*.02,R*.11,t,5)});
  yield;const lo=bed(.6);yield;const hi=bed(1.02);yield;const fl=layer(W,H,k,c=>flame(c,x,y,R*.1,R*.17,5));yield;
  return{key:W+'/'+H+'/'+k,W,H,k,F,x,y,R,lo,hi,fl}}
/* how hot every ray is, and how high the flame of the practice lesson stands */
const heat=(s,done)=>({ray:Array.from({length:RAYS},(_,r)=>{const i=ORD.indexOf(r);return i>=s.total?COLD:done[i]?1:i===s.now?WARM:COLD}),fl:s.total>RAYS&&done[RAYS]?1:0,bed:.35+.65*done.filter(Boolean).length/s.total});
function paint(c,a){const{W,H,k,F,x,y,R}=K;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,W,H);halo(c,x,y,R*(.5+.45*a.bed),.12+.3*a.bed);drawFan(c,F,a.ray);c.drawImage(K.lo,0,0,W,H);c.globalAlpha=a.bed;c.drawImage(K.hi,0,0,W,H);c.globalAlpha=1;
  if(a.fl>.01){const h=a.fl;c.drawImage(K.fl,0,0,K.fl.width,y*k,0,y*(1-h),W,y*h)}}
function art(host,s){
  cancelAnimationFrame(raf);ask=[host,s];const W=host.clientWidth,H=host.clientHeight,k=dpr();if(!W||!H)return;const key=W+'/'+H+'/'+k;
  /* the castings are made in the background; until they are ready the last drawing stays */
  if(!K||K.key!==key){if(!job||job.key!==key){if(job)job.run.off=true;job={key,run:turns(kit(W,H,k),v=>{job=null;const fresh=!K;K=v;art(ask[0],Object.assign({},ask[1],{moved:-1}));const cv=fresh&&!still.matches&&ask[0].querySelector('canvas');if(cv&&cv.animate)cv.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'})})}}return}
  if(job){job.run.off=true;job=null}
  let v=host.querySelector('canvas');if(!v){v=document.createElement('canvas');host.appendChild(v)}v.width=Math.ceil(W*k);v.height=Math.ceil(H*k);const c=v.getContext('2d'),to=heat(s,s.done);
  if(!(s.moved>=0)||still.matches){paint(c,to);return}
  /* before the change this lesson was the other way round: a finished one starts from its warm base */
  const was=s.done.slice();was[s.moved]=!was[s.moved];const from=heat(s,was),up=s.done[s.moved],r=ORD[s.moved];if(up&&r!=null)from.ray[r]=WARM;
  const mix=(a,b,t)=>a+(b-a)*t,t0=performance.now();
  (function go(){const t=(performance.now()-t0)/1000,main=sm(t/1.05),late=sm((t-.95)/.4);paint(c,{ray:to.ray.map((h,i)=>i===r?mix(from.ray[i],h,main):h===from.ray[i]&&h!==WARM?h:mix(h===WARM&&up?COLD:from.ray[i],h,late)),fl:mix(from.fl,to.fl,main),bed:mix(from.bed,to.bed,main)});if(t<1.4)raf=requestAnimationFrame(go);else paint(c,to)})()}
/* the small signs: an engraved ray, a ray with a red base, a ray that burns. The ember is drawn like the big one */
const P='5,1 13,1 13,10.500 15.500,10.500 15.500,22 18,22 18,45 0,45 0,22 2.500,22 2.500,10.500 5,10.500'.replace(/\.500/g,'.5');
const svg=st=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 0 20 46"><defs><linearGradient id="g" x1="0" y1="1" x2="0" y2="0">'+({no:[[0,'#2c170c'],[1,'#2c170c']],now:[[0,'#ffd28a'],[.24,'#d8611f'],[.42,'#4a2816'],[1,'#2c170c']],done:[[0,'#fff0c9'],[.45,'#f9a84a'],[1,'#d8611f']]})[st].map(q=>'<stop offset="'+q[0]+'" stop-color="'+q[1]+'"/>').join('')+'</linearGradient></defs><polygon points="'+P+'" fill="url(#g)"'+(st=='done'?'':' stroke="#a8683f" stroke-width="1.4"')+'/></svg>';
const url=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")',RAY={no:url(svg('no')),now:url(svg('now')),done:url(svg('done'))};
const EMB={},EW={};function* emberG(st,W,H){while(!ready)yield;const k=2,x=W/2,y=H*.68;return layer(W,H,k,c=>{const t={no:.16,now:.62,done:1}[st];timber(c,W*.1,H*.86,W*.8,H*.2,0,{s:5,ash:st=='no'?.9:.3,heat:{x,y,r:W*.4,a:t,b:0}});if(st=='done')flame(c,x,y,H*.3,H*.62,5);coal(c,x,y,H*.19,t,5,st=='no')})}
/* each ember is drawn once, in the background, and then reused */
function ember(host,st,W,H){const id=st+W;host._e=id;
  const put=z=>{let v=host.querySelector('canvas');if(!v){v=document.createElement('canvas');host.replaceChildren(v)}v.width=z.width;v.height=z.height;v.style.cssText='width:'+W+'px;height:'+H+'px';v.getContext('2d').drawImage(z,0,0)};
  if(EMB[id])return put(EMB[id]);
  if(!EW[id]){EW[id]=[];turns(emberG(st,W,H),z=>{EMB[id]=z;const w=EW[id];delete EW[id];w.forEach(f=>f())})}
  EW[id].push(()=>{if(host._e===id&&host.isConnected)put(EMB[id])})}
function sign(host,st,i){if(i>=RAYS)ember(host,st,92,56);else{host.textContent='';host.style.background=RAY[st]+' center / contain no-repeat'}}
/* the burnt sheet and the scorched planks behind the page */
function* sheet(w,h,k){while(!ready)yield;let J;const v=layer(w,h,k,c=>{const r=dice(4),p=[],n=26,i0=14;for(let i=0;i<=n;i++)p.push([i0+(w-2*i0)*i/n,i0+r()*9]);for(let i=1;i<n;i++)p.push([w-i0-r()*9,i0+(h-2*i0)*i/n]);for(let i=n;i>=0;i--)p.push([i0+(w-2*i0)*i/n,h-i0-r()*9]);for(let i=n-1;i>0;i--)p.push([i0+r()*9,i0+(h-2*i0)*i/n]);J=cast(c,p,{m:'paper',s:3,rim:20,max:600000,part:1})});if(J){for(let y=0;y<J.h;y+=6){J.rows(y,Math.min(J.h,y+6));if(late())yield}yield;J.end()}return v}
function wood(){const v=cvs(512,256),c=v.getContext('2d'),im=c.createImageData(512,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const Y=y&240,g=GN[(x<<8)|(y*.03|0)]*.5+GN[((x*3&255)<<8)|(y*.015|0)]*.3+CL[(Y<<8)|x]*.4,l=.62+g*.52-(x%128<2?.35:0);for(const X of[x,511-x]){const i=(y*512+X)*4;const q=Math.round(l*6)/6;im.data[i]=30*q;im.data[i+1]=18*q;im.data[i+2]=11*q;im.data[i+3]=255}}c.putImageData(im,0,0);return v}
const root=document.documentElement.style,show=(n,v,type,q)=>{const put=u=>root.setProperty(n,'url('+u+')');if(v.toBlob)v.toBlob(b=>b?put(URL.createObjectURL(b)):put(v.toDataURL(type,q)),type,q);else put(v.toDataURL(type,q))};
root.setProperty('--ray-lit',RAY.done);turns(tables(),()=>{ready=1;show('--wood',wood())});
setTimeout(()=>turns(sheet(700,340,1.5),v=>show('--sheet',v,'image/webp',.86)),500);
window.bwcBook={art,mark:sign,write:(host,on)=>ember(host,on?'now':'no',92,46)};
})();
