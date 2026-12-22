/* millionaire-next-door: the page drawings, ported from its brand book.
   One house that never changes. Under it one room per lesson: closed earth = not yet, lit empty room = you are here, a jar on the shelf = done. */
(function () {
'use strict';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const INK='#1D2F3D';
let Q=1;const h=(a,b=1)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const sheet=(w,H)=>{const c=document.createElement('canvas');c.width=w;c.height=H;return c};
function gou(g,d,c,o={}){const p=new Path2D(d),n=d.match(/-?\d+(\.\d+)?/g).map(Number);let a=1e9,b=1e9,e=-1e9,f=-1e9;for(let i=0;i<n.length-1;i+=2){a=Math.min(a,n[i]);e=Math.max(e,n[i]);b=Math.min(b,n[i+1]);f=Math.max(f,n[i+1])}const w=e-a,H=f-b;
 g.save();g.fillStyle=c;g.fill(p);g.clip(p);g.lineCap='butt';const m=innerWidth<700?Math.min(9,w*H/1200+1|0):Math.min(90,w*H/420+5|0);
 for(let i=0;i<m;i++){const x=a+h(i,w)*w,y=b+h(i,H+3)*H,l=14+h(i,7)*Math.min(90,w*.5+20);g.strokeStyle=i%3?'rgba(255,248,224,.2)':'rgba(29,30,44,.13)';g.lineWidth=1.5+h(i,9)*4;g.beginPath();if(o.v){g.moveTo(x,y);g.lineTo(x+h(i,2)*4-2,y+l)}else{g.moveTo(x,y);g.lineTo(x+l,y+h(i,2)*4-2)}g.stroke()}
 if(o.s!==0){g.strokeStyle=`rgba(29,30,52,${o.s||.2})`;g.lineWidth=2.2;const x0=a+w*.68;for(let x=x0;x<e+H*.55;x+=innerWidth<700?15:6.5){g.beginPath();g.moveTo(x+h(x,1)*3,b);g.lineTo(x-H*.55,f);g.stroke()}}
 g.restore();if(o.k!==0){g.save();g.strokeStyle=o.kc||INK;g.lineWidth=(o.k||3)*Q;g.lineJoin=g.lineCap='round';if(innerWidth>700)g.setLineDash([70+h(w)*60,5,33,3]);g.stroke(p);g.restore()}}
const ink=(g,d,w=3,c=INK)=>{g.strokeStyle=c;g.lineWidth=w*Q;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d))};
const box=(x,y,w,H)=>`M${x} ${y}L${x+w} ${y+1} ${x+w-1} ${y+H} ${x+1} ${y+H}Z`;
const put=(g,x,y,s,f)=>{g.save();g.translate(x,y);g.scale(s,s);f(g);g.restore()};
const oval=(x,y,a,b=a)=>`M${x-a} ${y}C${x-a} ${y-b*1.33} ${x+a} ${y-b*1.33} ${x+a} ${y} ${x+a} ${y+b*1.33} ${x-a} ${y+b*1.33} ${x-a} ${y}Z`;
const RN=new Uint8Array(65536);{let z=7;for(let i=0;i<65536;i++){z=Math.imul(z,1103515245)+12345|0;RN[i]=z>>>17&255}}
const SM=innerWidth<700;
function press(c,k=1){k=Math.min(1,Math.max(.5,k));const g=c.getContext('2d'),w=c.width,H=c.height,s=g.getImageData(0,0,w,H),o=g.createImageData(w,H),a=new Uint32Array(s.data.buffer),b=new Uint32Array(o.data.buffer),d=o.data;
 for(let y=0;y<H;y++){const wy=(Math.sin(y*.05)*1+Math.sin(y*.021+2)*1.1)*k,row=y*4099+(y*y*31);for(let x=0;x<w;x++){const r=RN[x+row&65535]/255,sx=x+wy+(r-.5)*1.7*k+.5|0,sy=y+Math.sin(x*.045)*1.1*k+(r-.5)*1.7*k+.5|0,i=y*w+x;b[i]=a[(sy<0?0:sy>=H?H-1:sy)*w+(sx<0?0:sx>=w?w-1:sx)];const e=i*4;if(d[e+3]>200){const n=(r-.5)*17+(r>.985?34:0)-(r<.012?30:0);d[e]+=n;d[e+1]+=n;d[e+2]+=n*.9}}}g.putImageData(o,0,0);return c}

