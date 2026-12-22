/* awaken-the-giant: the page drawings, ported from its brand book. The landscape is a sleeping body.
   Every finished lesson moves one part of it for good; when all are finished he sits up. */
(function () {
'use strict';
const O='#F26B21',K='#1E0F08',C='#FFF1DC',calm=matchMedia('(prefers-reduced-motion:reduce)');
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
function curve(P,closed,st=5){const o=[],n=P.length;for(let i=0;i<(closed?n:n-1);i++){const g=j=>closed?P[(j+n)%n]:P[cl(j,0,n-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/st));
  for(let k=0;k<m;k++){const t=k/m,u=t*t,v=u*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*u+(3*b[q]-a[q]-3*c[q]+d[q])*v);o.push([f(0),f(1)])}}if(!closed)o.push(P[n-1]);return o}
/* a lino block: solid ink masses, then knife and gouge cuts that follow the form */
class Block{
  constructor(seed){this.r=rng(seed);this.L=[]}
  lay(c,lw){let l=this.L.at(-1);if(!l||l.c!==c||l.lw!==lw)this.L.push(l={c,lw,p:new Path2D});return l.p}
  edge(P,closed,sharp){const r=this.r,q=sharp?P:curve(P,closed,4),o=[];if(sharp)return q.map(p=>[p[0]+(r()-.5)*3,p[1]+(r()-.5)*3]);for(let i=0;i<q.length;i+=2+(r()*4|0))o.push([q[i][0]+(r()-.5)*2.2,q[i][1]+(r()-.5)*2.2]);if(!closed)o.push(q.at(-1));return o}
  mass(P,{c=K,halo=0,hc=O,sharp}={}){const e=this.edge(P,true,sharp),put=p=>{e.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath()};if(halo)put(this.lay(hc,halo));put(this.lay(c));return this}
  ribbon(pts,w,c=O,head=.22){const p=this.lay(c),n=pts.length-1,A=[],B=[],r=this.r;if(n<1)return this;for(let i=0;i<=n;i++){const t=i/n,a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l,y=(b[0]-a[0])/l,h=w/2*(t<head?.25+.75*t/head:Math.pow(1-(t-head)/(1-head),.75))*(.82+r()*.36);A.push([pts[i][0]+x*h,pts[i][1]+y*h]);B.push([pts[i][0]-x*h,pts[i][1]-y*h])}
    [...A,...B.reverse()].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return this}
  cut(x0,y0,x1,y1,w,bend=0,c=O,head){const mx=(x0+x1)/2-(y1-y0)*bend,my=(y0+y1)/2+(x1-x0)*bend,o=[];for(let i=0;i<=6;i++){const t=i/6,s=1-t;o.push([s*s*x0+2*s*t*mx+t*t*x1,s*s*y0+2*s*t*my+t*t*y1])}return this.ribbon(o,w,c,head)}
  /* gouges that start on the lit edge and run into the shade */
  rim(P,{len=60,w=7,gap=11,lean=0,bend=.12,inset=5,side=1,c=O,light=[-.45,-.9],a=0,b=1,min=.22}={}){const q=curve(P,false,3),r=this.r,n=q.length;let acc=0,next=gap*r();for(let i=1;i<n;i++){acc+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);if(acc<next)continue;next=acc+gap*(.65+r()*.7);const u=i/n;if(u<a||u>b)continue;const l=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])||1;let nx=-(q[i][1]-q[i-1][1])/l*side,ny=(q[i][0]-q[i-1][0])/l*side;const lit=cl(-(nx*light[0]+ny*light[1]),min,1),L=len*lit*(.45+r()*.95),A=lean+(r()-.5)*.14,dx=nx*Math.cos(A)-ny*Math.sin(A),dy=nx*Math.sin(A)+ny*Math.cos(A),k=inset+r()*4;this.cut(q[i][0]+nx*k,q[i][1]+ny*k,q[i][0]+nx*k+dx*L,q[i][1]+ny*k+dy*L,w*(.6+r()*.6)*(.5+.5*lit),bend,c)}return this}
  /* broken lines that run along the form */
  flow(P,{n=5,gap=16,off=14,seg=90,w=6,side=1,c=O,a=0,b=1,skip=.25,fade=.6}={}){const q=curve(P,false,6),r=this.r,N=q.length;for(let k=0;k<n;k++){const d=off+k*gap;let i=(a*N|0)+(r()*8|0);while(i<b*N-3){const m=Math.max(3,seg/6*(.4+r())|0),o=[];for(let j=i;j<Math.min(i+m,N-1);j++){const A=q[Math.max(0,j-2)],B=q[Math.min(N-1,j+2)],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;o.push([q[j][0]-(B[1]-A[1])/l*d*side,q[j][1]+(B[0]-A[0])/l*d*side])}if(r()>skip&&o.length>2)this.ribbon(o,w*(1-fade*k/n)*(.7+r()*.6),c,.3);i+=m+2+(r()*4|0)}}return this}
  /* ridges the gouge left behind in the cleared sky */
  chatter(P,o={}){return this.flow(P,{side:-1,c:K,n:3,gap:15,off:14,seg:34,w:3.4,skip:.62,fade:.5,...o})}
  tree(x,y,h,k=0){const r=this.r;if(k){const R=h*.36,b=[];for(let i=0;i<9;i++){const a=i/9*6.283;b.push([x+Math.cos(a)*R*(.85+r()*.35),y-h*.66+Math.sin(a)*R*(.8+r()*.3)])}this.mass([[x-h*.05,y+4],[x-h*.03,y-h*.4],[x+h*.04,y-h*.4],[x+h*.07,y+4]],{sharp:1}).mass(b);for(let i=0;i<5;i++)this.cut(x-R*.7+i*R*.3,y-h*.8-r()*h*.08,x-R*.55+i*R*.3,y-h*.55,h*.05,.2)}
    else{const e=[[x,y-h]];for(let i=1;i<5;i++){e.push([x+h*.075*i,y-h+h*.2*i],[x+h*.045*i,y-h+h*.2*i-h*.02])}e.push([x+h*.05,y+4],[x-h*.05,y+4]);for(let i=4;i>0;i--)e.push([x-h*.045*i,y-h+h*.2*i-h*.02],[x-h*.075*i,y-h+h*.2*i]);this.mass(e,{sharp:h>50});for(let i=1;i<4;i++)this.cut(x-h*.02,y-h+h*.2*i,x-h*.06*i,y-h+h*.2*i+h*.09,h*.045,.1)}return this}
  house(x,y,h){return this.mass([[x-h*.5,y+4],[x-h*.5,y-h*.55],[x-h*.62,y-h*.5],[x,y-h],[x+h*.62,y-h*.5],[x+h*.5,y-h*.55],[x+h*.5,y+4]],{sharp:1}).mass([[x-h*.3,y-h*.1],[x-h*.3,y-h*.42],[x-h*.05,y-h*.42],[x-h*.05,y-h*.1]],{c:C,sharp:h>60}).cut(x+h*.18,y,x+h*.18,y-h*.42,h*.16,0,O,.1).cut(x-h*.05,y-h*.88,x-h*.5,y-h*.55,h*.05)}
  rock(x,y,w,h){const r=this.r,P=[[x-w/2,y+3],[x-w*.46,y-h*.5],[x-w*.2,y-h*(.85+r()*.2)],[x+w*.22,y-h],[x+w*.47,y-h*.45],[x+w/2,y+3]];this.mass(P,{sharp:1});for(let i=0;i<4;i++)this.cut(x-w*.32+i*w*.17,y-h*.78,x-w*.26+i*w*.17,y-h*(.35+r()*.2),w*.05,.1);return this}
  draw(g){for(const l of this.L)if(l.lw){g.strokeStyle=l.c;g.lineWidth=l.lw;g.lineJoin='round';g.stroke(l.p)}else{g.fillStyle=l.c;g.fill(l.p)}}
}
const at=(g,x,y,rot,sc,f)=>{g.save();g.translate(x,y);rot&&g.rotate(rot);sc&&g.scale(...[].concat(sc,sc).slice(0,2));f();g.restore()};
function man(g,x,y,h,{arm=0,step=0,c=K,flip=1}={}){at(g,x,y,0,[h*flip,h],()=>{g.fillStyle=g.strokeStyle=c;g.lineCap='round';g.beginPath();g.ellipse(0,-.88,.1,.12,0,0,7);g.fill();g.beginPath();g.moveTo(-.13,-.74);g.lineTo(.13,-.74);g.lineTo(.12,-.36);g.lineTo(-.12,-.36);g.fill();g.lineWidth=.11;const s=.1+.12*Math.sin(step);g.beginPath();g.moveTo(-.05,-.4);g.lineTo(-s,-.04);g.moveTo(.05,-.4);g.lineTo(s,-.04);g.stroke();g.lineWidth=.08;g.beginPath();g.moveTo(-.12,-.7);g.lineTo(-.2-arm*.16,-.42-arm*.42);g.moveTo(.12,-.7);g.lineTo(.21,-.4);g.stroke()})}
let grainTile;function grain(g,W,H){if(!grainTile){const r=rng(77),t=document.createElement('canvas');t.width=t.height=360;const x=t.getContext('2d');x.fillStyle=O;for(let i=0;i<1500;i++){const s=.4+r()*r()*1.7;x.fillRect(r()*360,r()*360,s*(1+r()*1.6),s)}grainTile=t}g.setTransform(1,0,0,1,0,0);g.fillStyle=g.createPattern(grainTile,'repeat');g.fillRect(0,0,W,H)}
/* cam: cx centre, w world width shown, by world y at the bottom of the canvas */
const look=(g,W,H,cam)=>{const s=W/cam.w;g.setTransform(s,0,0,s,W/2-cam.cx*s,H-cam.by*s)};

