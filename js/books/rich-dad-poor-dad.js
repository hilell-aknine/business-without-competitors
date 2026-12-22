/* rich-dad-poor-dad: two cloths on both sides of a slanted seam. A pocket sewn shut with a note in it is a lesson that was done. Drawing functions ported from the brand book. */
(function () {
'use strict';
let PH=false;
const C={p:'#4B2A73',l:'#FFF7DF',y:'#F5C542',v:'#D9C8EA',n:'#2C1747',m:'#8FC0A6',b:'#B94A36',s:'#7FA3C4',w:'#A9764C'};
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const mix=(h,a)=>{const n=parseInt(h.slice(1),16),f=i=>Math.max(0,Math.min(255,(n>>i&255)+a*255|0));return`rgb(${f(16)},${f(8)},${f(0)})`};
const bolts={};
function bolt(col,kind='felt'){
  const key=col+kind;if(bolts[key])return bolts[key];
  const c=document.createElement('canvas'),S=c.width=c.height=192,g=c.getContext('2d');seed=77;
  g.fillStyle=col;g.fillRect(0,0,S,S);const dk=parseInt(col.slice(1,3),16)<120;
  if(kind=='felt'){for(let i=0;i<1500;i++){const x=rnd()*S,y=rnd()*S,a=rnd()*6.3,l=5+rnd()*11,b=(rnd()-.5)*2;g.strokeStyle=mix(col,rnd()>.5?(dk?.13:.07):(dk?-.09:-.1));g.globalAlpha=.32;g.lineWidth=.7;for(const[u,v]of[[0,0],[S,0],[0,S],[-S,0],[0,-S]]){if(x+u<-16||x+u>S+16||y+v<-16||y+v>S+16)continue;g.beginPath();g.moveTo(x+u,y+v);g.quadraticCurveTo(x+u+Math.cos(a+b)*l*.6,y+v+Math.sin(a+b)*l*.6,x+u+Math.cos(a)*l,y+v+Math.sin(a)*l);g.stroke()}}}
  else{const st=kind=='twill'?6:4;for(let y=0;y<S;y+=st)for(let x=0;x<S;x+=st){const on=kind=='twill'?(x+y)/st%3<1:(x+y)/st%2<1;g.globalAlpha=.10+rnd()*.13;g.fillStyle=mix(col,on?.10:-.17);if(kind=='twill')g.fillRect(x,y,st,st);else on?g.fillRect(x,y+.6,st,st-1.4):g.fillRect(x+.6,y,st-1.4,st)}
    for(let i=0;i<9;i++){g.globalAlpha=.10;g.fillStyle=mix(col,-.25);const q=(rnd()*S/st|0)*st;i%2?g.fillRect(0,q,S,st-1):g.fillRect(q,0,st-1,S)}
    if(kind=='plaid'){g.globalAlpha=.11;g.fillStyle='#4B2A73';g.fillRect(0,0,S/2,S);g.fillRect(0,0,S,S/2);g.globalAlpha=.4;g.fillStyle='#FFF7DF';g.fillRect(S*.72,0,7,S);g.fillRect(0,S*.72,S,7)}}
  return bolts[key]=c}
const probe=document.createElementNS('http://www.w3.org/2000/svg','path');const known={};
const raw={};
function trace(d){if(raw[d])return raw[d];probe.setAttribute('d',d);const L=probe.getTotalLength(),n=Math.max(2,Math.min(90,Math.ceil(L/9))),o=[];for(let i=0;i<=n;i++){const p=probe.getPointAtLength(L*i/n);o.push([p.x,p.y])}return raw[d]=[L,o]}
function along(d,gap){const k=gap+d;if(known[k])return known[k];const[L,R]=trace(d),m=R.length-1,n=Math.max(1,Math.round(L/gap)),o=[];for(let i=0;i<=n;i++){const u=i/n*m,q=Math.min(m-1,u|0),f=u-q,a=R[q],b=R[q+1];o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])])}return known[k]=o}
function stitch(g,x,y,a,l,c,w=3.4){const X=Math.cos(a)*l/2,Y=Math.sin(a)*l/2;g.lineCap='round';
  const ln=(s,k,dx,dy)=>{g.strokeStyle=s;g.lineWidth=k;g.beginPath();g.moveTo(x-X+dx,y-Y+dy);g.lineTo(x+X+dx,y+Y+dy);g.stroke()};
  ln('rgba(25,8,45,.34)',w,1.2,2);ln(c,w,0,0);if(w>2)ln('rgba(255,255,255,.42)',w*.28,-.4,-w*.24)}
