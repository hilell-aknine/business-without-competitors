/* psychology-of-money: one table, painted in oil. Each lesson is a thing left on it; a note is tied only to a finished one.
   The room, the things and the oil come from the book's own drawing code. */
(function () {
  'use strict';
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},mix=(a,b,t)=>a+(b-a)*t,calm=matchMedia('(prefers-reduced-motion: reduce)');
  const rnd=(a,b=0,c=0)=>{let n=Math.imul(a+17,374761393)+Math.imul(b+31,668265263)+Math.imul(c+7,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
  const lin=(g,x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
  const rad=(g,x,y,r,...s)=>{const q=g.createRadialGradient(x,y,0,x,y,r);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q};
  const P=(g,d,f,s,w)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(p)}};
  const at=(g,x,y,s,f)=>{g.save();g.translate(x,y);g.scale(s,s);f(g);g.restore()};
  const cast=(g,w,len=1.7,a=.5)=>{g.save();g.translate(w*.35*len,-6);g.scale(w*len,w*.17);g.fillStyle=rad(g,0,0,1,`rgba(18,16,14,${a})`,`rgba(18,16,14,${a*.75})`,'rgba(18,16,14,0)');g.fillRect(-1,-1,2,2);g.restore()};
  const O={
hat(g){cast(g,190);P(g,'M-200 -26C-190 -64-90 -76 0 -76 100 -76 196 -62 204 -24 190 8 80 14 0 14-90 14-196 6-200 -26Z',lin(g,-180,-60,180,10,'#F7DC94','#D9A94F','#8d6426'));P(g,'M-104 -44C-112 -130-84 -178-40 -182-14 -170 22 -170 46 -182 88 -176 112 -128 106 -44 60 -22-60 -22-104 -44Z',lin(g,-110,-120,110,-90,'#FBE6A8','#E0B45C','#7f5820'));
 P(g,'M-107 -84C-60 -60 60 -60 109 -84L107 -42C60 -20-60 -20-105 -42Z',lin(g,-105,0,105,0,'#C65A37','#8d3520','#4c190f'));for(let i=0;i<7;i++)P(g,`M${-190+i*6} ${-24-i*5}C${-90} ${6-i*9} 90 ${6-i*9} ${192-i*7} ${-22-i*5}`,0,i%2?'rgba(120,78,24,.45)':'rgba(255,240,180,.5)',3);for(let i=0;i<5;i++)P(g,`M${-92+i*4} ${-104-i*15}C-40 ${-86-i*15} 40 ${-86-i*15} ${94-i*4} ${-104-i*15}`,0,'rgba(120,78,24,.42)',3);P(g,'M-40 -182C-14 -160 22 -160 46 -182 20 -172-14 -172-40 -182Z','#9a6d2a')},
candle(g,on=1){cast(g,120);P(g,'M-112 -20C-112 -46 112 -46 112 -20 112 10-112 10-112 -20Z',lin(g,-110,0,110,0,'#F0CF84','#B07F33','#5e3f14'));P(g,'M-92 -22C-80 -36 80 -36 92 -22 80 -10-80 -10-92 -22Z','#7a5420');P(g,'M106 -26C160 -60 166 2 108 -8',0,'#A8782E',12);P(g,'M-44 -30-40 -300C-20 -314 22 -314 42 -300L46 -30C20 -18-24 -18-44 -30Z',lin(g,-44,0,46,0,'#FFF9E4','#EADDB8','#A2946F'));P(g,'M-40 -300C-20 -286 22 -286 42 -300 22 -314-20 -314-40 -300Z',on?'#FFEDB0':'#CFC19A');P(g,'M-40 -298C-46 -250-28 -240-30 -200-28 -190-18 -194-18 -206-14 -250-20 -270-14 -290M24 -290C22 -256 32 -250 32 -226',0,'#FFFDF0',11);P(g,'M0 -300C-2 -316 4 -322 2 -332',0,'#2c1b12',6);
 if(on){g.fillStyle=rad(g,2,-366,190,'rgba(255,214,120,.62)','rgba(255,180,80,.2)','rgba(255,170,70,0)');g.fillRect(-200,-560,400,400);P(g,'M2 -322C-34 -346-14 -386 6 -432 26 -388 40 -346 2 -322Z',lin(g,0,-430,0,-322,'#FFB03B','#FFE27A','#FFF9D8'));P(g,'M3 -326C-10 -340-4 -356 5 -372 14 -354 16 -338 3 -326Z','#FFFFFF')}
 else{P(g,'M2 -334C-20 -366 34 -392 12 -430-8 -466 60 -486 70 -530 76 -556 120 -560 150 -590',0,'rgba(206,210,196,.55)',20);P(g,'M2 -334C-16 -366 30 -392 14 -430-4 -466 54 -488 66 -530',0,'rgba(236,236,220,.8)',7)}},
glass(g,over=0){cast(g,120,1.6,.34);if(over){P(g,'M-190 12C-150 -34 60 -44 160 -26 250 -20 330 -6 356 24 330 58 150 44 90 60-20 76-170 60-190 12Z','rgba(150,190,184,.72)');P(g,'M-150 18C-90 44 40 40 110 30M170 -6C240 -4 290 8 310 20',0,'rgba(245,252,244,.85)',6)}
 P(g,'M-86 -270-64 -14C-40 2 40 2 64 -14L86 -270Z','rgba(196,218,206,.42)');const y=over?-276:-176,w=over?87:78;P(g,`M${-w} ${y}L-62 -20C-40 -6 40 -6 62 -20L${w} ${y}Z`,lin(g,-80,0,80,0,'rgba(214,236,226,.92)','rgba(112,158,150,.85)','rgba(48,92,88,.9)'));P(g,`M${-w} ${y}C-60 ${y-(over?26:16)} 60 ${y-(over?26:16)} ${w} ${y} 60 ${y+18}-60 ${y+18} ${-w} ${y}Z`,'#DCEEE4');
 P(g,'M-86 -270C-60 -286 60 -286 86 -270',0,'rgba(248,252,244,.9)',5);P(g,'M-86 -270C-60 -254 60 -254 86 -270',0,'rgba(248,252,244,.75)',5);P(g,'M-66 -236-52 -40',0,'rgba(255,255,250,.85)',11);P(g,'M72 -240 56 -34',0,'rgba(255,255,250,.35)',6);
 if(over){P(g,'M-88 -272C-100 -200-82 -140-84 -60-88 -20-100 0-110 14M88 -272C104 -220 82 -120 92 -40 96 -10 110 4 130 12M20 -262C30 -190 14 -120 24 -30',0,'rgba(214,238,230,.85)',13);P(g,'M-90 -262C-100 -196-84 -150-87 -80',0,'#fff',4)}
 else{P(g,'M-80 -178C-50 -158 50 -158 80 -178',0,'#6b2413',11);P(g,'M-80 -181C-50 -161 50 -161 80 -181',0,'#D2603C',7);P(g,'M76 -178C96 -190 112 -164 92 -160M78 -176C100 -160 112 -140 116 -112M80 -174C92 -150 90 -130 98 -100',0,'#C4532F',6)}},
bowl(g,up=1,cov=1){cast(g,180,1.5);const r=up*150;
 if(cov){P(g,`M-176 -128C-170 ${-150-r*1.15}-70 ${-160-r*1.35} 0 ${-160-r*1.33} 80 ${-162-r*1.35} 172 ${-150-r*1.1} 178 -128Z`,rad(g,-60,-150-r,250,'#FFFDF0','#EADFC6','#A79B7E'))}
 else{P(g,'M-172 -132C-120 -172 120 -172 172 -132 120 -96-120 -96-172 -132Z','#6a4a30');P(g,`M-150 -124C-130 ${-140-r*.5}-60 ${-146-r*.4}-6 ${-134-r*.3} 60 ${-150-r*.5} 128 ${-142-r*.3} 152 -124 110 -96-110 -96-150 -124Z`,rad(g,-40,-150,190,'#FBEFD2','#E3CFA3','#B0986a'));for(const x of [-88,-40,14,66])P(g,`M${x} -128c4 -16 28 -16 30 0 -4 12-26 12-30 0Z`,'#8f774c')}
 P(g,'M-182 -134C-170 -40-110 0-70 0L74 0C114 0 172 -40 184 -134 120 -92-120 -92-182 -134Z',lin(g,-180,-60,180,-20,'#8FB0A2','#4E7A6C','#1b352d'));P(g,'M-170 -100C-110 -62 110 -62 172 -100M-156 -74C-110 -42 100 -40 158 -74',0,'#EFE7D6',7);P(g,'M-164 -96C-150 -50-120 -22-96 -14',0,'rgba(230,245,230,.6)',10);
 if(cov){P(g,`M-184 -136C-120 -92 120 -92 186 -136L200 -70C176 -84 170 -50 150 -52 130 -70 116 -34 92 -36 60 -60 44 -26 10 -30-24 -56-52 -24-84 -34-110 -62-140 -36-160 -58-176 -84-190 -60-202 -76Z`,lin(g,-190,-100,190,-60,'#FFFDF2','#E6DABD','#93886c'));P(g,`M-150 -122C-130 ${-150-r*.8}-80 ${-160-r}-40 ${-160-r*1.1}M-60 -108C-50 ${-140-r*.7}-20 ${-150-r} 0 ${-156-r}M120 -116C118 ${-150-r*.6} 90 ${-150-r*.9} 60 ${-156-r}`,0,'rgba(120,108,80,.5)',6);P(g,'M-186 -124C-120 -82 120 -82 188 -124',0,'#A8472B',7);P(g,'M-190 -108C-120 -66 120 -66 192 -108',0,'#A8472B',4)}},
clock(g){cast(g,100);P(g,'M-62 -14-84 6M62 -14 84 6',0,'#3c2817',15);P(g,'M-58 -188C-100 -190-96 -240-54 -234-34 -230-26 -208-30 -196Z',lin(g,-90,0,-30,0,'#F2D084','#8a5f22'));P(g,'M58 -188C100 -190 96 -240 54 -234 34 -230 26 -208 30 -196Z',lin(g,30,0,90,0,'#C99A45','#5e3f14'));P(g,'M0 -196 0 -232',0,'#6b4717',9);P(g,'M0 -200C120 -200 120 0 0 0-120 0-120 -200 0 -200Z',lin(g,-90,-160,90,-40,'#C65F3D','#A8472B','#4b180d'));P(g,'M0 -178C94 -178 94 -22 0 -22-94 -22-94 -178 0 -178Z',rad(g,-20,-120,110,'#FFFDF0','#F0E5C8','#BFAF89'));
 for(let i=0;i<12;i++){const a=i*Math.PI/6;P(g,`M${Math.sin(a)*52} ${-100-Math.cos(a)*62}L${Math.sin(a)*62} ${-100-Math.cos(a)*72}`,0,'#2b3a33',i%3?4:8)}P(g,'M0 -100-30 -128',0,'#1E3B33',9);P(g,'M0 -100 16 -152',0,'#1E3B33',6)},
slip(g){P(g,'M-60 10C-70 -90-50 -170-30 -250L78 -238C60 -160 54 -60 70 20 40 34-30 30-60 10Z','rgba(16,20,16,.3)');P(g,'M-70 4C-82 -90-60 -170-40 -256L70 -244C52 -166 44 -66 60 14 40 4 30 24 12 12 0 4-14 24-32 10-46 2-54 18-70 4Z',lin(g,-70,-200,70,0,'#FFFEF6','#DDD3B8'));for(let i=0;i<8;i++)P(g,`M${-36-i*3} ${-222+i*26}L${i%3==1?0:34-i*2} ${-218+i*26}M${40-i*2} ${-217+i*26}l12 1`,0,'#5b625a',i==7?9:5)},
ring(g){g.save();g.scale(1,.26);g.lineWidth=17;g.strokeStyle='rgba(247,222,170,.82)';g.beginPath();g.arc(0,0,78,0,7);g.stroke();g.lineWidth=5;g.strokeStyle='rgba(60,36,18,.5)';g.beginPath();g.arc(0,0,91,.3,3.4);g.stroke();g.restore()},
tag(g){P(g,'M-110 -74C-70 -90-40 -60 0 -52',0,'#54361d',7);P(g,'M0 -84 142 -62 122 40-20 14Z','rgba(12,16,12,.42)');P(g,'M-6 -92 136 -70 116 30-26 4Z',lin(g,0,-90,120,30,'#FFFFF8','#EFE6CE'));P(g,'M6 -50l1 0',0,'#8a5a30',12);P(g,'M34 -58C60 -66 70 -40 112 -46M16 -30C44 -42 62 -14 104 -20M10 -8C30 -16 44 2 66 0',0,'#1E3B33',7)}
};
function room(g,W,H,ty){
 g.fillStyle=lin(g,0,0,W,H*.7,'#5F7D6C','#47645A','#2A443C');g.fillRect(0,0,W,ty);
 for(let i=0;i<60;i++){g.fillStyle=i%2?'rgba(150,170,130,.1)':'rgba(12,34,30,.14)';g.fillRect(rnd(i)*W-80,rnd(i,1)*ty,190,26+rnd(i,2)*60)}
 g.fillStyle=lin(g,0,ty,0,H,'#7d5334','#A87449','#8c5d39');g.fillRect(0,ty,W,H-ty);
 const f=H-(H-ty)*.2;for(let i=1;i<4;i++){const y=ty+(f-ty)*(i/4)**1.3;P(g,`M0 ${y}L${W} ${y+3}`,0,'rgba(50,28,14,.6)',4);P(g,`M0 ${y+4}L${W} ${y+7}`,0,'rgba(230,180,120,.35)',3)}
 for(let i=0;i<70;i++){const x=rnd(i,5)*W,y=ty+rnd(i,6)*(f-ty),l=60+rnd(i,7)*190;P(g,`M${x} ${y}q${l/2} ${rnd(i,8)*8-4} ${l} 0`,0,i%3?'rgba(66,38,20,.3)':'rgba(236,190,130,.28)',2+rnd(i,9)*3)}
 g.fillStyle=lin(g,0,f,0,H,'#D49A62','#63412a','#442b1a');g.fillRect(0,f,W,H-f);
 const d=W*.5;P(g,`M${d-130} ${f+16}L${d+130} ${f+16} ${d+130} ${H+9} ${d-130} ${H+9}Z`,0,'#2e1b10',6);P(g,`M${d-13} ${f+(H-f)*.62}l26 0`,0,'#D8AC50',16);
 P(g,`M${W*.83} ${f-12}l44 -22 18 8`,0,'#3f2413',5);P(g,`M0 ${ty}L${W} ${ty}`,0,'rgba(20,20,14,.5)',7)}
/* the painting takes long, so it is made in short turns between other work; nothing waits for it */
const T={until:Infinity},turns=(g,done)=>{const o={off:false};setTimeout(function go(){if(o.off)return;T.until=performance.now()+10;const r=g.next();T.until=Infinity;if(r.done)done(r.value);else setTimeout(go,0)},0);return o};
function* oil(w,h,W,H,draw){const k=w/W,r=mk(w,h),a=r.getContext('2d',{willReadFrequently:true});a.scale(k,k);draw(a);yield;const c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(r,0,0);g.lineCap='round';
 const LAY=w<480?[[.03,0,.95],[.014,9,.9],[.0074,15,.88]]:[[.021,0,.95],[.0105,7,.9],[.0058,10,.88],[.0034,20,.82]];
 for(let L=0;L<LAY.length;L++){const[q,th,al]=LAY[L],R=Math.max(1.5,q*Math.max(w,h*.8)),sw=Math.ceil(w/R),sh=Math.ceil(h/R),m=mk(sw,sh),b=m.getContext('2d',{willReadFrequently:true});b.imageSmoothingQuality='high';b.drawImage(r,0,0,sw,sh);const d=b.getImageData(0,0,sw,sh).data,l=(x,y)=>{x=x<0?0:x>=sw?sw-1:x;y=y<0?0:y>=sh?sh-1:y;const i=(y*sw+x)*4;return d[i]*.3+d[i+1]*.59+d[i+2]*.11};
  for(let n=0;n<sw*sh;n++){if(!(n&63)&&performance.now()>T.until)yield;const y=(n*7919)%(sw*sh)/sw|0,x=(n*7919)%(sw*sh)%sw,gx=l(x+1,y)-l(x-1,y),gy=l(x,y+1)-l(x,y-1),mg=Math.abs(gx)+Math.abs(gy);if(mg<th)continue;
   const i=(y*sw+x)*4,z=rnd(x,y,L),u=(z-.5)*(L?16:22),ang=mg>8?Math.atan2(gx,-gy):Math.sin(x*R/w*7+L)*.8+Math.cos(y*R/w*9)*.7+(z-.5)*.5,E=mg>45?.35:1,len=R*(L<2?2.6:1.8)*(.6+z)*(mg>45&&L<2?.5:1),px=(x+.5+(rnd(y,x,L)-.5)*.8*E)*R,py=(y+.5+(z-.5)*.8*E)*R,dx=Math.cos(ang)*len/2,dy=Math.sin(ang)*len/2;
   g.globalAlpha=al;g.lineWidth=R*1.35;g.strokeStyle=`rgb(${d[i]+u|0},${d[i+1]+u|0},${d[i+2]+u*.7|0})`;g.beginPath();g.moveTo(px-dx,py-dy);g.quadraticCurveTo(px-dy*.18,py+dx*.18,px+dx,py+dy);g.stroke();
   if(R>2.6){g.globalAlpha=.34;g.lineWidth=R*.22;for(const o of [-.42,.05,.45]){const v=o>0?26:-24;g.strokeStyle=`rgb(${d[i]+v|0},${d[i+1]+v|0},${d[i+2]+v|0})`;const ox=-Math.sin(ang)*R*o,oy=Math.cos(ang)*R*o;g.beginPath();g.moveTo(px-dx+ox,py-dy+oy);g.lineTo(px+dx+ox,py+dy+oy);g.stroke()}}}}
 g.globalAlpha=w<480?.45:.2;g.drawImage(r,0,0);g.globalAlpha=1;yield;
 const I=g.getImageData(0,0,w,h),d=I.data,S=new Float32Array(w*h);for(let i=0,j=0;j<S.length;i+=4,j++)S[j]=d[i]*.3+d[i+1]*.59+d[i+2]*.11;
 for(let y=1;y<h-1;y++){if(!(y&7)&&performance.now()>T.until)yield;for(let x=1;x<w-1;x++){const j=y*w+x;let e=(S[j+w+1]-S[j-w-1])*.42;e=e>26?26:e<-26?-26:e;e+=((x+(y>>1))%3==0?-3:1)+((y%3)==0?-3:1);const i=j*4;d[i]+=e;d[i+1]+=e;d[i+2]+=e}}yield;g.putImageData(I,0,0);return c}
/* light through the window: its centre falls on the thing at cx. Morning on the right, evening on the left */
function sun(W,H,ty,cx,y,pw){const c=mk(Math.round(W/9),Math.round(H/9)),g=c.getContext('2d');g.scale(1/9,1/9);const s=mix(.62,-.62,cx/W),gap=pw*.09,k=s*1.1,x=cx-pw-gap/2-(y-ty)*k;
 for(let i=0;i<2;i++){for(let j=0;j<2;j++){const y0=-H*.1+j*(ty*.56),y1=y0+ty*.5,X=v=>x+i*(pw+gap)+(v-ty)*s*.55;P(g,`M${X(y0)} ${y0}L${X(y0)+pw} ${y0} ${X(y1)+pw} ${y1} ${X(y1)} ${y1}Z`,'#fff')}
  const X=x+i*(pw+gap),d=(H-ty)*k;P(g,`M${X} ${ty}L${X+pw} ${ty} ${X+pw*1.12+d} ${H} ${X-pw*.04+d} ${H}Z`,'#fff')}return c}
let L=null;
function lightUp(out,pic,sn,late){const g=out.getContext('2d'),w=out.width,h=out.height;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.drawImage(pic,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle='#A9B5AC';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
 L=L||mk(1,1);L.width=w;L.height=h;const q=L.getContext('2d');q.imageSmoothingQuality='high';if(sn)q.drawImage(sn,0,0,w,h);q.globalCompositeOperation='source-in';q.drawImage(pic,0,0,w,h);q.globalCompositeOperation='source-atop';q.globalAlpha=.24;q.fillStyle=late<.6?'#FFE7A0':'#FFC879';q.fillRect(0,0,w,h);g.drawImage(L,0,0);g.globalCompositeOperation='screen';g.globalAlpha=.1;g.drawImage(L,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over'}

/* one thing for each lesson: name, y, size, then where its note lies */
const THINGS=[['hat',.76,.66,48,44],['candle',.8,.68,112,0],['glass',.82,.9,112,0],['bowl',.8,.62,104,30],['clock',.8,.98,100,18],['slip',.82,.86,74,14]];
const H=470,TY=.5;
let was=null,raf=0,job=null,ask=null,live=null;
function art(host,s){
 cancelAnimationFrame(raf);raf=0;live=null;ask=[host,s];
 const cs=getComputedStyle(host),cw=host.clientWidth-parseFloat(cs.paddingLeft)*2,ch=host.clientHeight-parseFloat(cs.paddingTop)*2;if(cw<40||ch<40)return;
 const few=cw<620,n=few?Math.min(3,s.total):s.total,go=s.moved>=0&&s.done[s.moved]&&!calm.matches;
 const eye=s.moved>=0?s.moved:s.now<0?s.total-1:s.now,first=few?Math.max(0,Math.min(s.total-n,eye-1)):0;
 const w=Math.round(Math.min(1080,cw*Math.min(devicePixelRatio||1,1.5))),h=Math.round(w*ch/cw),W=H*w/h,slot=W/n,f=Math.min(1,slot/300);
 const X=i=>W-(i-first+.5)*slot-(few?30:26)*f,state=i=>s.done[i]?2:i===s.now?1:0,key=[w,h,first,s.done.map((d,i)=>state(i))].join();
 const thing=(g,i,st)=>{const T=THINGS[i%THINGS.length],x=X(i);if(!st){at(g,x,H*.78,1.05*f,O.ring);return}at(g,x,T[1]*H,T[2]*f,O[T[0]]);if(st===2)note(g,i,0,1)};
 const note=(g,i,up,a)=>{const T=THINGS[i%THINGS.length];g.save();g.globalAlpha=a;at(g,X(i)+T[3]*f,T[1]*H+T[4]*f-up,.74*f,O.tag);g.restore()};
 const paint=()=>oil(w,h,W,H,g=>{room(g,W,H,TY*H);for(let i=first;i<first+n;i++)thing(g,i,state(i))});
 const before=go&&was&&was.w===w&&was.h===h&&was.first===first?was.pic:null;
 let pic=was&&was.key===key?was.pic:null,cv=host.querySelector('canvas');
 /* a new painting is made in the background. Until it is there the last one stays; the motion starts at once on the last one */
 if(pic){if(job){job.run.off=true;job=null}}
 else if(!job||job.key!==key){if(job)job.run.off=true;const me=job={key,run:turns(paint(),p=>{job=null;const fresh=!was;was={key,pic:p,w,h,first};if(live===me)live.got(p);else{art(ask[0],Object.assign({},ask[1],{moved:-1}));const v=fresh&&!calm.matches&&host.querySelector('canvas');if(v&&v.animate)v.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'})}})}}
 if(!cv){host.appendChild(cv=mk(w,h))}
 if(!pic&&!before)return;
 cv.width=w;cv.height=h;
 const lamp=(cx)=>sun(W,H,TY*H,cx,H*.8,slot*.5),to=s.now<0?null:X(s.now);
 const rest=()=>lightUp(cv,pic,to===null?null:lamp(to),to===null?1:1-to/W);
 if(!before){rest();return}
 if(!pic){live=job;live.got=p=>{pic=p}}
 /* the note comes down, then the light crosses to the next place */
 const m=mk(w,h),q=m.getContext('2d'),from=X(s.moved),end=to===null?-slot:to,ez=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};let t0=performance.now();
 const step=now=>{let t=Math.max(0,(now-t0)/1450);if(!pic&&t>.4){t=.4;t0=now-580}if(t>=1){raf=0;live=null;rest();return}
  const fade=pic?ez((t-.42)/.5):0,cx=mix(from,end,ez((t-.4)/.6));q.globalAlpha=1;q.drawImage(before,0,0);if(t>.05&&fade<1){q.save();q.scale(w/W,w/W);note(q,s.moved,60*(1-ez(t/.36)),Math.min(1,t*5));q.restore()}if(fade>0){q.globalAlpha=fade;q.drawImage(pic,0,0)}
  lightUp(cv,m,lamp(cx),1-cx/W);raf=requestAnimationFrame(step)};
 raf=requestAnimationFrame(step);
}

/* small signs beside a name: a ring on the wood, the thing in the light, the thing with its note */
const WOOD='<path d="M2 20 50 18 51 37 1 38Z" fill="#8a6040"/>',RING='<ellipse cx="26" cy="28" rx="13" ry="4.5" fill="none" stroke="#EBD3A6" stroke-width="2.6"/>',
 NOTE='<path d="M22 14 31 17" stroke="#33231a" stroke-width="1.5"/><path d="M31 12 49 15 46 32 28 28Z" fill="#FFFDF6"/><path d="M33 18 45 20M32 23 42 25" stroke="#1E3B33" stroke-width="1.8"/>',
 SIGN=['<ellipse cx="16" cy="28" rx="15" ry="5" fill="#E0B45C"/><path d="M7 27C7 13 25 13 25 27Z" fill="#F2D48A"/><path d="M7 23h18v4H7Z" fill="#A8472B"/>',
 '<ellipse cx="16" cy="32" rx="11" ry="3" fill="#C99A45"/><path d="M12 13h8v19h-8Z" fill="#FFF9E4"/><path d="M16 12C12 8 16 5 16 1 20 5 20 8 16 12Z" fill="#FFB03B"/>',
 '<path d="M8 7 24 7 21 30C19 32 13 32 11 30Z" fill="#7FA39A"/><path d="M9 14h14" stroke="#A8472B" stroke-width="2"/>',
 '<path d="M4 18C6 6 26 6 28 18Z" fill="#FBF6EA"/><path d="M3 18h26C28 28 22 32 16 32S4 28 3 18Z" fill="#4E7A6C"/><path d="M4 19h24" stroke="#A8472B" stroke-width="2.4"/>',
 '<circle cx="16" cy="20" r="11.5" fill="#A8472B"/><circle cx="16" cy="20" r="8.4" fill="#FFFDF0"/><path d="M16 20V14M16 20 12.500 17" stroke="#1E3B33" stroke-width="1.8" fill="none"/><path d="M9 7l4 3M23 7l-4 3" stroke="#C99A45" stroke-width="4"/>',
 '<path d="M10 4 25 6 22 34 18 32 14 34 8 32Z" fill="#FFFDF6" stroke="#8d8468" stroke-width=".8"/><path d="M13 11l8 1M12 17l8 1M12 23l7 1" stroke="#4a514c" stroke-width="1.6"/>'];
const svg=b=>'<svg viewBox="0 0 52 40" fill="none">'+WOOD+b+'</svg>';
window.bwcBook={art,
 mark(host,st,i){const g=SIGN[i%SIGN.length],box=host.closest('.pc-stage');if(box)box.style.flexGrow=box.querySelectorAll('.pc-les').length;
  host.innerHTML=svg(st==='done'?g+NOTE:st==='now'?'<path d="M10 1 40 1 48 38 16 38Z" fill="#F3D98C"/><g transform="translate(12 0)">'+g+'</g>':RING)},
 write(host,on){host.innerHTML=svg(on?'<g transform="translate(-12 1)">'+NOTE+'</g>':RING)}};
})();