/* ---------- the head, drawn upright facing left ---------- */
const FACE=[[-20,320],[-34,245],[-66,210],[-108,204],[-146,176],[-139,142],[-158,120],[-143,105],[-162,88],[-152,66],[-164,54],[-206,42],[-207,20],[-168,-38],[-144,-68],[-164,-94],[-158,-134],[-132,-180],[-60,-216],[40,-216],[126,-172],[168,-88],[162,10],[130,92],[112,160],[128,320]];
const B={};
B.head=(()=>{const b=new Block(4);b.mass(FACE);
  b.rim(FACE.slice(2,17).reverse(),{len:46,w:6.5,gap:10,light:[-1,-.1],side:-1,bend:.1,inset:7});
  b.flow([[-150,-150],[-70,-190],[40,-186],[110,-140],[138,-70],[128,20],[100,90]],{n:7,gap:14,off:-6,seg:56,w:7,skip:.16,fade:.25});
  b.cut(-150,-98,-64,-104,17,-.16,O,.3).cut(-140,-88,-74,-94,6,-.16,K);
  for(let i=0;i<7;i++)b.cut(-146+i*13,-112-Math.sin(i/2)*5,-138+i*13,-96,5,.1,K);
  b.cut(-142,105,-84,112,8,-.12,O,.12);
  b.cut(40,64,-54,186,8,.2,O,.4).cut(-160,52,-134,40,7,.5);
  b.ribbon(curve([[22,-34],[40,-62],[66,-48],[64,-10],[40,22],[28,34]],false,6),11,O,.3).ribbon(curve([[36,-26],[50,-38],[52,-14],[40,4]],false,6),6,O,.3);
  for(let i=0;i<9;i++)b.cut(-66+i*8,2+i*3,-84+i*11,58+i*8,5.5,-.16);
  for(let i=0;i<7;i++)b.cut(-112+i*9,150+i*2,-98+i*12,190-i*2,4.5,.1);
  for(let i=0;i<8;i++)b.cut(-20+i*14,232+i*4,-24+i*18,300,5,.08);
  return b})();