/* running stitch, `inn` moves it inside the edge */
function run(g,d,c,{gap=15,len=9,inn=0,w=3,to=1,from=0}={}){const P=along(d,gap),n=P.length-1;for(let i=0;i<n;i++){const u=i/n;if(u<from||u>to)continue;const[x,y,a]=P[i];stitch(g,x-Math.sin(a)*inn,y+Math.cos(a)*inn,a,len,c,w)}}
/* a cut piece of felt lying on the cloth below */
function patch(g,d,col,{k='felt',up=5,fuzz=1}={}){const P=new Path2D(d);
  g.save();g.translate(up*.5,up);g.fillStyle='rgba(25,8,45,.30)';g.fill(P);g.restore();
  g.fillStyle=g.createPattern(bolt(col,k),'repeat');g.fill(P);
  if(fuzz){const E=along(d,PH?9:4.5);seed=E.length+9;g.lineWidth=.9;g.strokeStyle=mix(col,.05);g.globalAlpha=.75;g.beginPath();for(const[x,y,a]of E){const b=a-1.57+(rnd()-.5)*2.2,l=1.5+rnd()*3.6;g.moveTo(x,y);g.lineTo(x+Math.cos(b)*l,y+Math.sin(b)*l)}g.stroke();g.globalAlpha=1}
  g.save();g.clip(P);g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.16)';g.translate(0,1.5);g.stroke(P);g.translate(0,-4);g.strokeStyle='rgba(25,8,45,.13)';g.stroke(P);g.restore()}
const at=(g,x,y,s,a,f)=>{g.save();g.translate(x,y);g.rotate(a||0);g.scale(s,s);f(g);g.restore()};
const NOTE='M-46 -23Q0 -27 46 -23L47 23Q0 27 -46 24Z';
function needle(g){g.lineCap='round';g.strokeStyle='rgba(25,8,45,.3)';g.lineWidth=5;g.beginPath();g.moveTo(3,5);g.lineTo(93,5);g.stroke();
  g.fillStyle='#C9CBD6';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(55,-6,92,-4.5);g.quadraticCurveTo(99,0,92,4.5);g.quadraticCurveTo(55,6,0,0);g.fill();g.strokeStyle='#FFFFFF';g.lineWidth=1.4;g.beginPath();g.moveTo(12,-1.2);g.lineTo(74,-3);g.stroke();g.strokeStyle='#2C1747';g.lineWidth=2.4;g.beginPath();g.moveTo(80,0);g.lineTo(89,0);g.stroke()}
function pin(g,c=C.b){g.strokeStyle='#C9CBD6';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,44);g.stroke();g.fillStyle='rgba(25,8,45,.3)';g.beginPath();g.arc(2,3,8,0,7);g.fill();g.fillStyle=c;g.beginPath();g.arc(0,0,8,0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(-3,-3,2.4,0,7);g.fill()}
function strand(g,d,c=C.y,w=3){const P=new Path2D(d);g.lineCap='round';g.save();g.translate(1.5,3);g.strokeStyle='rgba(25,8,45,.28)';g.lineWidth=w;g.stroke(P);g.restore();g.strokeStyle=c;g.lineWidth=w;g.stroke(P);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=w*.3;g.stroke(P)}
/* the pocket: 240 wide, 270 high, origin top centre */
const PKT='M-118 0Q0 7 118 0L114 196 0 262 -114 196Z',BAND='M-124 -14Q0 -6 124 -14L122 38Q0 46 -122 38Z';
function line(x1,y1,x2,y2,c,w=4.5,dash='11 9'){return`<path d="M${x1+1.5} ${y1+2.5}L${x2+1.5} ${y2+2.5}" stroke="#19082d" stroke-opacity=".32" stroke-width="${w}" stroke-dasharray="${dash}"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/><path d="M${x1} ${y1-1}L${x2} ${y2-1}" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="${dash}"/>`}

