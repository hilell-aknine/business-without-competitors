/* happy-chemicals: one jar and four candies with a temper. A finished lesson drips its taste into the jar and the whole mix changes.
   The candies, their light and the jar come from the book's own drawing code. */
(function () {
'use strict';
const calm=matchMedia('(prefers-reduced-motion: reduce)'),TAU=Math.PI*2;
/* a candy: a closed shape with layers of light. shine goes down when the feeling fades */
const T={0:['#FFC21A','#C96A00','#FFF6A8'],1:['#FF5D50','#A80F2C','#FFC2AE'],2:['#16C7B0','#036F72','#B4FBE9'],3:['#9A5BF0','#4A1B9E','#E6D2FF'],white:['#FFFFFF','#A98ABB','#FFFFFF']};
const cat=(p,o=0)=>{const q=new Path2D(),n=p.length;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];i||q.moveTo(b[0],b[1]);q.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}q.closePath();return q};
const mix=(a,b,t)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=f(a),y=f(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const box=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y)}return[a,b,c,d]};
function gel(c,p,k,{shine=1,air=1,seed=1,shadow=0}={}){const[co,dk,li]=T[k],q=cat(p),[x0,y0,x1,y1]=box(p),w=x1-x0,h=y1-y0,mx=(x0+x1)/2,my=(y0+y1)/2,R=Math.max(w,h),u=Math.min(w,h),s=shine;
 if(shadow){c.save();c.translate(mx+h*.1,y1+shadow);c.scale(1,.17);let g=c.createRadialGradient(0,0,0,0,0,w*.62);const z=s>.3?co:dk;g.addColorStop(0,z+'99');g.addColorStop(.45,z+'5c');g.addColorStop(1,z+'00');c.fillStyle=g;c.beginPath();c.arc(0,0,w*.62,0,TAU);c.fill();c.restore()}
 const base=s<1?mix(mix(co,dk,.32),'#b9a3b8',.22):co,cc=mix(base,co,s);let g=c.createLinearGradient(x0,y0,x0+w*.35,y1);g.addColorStop(0,mix(cc,li,.18+.12*s));g.addColorStop(.5,cc);g.addColorStop(1,mix(cc,li,.12+.25*s));c.globalAlpha*=.93;c.fillStyle=g;c.fill(q);c.globalAlpha/=.93;
 c.save();c.clip(q);
 g=c.createRadialGradient(x1-w*.3,y1-h*.2,0,x1-w*.3,y1-h*.2,R*.6);g.addColorStop(0,li+(s>.5?'e0':'40'));g.addColorStop(.5,li+(s>.5?'55':'15'));g.addColorStop(1,li+'00');c.fillStyle=g;c.fillRect(x0,y0,w,h);
 c.strokeStyle=dk;c.lineJoin='round';for(let n=u>220?20:9,i=0;i<n;i++){const v=i/(n-1);c.globalAlpha=(.045+.17*v*v)*8/n;c.lineWidth=u*(.4-.355*v);c.stroke(q)}c.globalAlpha=1;
 if(air)for(let i=0;i<5;i++){const a=(Math.sin((seed+i)*91.7)+1)/2,b=(Math.sin((seed+i)*37.3)+1)/2,r=u*(.018+.03*((i*7+seed)%5)/5),bx=x0+w*(.22+.6*a),by=y0+h*(.45+.45*b);c.fillStyle=li+'70';c.beginPath();c.arc(bx,by,r,0,TAU);c.fill();c.strokeStyle=dk+'66';c.lineWidth=r*.3;c.stroke();c.fillStyle='#fffc';c.beginPath();c.arc(bx-r*.35,by-r*.35,r*.32,0,TAU);c.fill()}
 if(s>.04){c.globalAlpha=s;c.save();c.translate(mx-u*.035,my-u*.05);c.scale(.79,.79);c.translate(-mx,-my);c.clip(q);c.translate(x0+w*.27,y0+h*.13);c.rotate(-.3);c.scale(w*.46,h*.34);g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fffffff0');g.addColorStop(.5,'#ffffff9c');g.addColorStop(.8,'#ffffff2e');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();c.strokeStyle='#ffffffb0';c.lineWidth=u*.035;c.save();c.translate(mx,my);c.scale(.88,.88);c.translate(-mx,-my);c.beginPath();c.rect(mx+w*.08,my+h*.12,w,h);c.clip();c.stroke(q);c.restore();c.globalAlpha=1}
 c.restore();c.strokeStyle=mix(dk,co,.35);c.globalAlpha*=.75;c.lineWidth=Math.max(1,u*.018);c.stroke(q);c.globalAlpha/=.75}
const limb=(p,w0,w1=w0)=>{const L=[],R=[],n=p.length;p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=w0+(w1-w0)*i/(n-1);L.push([q[0]-dy/l*w,q[1]+dx/l*w]);R.unshift([q[0]+dy/l*w,q[1]-dx/l*w])});const e=p[n-1],d=p[n-2],a=Math.atan2(e[1]-d[1],e[0]-d[0]),s=p[0],t=p[1],b=Math.atan2(s[1]-t[1],s[0]-t[0]);return[...L,[e[0]+Math.cos(a)*w1,e[1]+Math.sin(a)*w1],...R,[s[0]+Math.cos(b)*w0,s[1]+Math.sin(b)*w0]]};
const INK='#4B1D5E';
function eye(c,x,y,r,lx=0,ly=0,lid=0,s=1){c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,r,r*1.12,0,0,TAU);c.fill();c.strokeStyle='#4B1D5E55';c.lineWidth=r*.12;c.stroke();c.fillStyle=INK;c.beginPath();c.arc(x+lx*r*.36,y+ly*r*.36,r*.56,0,TAU);c.fill();if(s>.3){c.fillStyle='#fff';c.beginPath();c.arc(x+lx*r*.36-r*.18,y+ly*r*.36-r*.22,r*.19,0,TAU);c.fill()}if(lid){c.save();c.beginPath();c.ellipse(x,y,r*1.08,r*1.2,0,0,TAU);c.clip();c.fillStyle=lid[0];c.fillRect(x-r*1.2,y-r*1.4,r*2.4,r*(.2+lid[1]*2.2));c.fillStyle=INK;c.fillRect(x-r*1.2,y-r*1.2+r*lid[1]*2.2,r*2.4,r*.16);c.restore()}}
const curve=(c,p,w)=>{c.strokeStyle=INK;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);p.length>6?c.bezierCurveTo(...p.slice(2)):p.length==6?c.quadraticCurveTo(...p.slice(2)):c.lineTo(p[2],p[3]);c.stroke()};
/* the four: t is time, s is shine, m is mood */
const C=[
 (c,{t=0,s=1,m='go',sh=0}={})=>{const w=Math.sin(t*16)*5,b=m=='bored';c.save();if(b)c.scale(.95,.9);gel(c,limb([[-14,34],[-20+w,54],[-32+w,62]],9,7),0,{shine:s,air:0});gel(c,limb([[20,36],[26-w,56],[14-w,64]],9,7),0,{shine:s,air:0});gel(c,b?[[58,6],[44,-34],[8,-50],[-24,-42],[-52,-30],[-56,-4],[-72,16],[-52,24],[-24,42],[16,46],[48,34]]:[[70,2],[53,-33],[12,-52],[-26,-43],[-66,-60+w],[-54,-25],[-100,-16-w],[-58,6],[-84,36+w],[-28,37],[14,47],[51,33]],0,{shine:s,seed:3,shadow:sh});if(b){eye(c,8,-12,13,.3,.7,['#D99A10',.42],s);eye(c,36,-11,12,.3,.7,['#D99A10',.42],s);curve(c,[14,20,24,14,36,19],4)}else{eye(c,14,-14,16,1,0,0,s);eye(c,42,-13,14,1,0,0,s);c.fillStyle=INK;c.beginPath();c.moveTo(18,12);c.quadraticCurveTo(38,16,50,8);c.quadraticCurveTo(44,34,28,30);c.quadraticCurveTo(19,26,18,12);c.fill();c.fillStyle='#FF8FA0';c.beginPath();c.ellipse(32,25,8,5,-.3,0,TAU);c.fill()}c.restore()},
 (c,{t=0,s=1,m='shake',sh=0,plaster=1}={})=>{const p=[],n=9;for(let i=0;i<n*2;i++){const a=i/n*Math.PI-1.4,r=(i%2?44:69)+(m=='shake'?Math.sin(t*41+i*2.4)*3.4:0);p.push([Math.cos(a)*r,Math.sin(a)*r*.95])}gel(c,p,1,{shine:s,seed:5,shadow:sh});if(m=='off'){curve(c,[-28,-8,-19,-2,-10,-8],4.5);curve(c,[10,-8,19,-2,28,-8],4.5);curve(c,[-10,18,0,20,10,18],4.5)}else{for(const d of[-1,1]){curve(c,[d*29,-17,d*12,-8],5);curve(c,[d*12,-8,d*29,1],5)}c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.roundRect(-22,10,44,18,8);c.fill();c.stroke();c.lineWidth=2.4;c.beginPath();c.moveTo(-22,19);c.lineTo(22,19);for(const x of[-11,0,11]){c.moveTo(x,10);c.lineTo(x,28)}c.stroke()}if(plaster){c.save();c.translate(30,-38);c.rotate(.6);c.fillStyle='#FFE3C4';c.strokeStyle='#B9855A';c.lineWidth=2;c.beginPath();c.roundRect(-23,-8,46,16,8);c.fill();c.stroke();c.fillStyle='#F6C79B';c.fillRect(-8,-8,16,16);c.restore()}},
 (c,{t=0,s=1,m='hug',sh=0,L=[[-52,8],[-84,-6],[-98,-40]],R=[[52,8],[84,-6],[98,-40]]}={})=>{const b=Math.sin(t*2.2)*3;gel(c,limb(L,14,13),2,{shine:s,air:0});gel(c,limb(R,14,13),2,{shine:s,air:0});gel(c,[[-78,50],[-40,57],[0,54],[42,58],[80,49],[62,20],[52,-14-b],[34,-46-b],[0,-60-b],[-34,-47-b],[-52,-14-b],[-62,20]],2,{shine:s,seed:8,shadow:sh});if(m=='off'){curve(c,[-27,-8,-13,-8],4.5);curve(c,[13,-8,27,-8],4.5);curve(c,[-7,12,0,14,7,12],4.5)}else{curve(c,[-30,-8,-20,-22,-10,-8],5.5);curve(c,[10,-8,20,-22,30,-8],5.5);curve(c,[-20,6,0,28,20,6],5.5);c.fillStyle='#FF8FA088';for(const d of[-1,1]){c.beginPath();c.ellipse(d*37,6,10,6,0,0,TAU);c.fill()}}},
 (c,{t=0,s=1,m='proud',sh=0}={})=>{const b=Math.sin(t*1.8)*2.5,o=m=='off';gel(c,[[0,80],[-24,64],[-46-b,28],[-54-b,-12],[-42,-44],[-47,-84],[-21,-62],[0,-98],[21,-62],[47,-84],[42,-44],[54+b,-12],[46+b,28],[24,64]],3,{shine:s,seed:11,shadow:sh});if(o){eye(c,-17,-18,12,0,.6,['#6b46a8',.72],s);eye(c,17,-18,12,0,.6,['#6b46a8',.72],s);curve(c,[-9,14,0,11,9,14],4.5)}else{eye(c,-18,-20,14,0,-.5,['#8a4fe0',.3],s);eye(c,18,-20,14,0,-.5,['#8a4fe0',.3],s);curve(c,[-16,6,2,24,20,2],5.5)}for(const d of[-1,1])gel(c,limb([[d*46,8],[d*(o?56:66),o?30:20],[d*(o?44:44),o?52:36]],9,8),3,{shine:s,air:0})}];