function eye(g,o){const x0=-140,x1=-62,y=-50,m=(x0+x1)/2,u=mix(3,31,o),d=mix(3,17,o);g.fillStyle=K;g.beginPath();g.ellipse(m,y,50,30,0,0,7);g.fill();
  if(o<.06){g.strokeStyle=O;g.lineWidth=5;g.lineCap='butt';g.beginPath();g.moveTo(x0,y-2);g.quadraticCurveTo(m,y+30,x1,y+2);g.stroke();g.lineWidth=3.4;for(let i=0;i<6;i++){g.beginPath();g.moveTo(x0+12+i*11,y+10+Math.sin(i/5*3)*5);g.lineTo(x0+8+i*13,y+25+Math.sin(i/5*3)*5);g.stroke()}return}
  const p=new Path2D;p.moveTo(x0,y);p.quadraticCurveTo(m,y-u*1.7,x1,y+3);p.quadraticCurveTo(m,y+d*1.8,x0,y);g.fillStyle=C;g.fill(p);g.save();g.clip(p);g.fillStyle=K;g.beginPath();g.ellipse(m-8,y-2,17,19,0,0,7);g.fill();g.fillStyle=O;g.beginPath();g.ellipse(m-13,y-8,5,5.5,0,0,7);g.fill();g.restore()}