/* ---------- this page ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)'),root=document.documentElement;
[['felt',C.p,'felt'],['linen',C.l,'linen'],['plaid',C.v,'plaid'],['night',C.n,'felt']].forEach(([n,c,k])=>root.style.setProperty('--cloth-'+n,`url(${bolt(c,k).toDataURL()})`));
const cl=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),dpr=()=>Math.min(2,Math.max(1,window.devicePixelRatio||1));
/* gold pocket with purple thread on the felt, purple pocket with gold thread on the linen */
const suit=onFelt=>onFelt?{col:C.y,band:'#E9B32C',thread:C.p,chalk:'#C3AEDF',note:C.v}:{col:C.p,band:'#5E3A8A',thread:C.y,chalk:'#7A5CA3',note:C.v};
const EDGE='M-112 25Q0 33 112 25';
const paper=g=>{patch(g,'M-70 -30L70 -34 72 60 -70 60Z',C.v,{up:4});run(g,'M-52 -12L50 -15',C.p,{gap:11,len:8,w:2.6})};
/* sew: how much of the seam is closed. note: 0 above the pocket, 1 inside */
function pouch(g,z,o){
  const q=suit(o.felt),big=z<.5?1.35:1;
  if(o.st==='no'){for(const d of[PKT,'M-116 40Q0 48 116 40'])run(g,d,q.chalk,{gap:20,len:12,w:2.8*big});for(const x of[-118,118])for(const a of[.78,-.78])stitch(g,x,0,a,20,q.chalk,2.8*big);return}
  g.fillStyle='rgba(25,8,45,.42)';g.beginPath();g.ellipse(0,0,112,13,0,0,7);g.fill();
  if(o.note!=null)at(g,14,-26-(1-o.note)*150,1,.05+(1-o.note)*.3,paper);
  patch(g,PKT,q.col,{up:o.sew<1?12:8});
  run(g,PKT,q.thread,{gap:17,len:10.5,inn:12,w:3.6*big,from:o.from||0,to:o.sew});
  patch(g,BAND,q.band,{up:4});if(o.sew>=1)run(g,EDGE,q.thread,{gap:17,len:10.5,w:3.6*big});
  if(o.pins){at(g,-92,64,1.1,-.5,g=>pin(g,o.felt?C.b:C.b));at(g,-84,150,1.1,-.7,g=>pin(g))}
  if(o.needle){const P=along(PKT,17),k=Math.min(P.length-1,Math.floor(o.sew*(P.length-1))),[x,y,a]=P[k],nx=x-Math.sin(a)*12,ny=y+Math.cos(a)*12,e=o.dip||0,tx=nx+(o.lead||34)-e*12,ty=ny-6-e*20;strand(g,`M${nx} ${ny}Q${(nx+tx)/2} ${ny+26} ${tx} ${ty}`,q.thread,3.4*big);at(g,tx,ty,1.05,-.35,needle)}
  if(o.sew>=1&&!o.needle)strand(g,'M0 250q-10 16 4 22t12 -12q-4 -12 -14 -8l-14 24M4 260l18 20',o.felt?C.b:C.y,3.6*big);
}
const REST={done:{sew:1,note:1},now:{from:.26,sew:.62,pins:1,needle:1,lead:40}};
let raf=0;
function art(host,s){
  cancelAnimationFrame(raf);
  const W=host.clientWidth,H=host.clientHeight,n=s.total;if(W<200||!H||!n)return;
  PH=W<700;
  const rows=PH?(n>6?Math.ceil(n/4):Math.ceil(n/3)):(n>8?2:1),cols=Math.ceil(n/rows),cw=(W-(PH?14:W*.06))/cols,rh=H/rows,z=Math.min(cw/(PH?270:286),(rh-4)/344),d=dpr();
  let cv=host.querySelector('canvas');if(!cv){cv=document.createElement('canvas');host.appendChild(cv)}
  const seam=cloth(),place=i=>{const r=i/cols|0,k=i%cols,x=W-(PH?7:W*.03)-(k+.5)*cw,y=r*rh+64*z+(rh-344*z)/2;return[x,y,seam(x,y+110*z),((i*37)%5-2)*.012]};
  const one=(g,i,o)=>{const[x,y,felt,a]=place(i);at(g,x,y,z,a,g=>pouch(g,z,{...o,felt}))};
  const ctx=c=>{c.width=Math.round(W*d);c.height=Math.round(H*d);const g=c.getContext('2d');g.scale(d,d);g.lineJoin='round';return g};
  const st=i=>s.done[i]?REST.done:i===s.now?REST.now:{st:'no'};
  const all=(g,skip)=>{for(let i=0;i<n;i++)if(i!==skip)one(g,i,st(i))};
  if(s.moved<0||calm.matches){all(ctx(cv),-1);return}
  const m=s.moved,add=s.done[m],base=document.createElement('canvas');all(ctx(base),m);
  const g=ctx(cv),t0=performance.now();
  (function go(now){const t=Math.max(0,(now-t0)/1000);g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.drawImage(base,0,0);g.restore();
    if(t>=1.4){one(g,m,st(m));return}
    if(add){const k=cl(t,0,.95),N=Math.max(1,along(PKT,17).length-1);one(g,m,{sew:Math.floor(k*N)/N,needle:k<1,dip:Math.sin(k*N%1*3.14),pins:k<.12,note:t>.8?1-(1-cl(t,.8,1.25))**3:null})}
    else{const k=cl(t,0,.7);k<1?one(g,m,{sew:1-k,needle:0,note:t<.35?1-cl(t,0,.35)*.9:null}):one(g,m,st(m))}
    raf=requestAnimationFrame(go)})(t0);
}