/* the jar: amt is how much of each taste */
function jar(c,x,y,w,h,amt,{t=0,slosh=0,eyes=0}={}){const tot=amt.reduce((a,b)=>a+b,0),X=x-w/2,Y=y-h,r=w*.17,nk=h*.13,body=new Path2D();body.moveTo(X+w*.1,Y);body.lineTo(X+w*.9,Y);body.lineTo(X+w*.9,Y+nk*.62);body.quadraticCurveTo(X+w*.9,Y+nk*.9,X+w,Y+nk*1.5);body.lineTo(X+w,y-r);body.quadraticCurveTo(X+w,y,X+w-r,y);body.lineTo(X+r,y);body.quadraticCurveTo(X,y,X,y-r);body.lineTo(X,Y+nk*1.5);body.quadraticCurveTo(X+w*.1,Y+nk*.9,X+w*.1,Y+nk*.62);body.closePath();
 c.save();c.translate(x+w*.08,y+3);c.scale(1,.13);let g=c.createRadialGradient(0,0,0,0,0,w*.72);let last=0;amt.forEach((v,i)=>{if(v)last=i});const second=amt.findIndex(v=>v),avg=tot?(second!=last?mix(T[last][0],T[second][0],.16):T[last][0]):'#D9B3C6';g.addColorStop(0,avg+'aa');g.addColorStop(.6,avg+'55');g.addColorStop(1,avg+'00');c.fillStyle=g;c.beginPath();c.arc(0,0,w*.72,0,TAU);c.fill();c.restore();
 c.fillStyle='#ffffff66';c.fill(body);c.save();c.clip(body);
 if(tot){const H=(h-nk*1.1)*Math.min(.94,tot),top=y-H,wv=(q,o=0)=>top+o+Math.sin(q*.045+t*2.4)*w*.018*(1+slosh*3)+Math.sin(q*.021-t*1.7)*w*.02*(1+slosh*4);const L=new Path2D();L.moveTo(X-9,y+9);for(let q=X-9;q<=X+w+9;q+=8)L.lineTo(q,wv(q));L.lineTo(X+w+9,y+9);L.closePath();g=c.createLinearGradient(0,top,0,y);g.addColorStop(0,mix(avg,'#ffffff',.16));g.addColorStop(1,mix(avg,'#4B1D5E',.16));c.fillStyle=g;c.globalAlpha=.94;c.fill(L);c.globalAlpha=1;c.clip(L);
  const n=amt.filter(v=>v).length;if(n>1)amt.forEach((v,i)=>{if(!v)return;for(let k=0;k<3;k++){const by=top+H*(((i*.27+k*.36+.1)%1)),am=H*.09;const P=new Path2D(),wd=H*(.05+.2*v/tot)*(k==1?1:.62);for(let q=0;q<=20;q++){const u=q/20,xx=X-10+(w+20)*u,yy=by+Math.sin(u*6.6+i*1.9+k*2.3+t*.7)*am+Math.sin(u*13+i+k)*am*.3;q?P.lineTo(xx,yy):P.moveTo(xx,yy)}c.lineCap='round';c.lineJoin='round';c.strokeStyle=T[i][0];for(const[m,a]of[[1.7,.22],[1.15,.4],[.6,.6]]){c.globalAlpha=a;c.lineWidth=wd*m;c.stroke(P)}c.globalAlpha=.5;c.strokeStyle=T[i][2];c.lineWidth=wd*.13;c.save();c.translate(0,-wd*.22);c.stroke(P);c.restore()}});c.globalAlpha=1;
  for(let i=0;i<9;i++){const u=(Math.sin(i*57.1)+1)/2,v=((i*.137+t*.05)%1),rr=w*(.012+.013*(i%3));c.strokeStyle='#ffffffb5';c.lineWidth=rr*.4;c.beginPath();c.arc(X+w*(.12+.76*u),y-H*v,rr,0,TAU);c.stroke()}
  const S=new Path2D();for(let q=X-9;q<=X+w+9;q+=8)q==X-9?S.moveTo(q,wv(q,2)):S.lineTo(q,wv(q,2));c.strokeStyle='#ffffffb0';c.lineWidth=w*.022;c.stroke(S)}
 c.strokeStyle='#4B1D5E';for(const[m,a]of[[.11,.07],[.06,.1]]){c.globalAlpha=a;c.lineWidth=w*m;c.stroke(body)}c.globalAlpha=1;
 g=c.createLinearGradient(X+w*.08,0,X+w*.24,0);g.addColorStop(0,'#ffffffe0');g.addColorStop(1,'#ffffff38');c.fillStyle=g;c.beginPath();c.roundRect(X+w*.09,Y+nk*1.8,w*.11,h*.5,w*.055);c.fill();c.beginPath();c.roundRect(X+w*.09,Y+nk*1.8+h*.54,w*.11,h*.07,w*.05);c.fill();c.strokeStyle='#ffffff99';c.lineWidth=w*.022;c.lineCap='round';c.beginPath();c.moveTo(X+w*.93,Y+nk*2.4);c.lineTo(X+w*.93,y-r*1.4);c.stroke();c.restore();
 c.strokeStyle='#8a5a97';c.lineWidth=Math.max(2,w*.017);c.stroke(body);c.fillStyle='#ffffffcc';c.beginPath();c.roundRect(X+w*.06,Y-h*.02,w*.88,h*.055,h*.03);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.roundRect(X+w*.12,Y-h*.008,w*.4,h*.014,h*.01);c.fill();
 if(eyes){eye(c,x-w*.14,y-h*.42,w*.09,.4,.2);eye(c,x+w*.14,y-h*.42,w*.09,.4,.2);curve(c,[x-w*.1,y-h*.27,x,y-h*.2,x+w*.1,y-h*.27],w*.032)}}