/* ---------- the lying giant. head at the right, ground at y=800 ---------- */
const chestTop=[[1180,700],[1190,560],[1250,490],[1340,452],[1450,446],[1550,490],[1640,565],[1720,600],[1760,660]];
const legTop=[[425,620],[480,440],[545,275],[600,235],[665,262],[760,400],[880,530],[1000,556],[1120,560],[1240,590]];
const handPts={palm:[[14,-34],[-40,-46],[-92,-50],[-104,0],[-92,48],[-30,44],[14,34]]};
B.far=new Block(12).mass([[60,806],[70,720],[56,640],[64,575],[96,556],[122,585],[128,650],[170,690],[320,668],[520,650],[700,660],[700,806]]).rim([[128,650],[170,690],[320,668],[520,650],[700,660]],{len:44,w:7,gap:12}).cut(76,582,104,578,8,.3).cut(70,610,112,622,6,.2);
B.foot=new Block(13).mass([[60,806],[66,720],[50,640],[56,566],[84,540],[112,548],[128,600],[132,660],[190,720],[196,806]]).rim([[56,640],[62,566],[90,544],[116,560],[132,640],[160,692]],{len:34,w:6,gap:10}).cut(62,560,96,549,9,.2,C).flow([[132,660],[120,720],[124,800]],{n:4,gap:12,off:8,seg:50,w:5});
B.chest=(()=>{const b=new Block(5);b.mass([...chestTop,[1770,806],[1170,806]]);b.rim(chestTop,{len:120,w:8.5,gap:11,lean:.12,bend:.1});for(let i=0;i<5;i++)b.ribbon(curve([[1275+i*50,520-i*3],[1250+i*50,590],[1262+i*50,660],[1300+i*50,700]],false,8),7,O,.4);b.tree(1330,458,46).tree(1356,452,60).tree(1384,450,44);return b})();
B.leg=(()=>{const b=new Block(6);b.mass([[205,806],[196,780],[215,752],[262,738],[335,712],[395,672],...legTop.slice(0),[1290,680],[1300,806],[760,806],[735,700],[690,590],[628,470],[585,520],[540,640],[520,760],[505,806]]);
  b.rim(legTop,{len:135,w:9,gap:11,lean:.1,bend:.08,b:.92});b.rim([[215,752],[262,738],[335,712],[395,672]],{len:34,w:7,gap:10});b.cut(203,772,238,752,10,.25,C).flow([[690,590],[735,700],[760,800]],{n:4,gap:15,off:-70,seg:70,w:6,skip:.3});
  b.flow([[900,620],[1050,640],[1230,660]],{n:4,gap:26,off:10,seg:110,w:6,skip:.35});
  b.tree(884,534,54).tree(912,540,72).tree(938,546,48).tree(700,316,30,1).house(1010,556,34);return b})();