const D={
house(g){gou(g,box(64,-262,36,76),'#B9442F');for(let i=0;i<4;i++)ink(g,`M66 ${-248+i*15}L98 ${-248+i*15}`,1.5,'#7d2b1d');gou(g,'M-204 -122L-138 -214 150 -216 206 -122Z','#51626E');for(let j=0;j<4;j++)for(let x=-172+j*14+(j%2)*9;x<168-j*13;x+=27)ink(g,`M${x} ${-143-j*19}l0 13M${x-4} ${-130-j*19}l19 0`,1.6,'rgba(29,47,61,.5)');
 gou(g,box(-184,-124,368,124),'#FBF3DF');for(let i=1;i<8;i++)ink(g,`M-182 ${-124+i*15.5}L182 ${-124+i*15.5}`,1.3,'rgba(120,96,60,.45)');gou(g,'M-158 -122L-72 -226 16 -122Z','#FBF3DF');ink(g,'M-164 -118L-72 -232 22 -118',7,'#fffdf4');ink(g,'M-168 -119L-72 -238 26 -119',3);gou(g,oval(-72,-164,13),'#4E8C8A',{s:0});
 gou(g,box(-114,-98,84,56),'#FFE3A0');gou(g,'M-114 -98L-92 -98 -104 -42 -114 -42Z','#E7A33B',{k:0});gou(g,'M-30 -98L-52 -98 -40 -42 -30 -42Z','#E7A33B',{k:0});ink(g,'M-72 -98L-72 -42M-114 -70L-30 -70',3);gou(g,box(-134,-100,18,60),'#4E8C8A',{v:1});gou(g,box(-28,-100,18,60),'#4E8C8A',{v:1});
 gou(g,box(20,-94,46,94),'#B9442F',{v:1});gou(g,box(27,-86,32,26),'#D8E8E4',{s:0,k:2});gou(g,oval(58,-40,3),'#E9B95A',{s:0,k:1});gou(g,box(8,-8,70,12),'#C9BEA6');gou(g,'M6 -98L43 -124 82 -98Z','#FFFDF4');
 gou(g,box(108,-98,50,50),'#FFE3A0');ink(g,'M133 -98L133 -48M108 -73L158 -73',3);gou(g,box(92,-100,14,54),'#4E8C8A',{v:1});gou(g,box(160,-100,14,54),'#4E8C8A',{v:1});
 for(const x of [-150,-112,-64,110,150])gou(g,`M${x-26} 2C${x-32} -26 ${x-14} -34 ${x-4} -26C${x+8} -40 ${x+30} -26 ${x+24} 2Z`,x%4?'#5F7F3A':'#7A9A4A',{k:2})},
posh(g,st=2){const y=st>0?0:92;put(g,0,0,1,g=>{gou(g,`M-196 ${-276+y}L0 ${-338+y} 196 ${-276+y}Z`,'#C98C7E');gou(g,box(-182,-276+y,364,276-y),'#E9B7A0',{v:1});if(st>0){for(const x of [-138,-44,50])gou(g,box(x,-256,84,66),'#D8E8E4',{k:3});ink(g,'M-96 -256L-96 -190M-2 -256L-2 -190M92 -256L92 -190',3);gou(g,box(-190,-176,380,14),'#FFF9EA')}
 for(const x of [-168,-92,68,144]){gou(g,box(x,-162,24,162),'#FFFDF4',{v:1});gou(g,box(x-6,-168,36,10),'#FFF3D6',{k:2})}gou(g,box(-34,-112,68,112),'#E7A33B',{v:1});ink(g,'M0 -112L0 0',3);gou(g,'M-46 -112C-40 -160 40 -160 46 -112Z','#D8E8E4');gou(g,box(-142,-128,46,78),'#D8E8E4');gou(g,box(98,-128,40,78),'#D8E8E4');
 if(st>1){ink(g,'M124 -298L124 -348M102 -344L148 -344M107 -331L143 -331M111 -319L139 -319',4);gou(g,'M-150 -296C-160 -330 -130 -340 -120 -320C-100 -340 -84 -316 -96 -294Z','#7A9A4A',{k:2})}gou(g,box(-60,-9,120,14),'#FFF3D6')})},
tree(g){gou(g,'M-16 4C-6 -60 -10 -100 -22 -150L18 -150C10 -100 10 -50 26 4Z','#7A5138',{v:1});for(const [x,y,r,c] of [[-58,-176,52,'#5F7F3A'],[54,-184,54,'#5F7F3A'],[0,-228,66,'#7A9A4A'],[-24,-168,44,'#7A9A4A'],[36,-150,34,'#94AE55']]){gou(g,oval(x,y,r,r*.8),c,{k:0,s:.16});for(let i=0;i<9;i++){const a=h(i,r)*6.28,l=h(i,x+99)*r*.8;ink(g,`M${x+Math.cos(a)*l-7} ${y+Math.sin(a)*l*.7}q7 -9 14 0`,2.4,'rgba(29,47,40,.55)')}}},
old(g){gou(g,'M-104 -18C-106 -46 -84 -52 -62 -54C-46 -84 -30 -88 4 -88C36 -88 46 -74 58 -54C88 -52 106 -44 104 -18Z','#4E8C8A');gou(g,'M-50 -54C-38 -76 -28 -78 -6 -78L-6 -54ZM2 -54L2 -78C28 -78 36 -70 46 -54Z','#E4EFEA',{s:0,k:2.4});ink(g,'M-100 -30L102 -30',3,'#CFE0D2');for(const x of [-60,62]){gou(g,oval(x,-14,19),'#2a2422');gou(g,oval(x,-14,8),'#E3D3B0',{s:0,k:2})}gou(g,oval(100,-38,6,8),'#FFE3A0',{s:0,k:2})},
fins(g){gou(g,'M-176 -20C-180 -44 -178 -58 -190 -82L-112 -56C-96 -90 -70 -92 -30 -92C6 -92 20 -78 38 -56C100 -56 164 -50 168 -20Z','#B9442F');gou(g,'M-92 -56C-80 -80 -66 -82 -40 -82L-36 -56ZM-28 -56L-28 -82C0 -82 10 -72 24 -56Z','#E4EFEA',{s:0,k:2.4});gou(g,'M-178 -40L166 -38 168 -28 -176 -28Z','#FFF9EA',{s:0,k:2});gou(g,'M-190 -82L-150 -68 -176 -52Z','#FFF9EA',{s:0});for(const x of [-108,98]){gou(g,oval(x,-14,21),'#2a2422');gou(g,oval(x,-14,11),'#FFFDF4',{s:0,k:2})}gou(g,oval(160,-42,7,9),'#FFE3A0',{s:0,k:2});ink(g,'M120 -20L176 -20',6,'#D7D7CC')},
dog(g){gou(g,'M-34 0L-34 -28C-34 -44 -10 -44 16 -42L18 0 8 0 6 -20 -20 -20 -24 0Z','#C98742');gou(g,'M10 -40C6 -64 26 -70 38 -58L56 -50C56 -40 44 -38 34 -38Z','#C98742');gou(g,'M14 -60C2 -58 2 -40 10 -36C18 -40 20 -52 20 -60Z','#7A5138',{k:2});ink(g,'M-34 -34C-50 -40 -52 -54 -46 -60',6,'#C98742');gou(g,oval(55,-50,4),INK,{s:0,k:1});gou(g,oval(34,-54,2.4),INK,{s:0,k:1})},
mail(g){gou(g,box(-6,-76,12,78),'#FFF9EA',{v:1});gou(g,'M-30 -74L-30 -96C-30 -116 8 -116 8 -96L34 -96 34 -74Z','#51626E');gou(g,'M-30 -74L-30 -96C-30 -116 8 -116 8 -96L8 -74Z','#7d92a0',{k:2});gou(g,'M22 -96L22 -124 42 -118 28 -110 28 -96Z','#B9442F',{s:0,k:2})},
fence(g,n=6){for(let i=0;i<n;i++){const x=i*30;gou(g,`M${x} 4L${x} -58 ${x+10} -72 ${x+20} -58 ${x+20} 4Z`,'#FFF9EA',{v:1,k:2.4})}gou(g,box(-6,-48,n*30+2,9),'#FFF9EA',{k:2,s:0});gou(g,box(-6,-22,n*30+2,9),'#FFF9EA',{k:2,s:0})},
jar(g,c='#E7A33B',lb){gou(g,'M-20 0C-24 -2 -24 -40 -18 -48L18 -48C24 -40 24 -2 20 0Z',c,{v:1,s:.16});g.fillStyle='rgba(255,253,240,.65)';g.fillRect(-15,-42,5,32);gou(g,box(-20,-60,40,13),'#FFF3D6',{k:2.4,s:.1});ink(g,'M-20 -52L20 -52',2,'#B9442F');if(lb!==0)gou(g,box(-9,-34,22,17),'#FFFDF4',{s:0,k:1.6})},
lamp(g){ink(g,'M0 -60L0 -34',3);g.fillStyle='rgba(255,236,160,.42)';g.fill(new Path2D(oval(0,-16,66,56)));g.fillStyle='rgba(255,244,196,.55)';g.fill(new Path2D(oval(0,-16,36,32)));gou(g,'M-12 -32L12 -32 16 0 -16 0Z','#FFD76A',{s:0});ink(g,'M-12 -32C-10 -46 10 -46 12 -32',4)},
spade(g){ink(g,'M0 -14L0 -92',9);ink(g,'M0 -14L0 -92',5,'#C98742');ink(g,'M-11 -94L11 -94',7);gou(g,'M-15 -26L15 -26C16 2 6 14 0 18C-6 14 -16 2 -15 -26Z','#9FB0B8')}};
function ground(g,W,H,y,n=1){const wv=(b,a,k)=>{let d=`M0 ${b}`;for(let x=0;x<=W;x+=20)d+=`L${x} ${(b+Math.sin(x/W*6.2832*k)*a).toFixed(1)}`;return d+`L${W+4} ${b} ${W+4} ${H+4} 0 ${H+4}Z`};
 g.fillStyle='#6B4630';g.fill(new Path2D(wv(y,3,2)));g.fillStyle='#5A3B2A';g.fill(new Path2D(wv(y+(H-y)*.3,9,2)));g.fillStyle='#4A3024';g.fill(new Path2D(wv(y+(H-y)*.72,8,1)));
 for(let i=0;i<W*(H-y)/(innerWidth<700?4000:1500);i++){const x=h(i,3)*W,t=y+16+h(i,4)*(H-y-34),l=8+h(i,5)*26;ink(g,`M${x} ${t}l${l} ${h(i,6)*4-2}`,2+h(i,8)*2,i%4?'rgba(36,20,12,.42)':'rgba(226,178,126,.3)')}
 for(let i=0;i<W/80;i++){const x=20+h(i,11)*(W-40),t=y+40+h(i,12)*(H-y-70),r=6+h(i,13)*10;gou(g,oval(x,t,r,r*.65),['#A28B72','#8A7260','#C2AA8A'][i%3],{k:2})}
 for(let i=0;i<W/130;i++){const x=30+h(i,21)*(W-60);ink(g,`M${x} ${y+6}q${h(i,22)*20-10} 24 ${h(i,23)*30-15} 52q${h(i,24)*20-10} 14 -6 30`,3,'#A9805a')}
 g.fillStyle='#5F7F3A';g.fill(new Path2D(`M0 ${y-3}L${W} ${y-3} ${W} ${y+9} 0 ${y+9}Z`));for(let x=0;x<W;x+=innerWidth<700?9:5)ink(g,`M${x} ${y+10}q${h(x,1)*6-3} -9 ${h(x,2)*9-4} ${-13-h(x,3)*9}`,2.6,['#5F7F3A','#7A9A4A','#48662c'][x%3|0])}