const put=(c,i,x,y,k,o={},r=0,f=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(k*f,k);C[i](c,o);c.restore()};
const drop=(c,x,y,r,k)=>gel(c,[[x,y-r*1.7],[x+r*.55,y-r*.55],[x+r,y+r*.3],[x+r*.6,y+r],[x,y+r*1.18],[x-r*.6,y+r],[x-r,y+r*.3],[x-r*.55,y-r*.55]],k,{air:0});
const wrapped=c=>{for(const d of[-1,1])gel(c,[[58+d*26,58],[58+d*52,36],[58+d*46,58],[58+d*52,80]],'white',{air:0});gel(c,[[30,42],[58,34],[86,42],[90,58],[86,74],[58,82],[30,74],[26,58]],'white',{air:0});c.strokeStyle='#8F5FA6';c.lineCap='round';c.lineWidth=5;for(const x of[46,60,74]){c.beginPath();c.moveTo(x+5,42);c.lineTo(x-7,74);c.stroke()}};

const WHO=[1,0,2,3],who=i=>WHO[i%4],cl=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
const ARMS={L:[[-50,10],[-72,30],[-76,52]],R:[[50,10],[72,30],[76,52]]},TOP=[66,72,74,62],SIZE=[.66,.7,.78,.62];
let raf=0;
function art(host,s){
 cancelAnimationFrame(raf);
 const w=host.clientWidth,h=host.clientHeight,k=Math.min(2,devicePixelRatio||1);if(w<40||h<40)return;
 let v=host.querySelector('canvas');if(!v)host.appendChild(v=document.createElement('canvas'));v.width=Math.round(w*k);v.height=Math.round(h*k);
 const c=v.getContext('2d'),H=440,W=H*w/h,jx=W/2,z=v.height/H,few=W<800,q=few?.8:1,far=Math.min(338,W/2-(few?88:62)),near=few?156:190,SPOT=[[jx+near,few?384:372],[jx-near,few?384:374],[jx+far,few?366:356],[jx-far,few?362:350]];
 const mixOf=(done,part)=>{const a=[0,0,0,0];done.forEach((d,i)=>{if(d)a[who(i)]+=.9/s.total*(i===s.moved?part:1)});return a};
 const in4=(done,skip)=>[0,1,2,3].map(f=>done.some((d,i)=>d&&i!==skip&&who(i)===f));
 const frame=t=>{ /* t: 0 to 1 while a taste goes in, 1 at rest */
  c.setTransform(z,0,0,z,0,0);c.clearRect(0,0,W,H);
  const go=t<1,had=in4(s.done,go?s.moved:-1),all=s.now<0,cur=all?-1:who(s.now),old=go?who(s.moved):-1,pour=go?cl(.24,.62,t):1;
  [2,3,0,1].forEach(j=>{const f=WHO[j];if(!had[f]||(!go&&f===cur)||f===old||(go&&f===cur&&t>.72))return;rest(f,SPOT[j],all&&!go?.95:0,1)});
  jar(c,jx,420,226,276,mixOf(s.done,pour),{t:2+t*2.6,slosh:go&&t>.2?Math.sin(cl(.2,1,t)*Math.PI)*.9:0});
  if(go){
   if(t<.3)drop(c,jx+14,150+cl(0,.3,t*t*3.3)*190,14+4*t,old);
   /* the one that gave its taste hops down beside the jar and fades */
   const u=cl(.42,.78,t),j=WHO.indexOf(old),p=SPOT[j],x=jx-10+(p[0]-jx+10)*u,y=TOP[old]+(p[1]-TOP[old])*u-Math.sin(u*Math.PI)*46;
   if(old!==cur||t<.7)rest(old,[x,y],1-u,u);
   if(cur>=0&&t>.7){const n=cl(.7,1,t);sit(cur,TOP[cur]-(1-n)*170,n)}
  }else if(cur>=0){sit(cur,TOP[cur],1);drop(c,jx+14,152,14,cur)}
 };
 const sit=(f,y,n)=>put(c,f,jx-10,y,SIZE[f],{t:.1+n,...ARMS},0,f?1:-1);
 const rest=(f,p,sh,u)=>put(c,f,p[0],p[1]+(f===3?-8:0),SIZE[f]*(1+(q-1)*u),{t:.1,s:Math.max(.12,sh),m:sh>.4?undefined:f?'off':'bored',sh:u>.95?6:0,L:[[-52,8],[-84,24],[-104,40]],R:[[52,8],[84,24],[104,40]]},0,p[0]<jx?1:-1);
 if(!(s.moved>=0&&s.done[s.moved])||calm.matches){frame(1);return}
 const t0=performance.now();frame(0);
 const step=n=>{const t=Math.min(1,Math.max(0,(n-t0)/1450));frame(t);if(t<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step);
}
/* small signs: a candy still wrapped, a drop in the air, a full drop */
const small=(host,fn)=>{let v=host.querySelector('canvas');if(!v){host.textContent='';host.appendChild(v=document.createElement('canvas'))}v.width=v.height=116;fn(v.getContext('2d'))};
window.bwcBook={art,
 mark(host,st,i){small(host,st==='done'?c=>drop(c,58,64,32,who(i)):st==='now'?c=>{drop(c,58,46,22,who(i));c.strokeStyle=INK;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(34,100);c.quadraticCurveTo(58,88,82,100);c.stroke()}:wrapped)},
 write(host,on){small(host,on?c=>drop(c,58,64,32,2):wrapped)}};
})();