const shTop=[[1470,680],[1490,590],[1540,532],[1600,524],[1650,566],[1680,650]];
B.shoulder=new Block(7).mass([...shTop,[1670,740],[1560,780],[1470,760]],{halo:12}).rim(shTop,{len:92,w:8,gap:10,lean:.1}).flow([[1500,700],[1560,720],[1640,700]],{n:3,gap:14,off:0,seg:50,w:5});
B.upper=new Block(8).mass([[1660,680],[1580,650],[1480,680],[1400,690],[1340,700],[1330,770],[1370,808],[1460,810],[1580,790],[1670,750]],{halo:11}).rim([[1345,700],[1400,690],[1480,680],[1580,650],[1650,676]],{len:56,w:7,gap:10});
B.fore=(()=>{const b=new Block(9),t=[[1172,520],[1220,556],[1300,622],[1390,694],[1440,730]];b.mass([...t,[1430,800],[1370,812],[1300,770],[1210,680],[1132,590]],{halo:11}).rim(t,{len:56,w:7,gap:10,light:[.4,-.9]}).flow([[1150,590],[1220,670],[1310,765]],{n:2,gap:12,off:-12,seg:60,w:5});return b})();
B.hand=(()=>{const b=new Block(10);const f=(x,y,l,w,a)=>{const c=Math.cos(a),s=Math.sin(a),q=(u,v)=>[x+u*c-v*s,y+u*s+v*c];b.mass([q(8,-w/2),q(-l*.5,-w*.54),q(-l*.86,-w*.44),q(-l,0),q(-l*.86,w*.44),q(-l*.5,w*.52),q(8,w/2)],{halo:7}).cut(...q(-l*.84,-w*.1),...q(-l*.97,-w*.05),w*.5,.1,C,.5).cut(...q(-l*.42,-w*.3),...q(-l*.46,w*.32),4,.3).cut(...q(-l*.12,-w*.28),...q(-l*.36,-w*.24),4.5,0)};
  f(-22,40,92,28,-.62);b.mass(handPts.palm,{halo:8});b.rim([[-92,-46],[-40,-44],[12,-32]],{len:40,w:6,gap:9}).cut(-86,-20,-30,-14,5).cut(-88,4,-34,4,5).cut(-86,26,-34,20,5);
  f(-90,38,72,23,-.12);f(-94,14,92,25,-.05);f(-96,-12,100,26,.02);f(-92,-37,86,25,.1);return b})();
B.ground=(()=>{const b=new Block(11),t=[[-900,800],[-400,786],[0,800],[300,797],[760,790],[1100,801],[1500,792],[1900,802],[2300,788],[2800,796],[3400,790]];b.mass([...t,[3400,2400],[-900,2400]]);b.flow(t,{n:5,gap:24,off:16,seg:170,w:7,skip:.45,fade:.5});
  [[1720,796,40],[2250,790,74],[2282,790,96],[2320,790,66],[2420,788,88],[2460,790,60],[-60,796,80],[-90,794,58],[-170,790,90]].forEach(a=>b.tree(...a));b.house(2040,800,32).house(2084,799,26).house(830,794,28);return b})();
B.sky=(()=>{const b=new Block(14),r=b.r;for(let i=0;i<120;i++){const u=Math.pow(r(),.6),x=-900+r()*4300,y=-60+u*740;b.cut(x,y,x+60+r()*150*(u+.2),y+(r()-.5)*10,2+u*7,(r()-.5)*.1,C,.35)}
  const m=[[-900,740],[-500,650],[-200,700],[100,640],[400,700],[900,660],[1400,700],[1900,650],[2250,690],[2500,600],[2760,660],[3400,620]];b.mass([...m,[3400,820],[-900,820]]);b.rim(m,{len:80,w:8,gap:9,min:.5}).flow(m,{n:4,gap:18,off:50,seg:100,w:8,skip:.1});return b})();