/* ---------- the two seams of the page: one across the opening, one between the lesson and the list ---------- */
const NS='http://www.w3.org/2000/svg';
function layer(el){let b=el.querySelector(':scope>.rd-half'),v=el.querySelector(':scope>.rd-sew');if(!b){b=document.createElement('div');b.className='rd-half';b.setAttribute('aria-hidden','true');v=document.createElementNS(NS,'svg');v.setAttribute('class','rd-sew');v.setAttribute('aria-hidden','true');el.append(b,v)}return[b,v]}
function sew(el,p,q,poly,extra){const[b,v]=layer(el),w=el.clientWidth,h=el.clientHeight,L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,x=(q[1]-p[1])/L*13,y=-(q[0]-p[0])/L*13;
  b.style.clipPath=`polygon(${poly})`;v.setAttribute('viewBox',`0 0 ${w} ${h}`);
  v.innerHTML=`<g fill="none" stroke-linecap="round"><path d="M${p}L${q}" stroke="#19082d" stroke-opacity=".28" stroke-width="7"/>${line(p[0]+x,p[1]+y,q[0]+x,q[1]+y,C.y)}${line(p[0]-x,p[1]-y,q[0]-x,q[1]-y,C.b,3.4,'9 11')}${extra||''}</g>`}
/* draws both seams, and answers: is this point of the drawing on the felt? */
function cloth(){
  const hero=document.querySelector('.pc-hero'),lay=document.querySelector('.pc-layout'),host=document.getElementById('pcArt');if(!hero||!host||!host.offsetParent)return x=>x>host.clientWidth/2;
  const w=hero.clientWidth,h=hero.clientHeight,ox=host.offsetLeft,oy=host.offsetTop;let p,q;
  const cut=w<700?18:34,low=`<path d="M0 ${h-2}L${w} ${h-cut-2}" stroke="#19082d" stroke-opacity=".3" stroke-width="8"/>`;
  if(w<700){const y=oy+host.clientHeight*.5;p=[0,y+15];q=[w,y-15];sew(hero,p,q,`0 0,100% 0,100% ${q[1]}px,0 ${p[1]}px`,low+line(0,h-16,w,h-cut-16,C.p,4))}
  else{p=[w*.553,0];q=[w*.47,h];const m=q[0]+(p[0]-q[0])*.045;sew(hero,p,q,`${p[0]}px 0,100% 0,100% 100%,${q[0]}px 100%`,low+line(0,h-17,m-20,h-17-cut*(m-20)/w,C.p,4)+line(m+22,h-17-cut*(m+22)/w,w,h-cut-17,C.y,4))}
  if(lay)divide(lay);
  return w<700?(x,y)=>y+oy<p[1]+(q[1]-p[1])*x/w:(x,y)=>x+ox>p[0]+(q[0]-p[0])*(y+oy)/h;
}
function divide(lay){const side=lay.querySelector('.pc-side'),w=lay.clientWidth,h=lay.clientHeight;if(!side||!h)return;
  if(w>960){const L=side.offsetLeft,p=[L-62,0],q=[L-26,h];sew(lay,p,q,`${p[0]}px 0,100% 0,100% 100%,${q[0]}px 100%`)}
  else{const y=side.offsetTop,p=[0,y-22],q=[w,y-50];sew(lay,q,p,`0 ${p[1]}px,100% ${q[1]}px,100% 100%,0 100%`)}}