function room(g,x,y,w,H,c='#FBEFD5'){gou(g,`M${x} ${y+6}L${x+w*.3} ${y-2} ${x+w*.7} ${y+4} ${x+w} ${y} ${x+w+4} ${y+H*.5} ${x+w-2} ${y+H} ${x+w*.5} ${y+H+3} ${x+2} ${y+H} ${x-4} ${y+H*.4}Z`,c,{s:.07,k:4});for(const a of [x+4,x+w-14])gou(g,box(a,y+8,11,H-8),'#8A5E3E',{v:1,k:2});gou(g,box(x-2,y+2,w+4,12),'#8A5E3E',{k:2.4})}
const COL=['#E7A33B','#B9442F','#8FA04A','#C77A7A','#E7A33B','#D9662F'];
{const c=sheet(640,520),g=c.getContext('2d');g.fillStyle='#4A3024';g.fillRect(0,0,640,520);for(let i=0;i<120;i++)ink(g,`M${20+h(i,1)*570} ${10+h(i,2)*500}l${8+h(i,3)*24} ${h(i,4)*4-2}`,2,i%4?'rgba(30,16,10,.4)':'rgba(214,164,116,.13)');document.documentElement.style.setProperty('--earthtile',`url(${c.toDataURL()})`)}

const cl=v=>v<0?0:v>1?1:v,soft=t=>{t=cl(t);return t*t*(3-2*t)};
function fit(host,w,H){let cv=host.querySelector('canvas');if(!cv){cv=document.createElement('canvas');host.appendChild(cv)}const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(H*d);cv.style.width=w+'px';cv.style.height=H+'px';const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return c}
/* a printed layer in the units of the drawing */
const layer=(w,H,k,f)=>{const c=sheet(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(H*k))),g=c.getContext('2d');g.scale(k,k);f(g);return press(c,k)};
const jarCache={},jarOf=(i,k)=>{const n=i%6,q=n+'/'+k.toFixed(2);return jarCache[q]||(jarCache[q]=layer(76,86,k,g=>put(g,38,78,1.2,g=>D.jar(g,COL[n]))))};