function slab(b,x,y,w,h,tilt=0){const c=Math.cos(tilt),s=Math.sin(tilt),q=(u,v)=>[x+u*c-v*s,y+u*s+v*c];b.mass([q(-w/2,-h*.45),q(-w*.2,-h*.56),q(w*.25,-h*.48),q(w*.49,-h*.52),q(w*.51,h*.3),q(w*.3,h*.5),q(-w*.3,h*.44),q(-w*.52,h*.5)],{halo:h*.14,sharp:1});for(let i=0;i<w/16;i++)b.cut(...q(-w*.47+i*16,-h*.42),...q(-w*.46+i*16,-h*(.24-b.r()*.12)),4.5,.1);return b}
const post=(b,x,y,w,h)=>{b.mass([[x-w*.55,y+4],[x-w*.42,y-h*.5],[x-w*.5,y-h],[x+w*.48,y-h],[x+w*.42,y-h*.45],[x+w*.55,y+4]],{halo:5,sharp:1});for(let i=0;i<4;i++)b.cut(x-w*.3+i*w*.05,y-h*(.94-i*.23),x+w*.05,y-h*(.86-i*.23),w*.12,.1);return b};
B.dol=slab(post(post(post(new Block(15),1520,548,24,62),1590,530,24,48),1650,574,24,90),1585,472,196,38,.02);
B.dolDown=slab(new Block(16),1766,806,190,38,-.32).rock(1650,806,34,26).rock(1610,808,26,18);
B.breath=(()=>{const b=new Block(17);for(let i=0;i<9;i++){const x=1868+(i%3-1)*12,y=470-i*26;b.ribbon(curve([[x,y],[x-24-i*3,y-38],[x+4,y-74],[x-30-i*5,y-120]],false,8),12-i*.6,C,.4)}return b})();
B.quake=(()=>{const b=new Block(18);[[80,1],[108,1.25],[138,1.5]].forEach(([R,f])=>{for(let i=0;i<9*f;i++){const a=-2.75+i*(2.35/(9*f))+b.r()*.1,p=[];for(let k=0;k<5;k++)p.push([Math.cos(a+k*.028)*R,Math.sin(a+k*.028)*R*.9]);b.ribbon(p,7,K,.4)}});return b})();
const SPOT={eye:[2030,520,1],shoulder:[1585,470,1.15],chest:[1380,470,1.7],hand:[1090,540,1.2],foot:[92,590,1],all:[1960,470,1.7]};
const Y=(P,x)=>{const q=P.C||=curve(P,false,3);return q.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a)[1]};
function giant(g,s={},t=0){
  B.sky.draw(g);const sh=s.shake?Math.sin(t*15)*s.shake:0;g.save();g.translate(sh,Math.abs(sh)*.5);
  const e=s.eye||0,c=s.chest||0,h=s.hand||0,f=s.foot||0,S=s.shoulder||0;
  B.far.draw(g);at(g,150,790,-.42*f,0,()=>{g.translate(-150,-790);B.foot.draw(g)});
  at(g,1690,690,-.3*(s.all||0),0,()=>{g.translate(-1690,-690);at(g,1980,640,Math.PI/2,0,()=>{B.head.draw(g);eye(g,e)})});
  if(c>.05)at(g,1868,470,0,[1,c],()=>{g.translate(-1868,-470);B.breath.draw(g)});
  at(g,1450,800,0,[1+.03*c,1+.2*c],()=>{g.translate(-1450,-800);B.chest.draw(g)});B.leg.draw(g);
  if(s.man==='knee')man(g,604,238,s.mh||42,{arm:.6});if(s.man==='chest'){const u=s.walk??1,x=mix(1318,1462,u);man(g,x,Y(chestTop,x)+3,s.mh||42,{step:s.step||0,arm:u<1?0:s.arm||0})}
  at(g,0,-64*S-(S?0:26*c),0,0,()=>{B.shoulder.draw(g);S<.5&&B.dol.draw(g)});B.upper.draw(g);
  const rot=.66*h;at(g,1390,745,rot,0,()=>{g.translate(-1390,-745);B.fore.draw(g);at(g,1150,556,-rot*.86+.12*(1-h),1,()=>{B.hand.draw(g);if(s.man==='hand')at(g,-52+(s.walk||0),-44,-rot*.14,0,()=>man(g,0,0,s.mh||42,{step:s.step||0,arm:h}))})});
  B.ground.draw(g);S>=.5&&B.dolDown.draw(g);
  if(s.quake){const q=SPOT[s.quake];at(g,q[0],q[1],0,q[2],()=>B.quake.draw(g))}
  g.restore()}