if(window.ResizeObserver){const lay=document.querySelector('.pc-layout');if(lay){let k='';new ResizeObserver(()=>{const n=lay.clientWidth+'x'+lay.clientHeight;if(n!==k){k=n;divide(lay)}}).observe(lay)}}

/* ---------- small signs ---------- */
function small(host,w,h){const d=dpr(),c=document.createElement('canvas');c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);g.lineJoin='round';host.replaceChildren(c);return g}
/* the list lies on the felt: chalk line, pocket on the table with a needle, closed pocket with its note */
function mark(host,st){at(small(host,56,60),st==='now'?24:28,14,.16,0,g=>{
  if(st==='no'){run(g,PKT,'#C3AEDF',{gap:40,len:24,w:9});return}
  if(st==='done')at(g,10,-26,1.5,.1,g=>patch(g,NOTE,C.v,{fuzz:0}));
  patch(g,PKT,C.y,{up:9,fuzz:0});
  if(st==='now'){run(g,PKT,C.b,{gap:36,len:22,inn:22,w:9,from:.24,to:.6});at(g,34,226,1.9,-.5,needle)}
  else run(g,PKT,C.p,{gap:36,len:22,inn:22,w:9})})}
/* beside an answer: the place of a note, or the note itself held by a pin */
function write(host,on){const g=small(host,46,36);if(!on){run(g,'M5 9H41V31H5Z','#7A5CA3',{gap:7.4,len:3.6,w:1.8});return}at(g,23,20,.8,-.05,g=>{const d='M-23 -14L23 -15 24 15 -23 16Z';patch(g,d,C.v,{up:3,fuzz:0});run(g,'M-15 -3H14',C.p,{gap:7,len:4.5,w:2});run(g,'M-15 7H4',C.p,{gap:7,len:4.5,w:2})});at(g,37,6,.5,.5,g=>pin(g))}
window.bwcBook={art,mark,write};

})();