let P=null,raf=0;
const GY=236;
function plot(W,H,n){
  const ph=W<700,LH=ph?452:470,s=H/LH,LW=W/s,rows=(LW-40)/n<62?2:1,per=Math.ceil(n/rows),pitch=Math.min(212,(LW-(ph?18:90))/per),w=pitch-(pitch<110?11:24),top=GY+(rows>1?26:44),hh=rows>1?(LH-top-20)/2-8:Math.min(172,LH-top-14),k=s*Math.min(1.5,devicePixelRatio||1);
  const bays=Array.from({length:n},(_,i)=>{const r=Math.floor(i/per),q=i%per,c=Math.min(per,n-r*per);return{x:LW/2+(per-1)*pitch/2-q*pitch-w/2,y:top+r*(hh+14)}});
  const js=Math.min(rows>1?.95:1.32,(w-26)/50),shelf=hh-Math.min(30,hh*.2);
  const base=layer(LW,LH,k,g=>{ground(g,LW,LH,GY);
    if(ph){put(g,LW*.5,GY,.84,D.house);put(g,LW*.5+206,GY+1,.56,D.old);put(g,LW*.5-232,GY,.66,D.tree)}
    else{const c=LW/2;if(LW>1180){put(g,c-LW*.355,GY,.62,g=>D.posh(g,2));put(g,c-LW*.355+168,GY+2,.6,D.fins)}
      put(g,c+20,GY,.88,D.house);put(g,c-222,GY,.8,D.tree);put(g,c+262,GY,.8,D.dog);put(g,c+LW*.29,GY+1,.8,D.old);put(g,c+LW*.29+124,GY,.8,D.mail);if(LW>1180)put(g,c+LW*.43,GY+1,.62,D.tree)}});
  const pit=(lit)=>layer(w+16,hh+16,k,g=>{g.translate(8,6);room(g,0,0,w,hh,lit?undefined:'#E8D2A4');gou(g,box(18,shelf,w-36,9),'#8A5E3E',{k:2.4});if(lit){g.save();g.beginPath();g.rect(14,13,w-28,hh-16);g.clip();const z=Math.min(.8,(w-30)/92);put(g,w*(w>120?.38:.5),20+60*z,z,D.lamp);g.restore();if(w>120)put(g,w-31,shelf+6,Math.min(.72,hh/200),D.spade)}});
  return{W,H,n,s,LW,LH,w,hh,k,js,shelf,bays,base,lit:pit(1),dry:pit(0),was:null}
}
const kind=(s,i)=>s.done[i]?2:i===s.now?1:0;
function art(host,s){
  cancelAnimationFrame(raf);
  const W=host.clientWidth,H=host.clientHeight;if(!W||!H)return;
  if(!P||P.W!==W||P.H!==H||P.n!==s.total)P=plot(W,H,s.total);
  const p=P,c=fit(host,W,H),to=p.bays.map((_,i)=>kind(s,i)),m=s.moved;
  let from=p.was;
  if(!from||m>=0&&from.every((v,i)=>v===to[i]))from=to.map((v,i)=>i===m?(v===2?1:2):i===s.now&&m>=0&&s.done[m]?0:v);
  p.was=to;
  const jar=(i,dy,a)=>{const b=p.bays[i],z=p.js/1.2;c.globalAlpha=a;c.drawImage(jarOf(i,p.k*z),b.x+p.w/2-38*z,b.y+p.shelf-78*z+dy,76*z,86*z);c.globalAlpha=1};
  const pit=(im,b,a)=>{c.globalAlpha=a;c.drawImage(im,b.x-8,b.y-6,p.w+16,p.hh+16);c.globalAlpha=1};
  const full=(i,v)=>{if(!v)return;const b=p.bays[i];pit(v===1?p.lit:p.dry,b,1);if(v===2)jar(i,0,1)};
  /* the drawer: the earth in front goes down and the room behind it is seen from the top on */
  const drawer=(i,v,o)=>{const b=p.bays[i],H2=p.hh+12,q=H2*o;if(o<=0)return;c.save();c.beginPath();c.rect(b.x-9,b.y-7,p.w+18,q);c.clip();full(i,v);c.restore();if(o<1){c.fillStyle='#2f1d13';c.fillRect(b.x-6,b.y-6+q-4,p.w+12,4);c.fillStyle='#A9764a';c.fillRect(b.x-6,b.y-6+q,p.w+12,8)}};
  const paint=t=>{c.save();c.scale(p.s,p.s);c.drawImage(p.base,0,0,p.LW,p.LH);
    p.bays.forEach((b,i)=>{const a=from[i],z=to[i];if(a===z||t>=1)return full(i,z);
      if(!a)return drawer(i,z,soft((t-(i===m?0:.5))/(i===m?.9:.5)));
      if(!z)return drawer(i,a,1-soft(t/.5));
      if(z===2){pit(p.lit,b,1);pit(p.dry,b,soft((t-.28)/.26));const u=cl(t/.4),y=u<1?-(p.hh*.62)*(1-u*u):-Math.sin(cl((t-.4)/.12)*Math.PI)*5;c.save();c.beginPath();c.rect(b.x+4,b.y+12,p.w-8,p.hh-10);c.clip();jar(i,y,1);c.restore()}
      else{pit(p.dry,b,1);pit(p.lit,b,soft(t/.5));jar(i,0,1-soft(t/.4))}});
    c.restore()};
  if(m<0||calm.matches)return paint(1);
  const t0=performance.now();(function go(n){const t=cl((n-t0)/1450);paint(t);if(t<1)raf=requestAnimationFrame(go)})(t0);
}
/* the list: a slice of the plot, grass on top */
const cuts={};
function mark(host,st,i){
  const w=104,H=76,k=2,q=st+(st==='done'?i%6:st==='no'?'-'+i%3:''),c=fit(host,w,H);
  const im=cuts[q]||(cuts[q]=layer(w,H,k,g=>{Q=.62;g.fillStyle='#6B4630';g.fillRect(3,12,98,62);
    for(let j=0;j<9;j++)ink(g,`M${8+h(j,i%3+31)*70} ${24+h(j,i%3+5)*44}l${7+h(j,2)*13} 1`,3,j%3?'rgba(36,20,12,.5)':'rgba(226,178,126,.42)');
    if(st==='no')gou(g,oval(30+i%3*20,50,7,5),'#A28B72',{k:2});
    else{gou(g,'M14 23L90 21 92 72 12 73Z',st==='now'?'#FFF3D0':'#E8D2A4',{s:.05,k:4});gou(g,box(20,62,64,6),'#8A5E3E',{k:2.4,s:0});
      if(st==='now'){g.save();g.beginPath();g.rect(16,25,72,46);g.clip();put(g,46,56,.52,D.lamp);g.restore();put(g,78,61,.33,D.spade)}else put(g,52,62,.66,g=>D.jar(g,COL[i%6]))}
    g.fillStyle='#5F7F3A';g.fillRect(3,10,98,7);for(let x=4;x<101;x+=4)ink(g,`M${x} 15q${h(x,1)*4-2} -6 ${h(x,2)*6-3} ${-7-h(x,3)*5}`,2.6,['#5F7F3A','#7A9A4A','#48662c'][x/4%3|0]);Q=1}));
  c.clearRect(0,0,w,H);c.drawImage(im,0,0,w,H);
}
/* workbook: a shelf under the question; a jar is put on it once something was written */
const SH={};
function write(host,on){
  if(host._on===on)return;const first=host._on===undefined;host._on=on;cancelAnimationFrame(host._r);
  const li=host.parentNode,i=[].indexOf.call(li.parentNode.children,li),c=fit(host,72,74),sh=SH.b||(SH.b=layer(72,74,2,g=>gou(g,box(3,63,66,8),'#8A5E3E',{k:2})));
  const d=t=>{c.clearRect(0,0,72,74);c.drawImage(sh,0,0,72,74);if(on){const u=cl(t/.62),y=u<1?-60*(1-u*u):-Math.sin(cl((t-.62)/.38)*Math.PI)*4;c.drawImage(jarOf(i,2),36-29,63-60+y,58,65.6)}};
  if(!on||first||calm.matches)return d(1);
  const t0=performance.now();(function go(n){const t=cl((n-t0)/600);d(t);if(t<1)host._r=requestAnimationFrame(go)})(t0)
}
window.bwcBook={art,mark,write};
})();