/* ---------- sitting up ---------- */
B.sit=(()=>{const b=new Block(21),front=[[985,300],[905,390],[880,520],[862,650],[800,760]],back=[[1130,262],[1230,300],[1330,392],[1376,560],[1360,700],[1376,806]];b.mass([...front.slice().reverse(),...back,[800,806]]);b.rim(front.slice().reverse(),{len:64,w:8,gap:11,light:[-1,-.2]}).rim(back,{len:120,w:8.5,gap:11,light:[.5,-.85],min:.35}).flow(back,{n:3,gap:20,off:120,seg:90,w:6});
  b.tree(1246,310,58).tree(1276,336,76).tree(1306,362,50).tree(1340,402,60).house(1190,286,34).tree(1366,500,44);return b})();
B.sitArm=(()=>{const b=new Block(22),u=[[1080,600],[1110,470],[1180,380],[1262,392],[1300,470]];b.mass([...u,[1280,580],[1200,700],[1130,740],[1070,700]],{halo:12}).rim(u,{len:84,w:8,gap:10});const f=[[720,268],[800,330],[920,430],[1040,560],[1110,640]];b.mass([...f,[1140,720],[1080,752],[980,700],[850,560],[730,430],[668,330]],{halo:12}).rim(f,{len:70,w:8,gap:10,light:[-.2,-1]});return b})();
function seated(g,s={}){if(!s.nosky)B.sky.draw(g);B.far.draw(g);at(g,1016,-26,-.1,0,()=>{B.head.draw(g);eye(g,s.eye??1)});B.sit.draw(g);at(g,20,18,0,0,()=>B.leg.draw(g));B.sitArm.draw(g);at(g,700,300,-.12,1.1,()=>B.hand.draw(g));man(g,612,250,s.mh||54,{arm:1,flip:-1});B.ground.draw(g)}

const CROP={eye:{cx:2010,w:430,y:700},shoulder:{cx:1590,w:470,y:760},chest:{cx:1400,w:760,y:800},hand:{cx:1150,w:560,y:760},foot:{cx:170,w:460,y:812}};
const NAME=['eye','shoulder','chest','hand','foot','all'];
/* six lessons are six parts; with another number, neighbours share a part and the last one is the whole body */
const part=(i,n)=>n<2||i===n-1?5:Math.floor(i*5/(n-1));
function board(host,W,H){let cv=host.querySelector('canvas');if(!cv){cv=document.createElement('canvas');host.appendChild(cv)}const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';return[cv.getContext('2d'),cv.width,cv.height]}
const sky=(g,W,H)=>{g.setTransform(1,0,0,1,0,0);g.fillStyle=O;g.fillRect(0,0,W,H)};
function pose(s){const p={},n=s.total;NAME.forEach((k,j)=>{let has=0,ok=1;s.done.forEach((d,i)=>{if(part(i,n)===j){has=1;d||(ok=0)}});if(has&&ok)p[k]=1});p.sit=s.done.every(Boolean);p.quake=s.now>=0?NAME[part(s.now,n)]:null;return p}
const heavy=x=>{x=cl(x);return 1-Math.pow(1-x,3)*Math.cos(x*4.2)};
let raf=0;
function art(host,s){
  cancelAnimationFrame(raf);
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  const[g,W,H]=board(host,w,h),small=w<700,p=pose(s),k=s.moved>=0?NAME[part(s.moved,s.total)]:null;
  const cam=small?{cx:1130,w:Math.max(2330,700*W/H),by:868}:{cx:1130,w:Math.max(2380,770*W/H),by:862},seatCam={cx:small?1040:1180,w:cl(1125*W/H,1280,4200),by:850};
  const lying=(q,c)=>{sky(g,W,H);look(g,W,H,c);giant(g,Object.assign({man:'knee',mh:small?64:48},q));grain(g,W,H)};
  const sat=clip=>{if(!clip)sky(g,W,H);g.save();if(clip){g.setTransform(1,0,0,1,0,0);g.beginPath();const n=16,u=W/n;for(let i=0;i<n;i++){const x=i*u,m=u*cl(clip*1.6-(i%4)*.15);g.moveTo(x+H*.12,0);g.lineTo(x+H*.12+m,0);g.lineTo(x-H*.12+m,H);g.lineTo(x-H*.12,H)}g.rect(0,0,u*cl(clip),H);g.clip();sky(g,W,H)}look(g,W,H,seatCam);seated(g,{mh:small?84:66});grain(g,W,H);g.restore()};
  const rest=()=>p.sit?sat():lying(p,cam);
  if(!k||calm.matches||(!p[k]&&s.done[s.moved]))return rest();
  /* the ground shakes, then one part moves; the camera only ever draws back */
  const up=!!s.done[s.moved],c=CROP[k]||{cx:1700,w:1100,y:830},near={cx:c.cx,w:Math.max(c.w*1.25,(c.w*.6)*W/H),by:c.y+40},t0=performance.now();
  (function go(n){const t=Math.max(0,(n-t0)/1000);
    if(t>=1.45)return rest();
    const q=Object.assign({},p,{quake:null,sit:0,shake:t<.5?7*Math.sin(t/.5*3.14):0});
    if(p.sit){if(t<.55){q.quake='chest';q[k]=0;lying(q,cam)}else sat(cl((t-.55)/.8)||.01)}
    else{const m=heavy((t-.32)/(small?.62:1.05));q[k]=up?m:1-cl(m);const z=small&&up?ease((t-.92)/.5):1;
      lying(q,{cx:mix(near.cx,cam.cx,z),w:mix(near.w,cam.w,z),by:mix(near.by,cam.by,z)})}
    raf=requestAnimationFrame(go)})(t0);
}
/* the list: the same part from close up, in the state it is in now */
const MC={};
function mark(host,st,i,s){
  const k=NAME[part(i,s.total)],id=k+st,w=104,h=58;let m=MC[id];
  if(!m){const d=document.createElement('div'),[g,W,H]=board(d,w,h);m=MC[id]=g.canvas;sky(g,W,H);
    if(k==='all'){look(g,W,H,st==='done'?{cx:900,w:1560,by:850}:{cx:1100,w:2300,by:1000});st==='done'?seated(g):giant(g,st==='now'?{quake:'all'}:{})}
    else{const c=CROP[k];look(g,W,H,{cx:c.cx,w:c.w,by:c.y});giant(g,st==='done'?{[k]:1}:st==='now'?{quake:k}:{})}grain(g,W,H);
    if(st==='done'){const b=new Block(9+i),z=W/w;b.mass([[-4,h-4],[w*.3,h-6],[w*.7,h-4.5],[w+4,h-6],[w+4,h+4],[-4,h+4]],{c:C,sharp:1});g.setTransform(z,0,0,z,0,0);b.draw(g)}}
  const[g]=board(host,w,h);g.setTransform(1,0,0,1,0,0);g.drawImage(m,0,0)
}
/* workbook: writing does not move the giant. The small man steps up onto the page that was written */
function write(host,on){
  if(host._on===on)return;const first=host._on===undefined;host._on=on;cancelAnimationFrame(host._r);
  const[g,W,H]=board(host,64,44),z=W/64,d=u=>{g.setTransform(z,0,0,z,0,0);g.clearRect(0,0,64,44);if(on)man(g,mix(-14,34,u),44,34,{c:C,step:u<1?u*16:0,arm:u<1?0:1})};
  if(!on||first||calm.matches)return d(1);
  const t0=performance.now();(function go(n){const u=cl((n-t0)/700);d(u);if(u<1)host._r=requestAnimationFrame(go)})(t0)
}
window.bwcBook={art,mark,write};
})();
