/* blue-ocean-strategy: the page drawings, ported from the brand book. The printed corner of the chart is crowded and red.
   Past its border every lesson has a place on blank paper: a pencil cross, or three bearings once it was done.
   The boat stands on the open lesson and never moves on the screen. The chart moves under it. */
(function () {
'use strict';
const INK='#0B3C5D',RED='#C8322B',PEN='#5B7383',BLANK='#F8FBF8';
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const RT=new Float32Array(65536);for(let i=0;i<65536;i++)RT[i]=hash(i&255,i>>8,1);
const vn=(x,y,s)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const A=(a+s*37)&255,B=(b+s*91)&255,A1=(A+1)&255,B1=((B+1)&255)<<8,p=RT[B<<8|A],q=RT[B<<8|A1],r=RT[B1|A],t=RT[B1|A1];return p+(q-p)*u+(r-p+(p-q-r+t)*u)*v};
const fbm=(x,y,s)=>vn(x,y,s)*.6+vn(x*2.1,y*2.1,s+7)*.28+vn(x*4.3,y*4.3,s+13)*.12;
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const C={land:rgb('#EFE6C6'),s0:rgb('#9FD0E3'),s1:rgb('#B8DEEC'),sea:rgb('#CFEAF3'),deep:rgb('#DFF2F7'),blank:rgb(BLANK),ink:rgb(INK),pen:rgb('#8FA5B0')};
let GT;const grain=()=>{if(GT)return GT;GT=document.createElement('canvas');GT.width=GT.height=256;const g=GT.getContext('2d'),m=g.createImageData(256,256);for(let i=0;i<65536;i++){const x=i&255,y=i>>8,n=Math.round((hash(x>>1,y>>1,3)-.5)*2.4)/1.6+0,q=n>0?255:11,o=i*4;m.data[o]=q;m.data[o+1]=n>0?255:60;m.data[o+2]=n>0?255:93;m.data[o+3]=Math.abs(n)*(n>0?34:15)}g.putImageData(m,0,0);return GT};
/* f(x,y): under 0 is land, 0..1 is depth. printed(x,y): inside the old border. holes: boxes where lines stop */
function chart(g,f,{printed=()=>1,levels=[.12,.24,.36,.48,.6,.72,.84],holes=[],line=1,st=7}={}){
  const {w,h,d}=g,W=g.canvas.width,H=g.canvas.height,nx=Math.ceil(w/st)+2,ny=Math.ceil(h/st)+2,G=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)G[j*nx+i]=f(i*st,j*st);
  /* a cell with no line near it is one flat tint, so most of the sheet is cheap; grain goes over it as one tile */
  const all=[0,...levels],pk=(c,A=0)=>(255<<24|(c[2]+(C.ink[2]-c[2])*A)<<16|(c[1]+(C.ink[1]-c[1])*A)<<8|(c[0]+(C.ink[0]-c[0])*A))>>>0;
  const TI=[C.land,C.s0,C.s1,C.sea,C.deep],P=TI.map(c=>pk(c)),ti=z=>z<0?0:z<levels[0]?1:z<levels[1]?2:z<levels[4]?3:4,BL=pk(C.blank);
  const im=g.createImageData(W,H),D=new Uint32Array(im.data.buffer),near=[];
  for(let j=0;j<ny-1;j++){const y0=Math.ceil(j*st*d),y1=Math.min(H,Math.ceil((j+1)*st*d));if(y0>=H)break;let rc=0,rx=0;const flush=x=>{if(rc)for(let py=y0;py<y1;py++)D.fill(rc,py*W+rx,py*W+x);rc=0};
   for(let i=0;i<nx-1;i++){const x0=Math.ceil(i*st*d),x1=Math.min(W,Math.ceil((i+1)*st*d));if(x0>=W)break;
    const k=j*nx+i,a=G[k],b=G[k+1],c=G[k+nx],e=G[k+nx+1],lo=Math.min(a,b,c,e),hi=Math.max(a,b,c,e),m=(hi-lo)*.45+.002,X=i*st,Y=j*st,p0=printed(X,Y),p1=printed(X+st,Y+st);
    near.length=0;if(p0||p1)for(let l=0;l<all.length;l++)if(all[l]>lo-m&&all[l]<hi+m)near.push(l);
    if(p0==p1&&!near.length){const col=p0?P[ti(a)]:BL;if(col!=rc){flush(x0);rc=col;rx=x0}continue}flush(x0);
    const hs=!holes.length?holes:holes.filter(t=>X+st>t[0]-9&&X<t[2]+9&&Y+st>t[1]-9&&Y<t[3]+9);
    for(let py=y0;py<y1;py++){const y=py/d,v=y/st-j;for(let px=x0;px<x1;px++){const x=px/d,u=x/st-i;
      if(p0!=p1&&!printed(x,y)){D[py*W+px]=BL;continue}
      const z=a+(b-a)*u+(c-a+(a-b-c+e)*u)*v,dx=((b-a)*(1-v)+(e-c)*v)/st,dy=((c-a)*(1-u)+(e-b)*u)/st,gr=Math.sqrt(dx*dx+dy*dy)+1e-5;let A=0;
      for(let q=0;q<near.length;q++){const l=near[q],n=l==0?Math.min(1,Math.max(0,1.15*line-Math.abs(z)/gr)):Math.max(0,Math.min(1,.62*line+.35-Math.abs(z-all[l])/gr))*(l%3==2?.85:.5);if(n>A)A=n}
      if(A)for(const t of hs)A*=Math.max(0,Math.min(1,Math.max(t[0]-x,x-t[2],t[1]-y,y-t[3])/9));
      D[py*W+px]=A?pk(TI[ti(z)],A):P[ti(z)]}}}flush(W)}
  g.putImageData(im,0,0);g.save();g.fillStyle=g.createPattern(grain(),'repeat');g.fillRect(0,0,w,h);g.restore()}
const T=(g,s,x,y,z,{c=INK,b=0,i=0,al='center',halo,rot=0,sp}={})=>{g.save();g.translate(x,y);g.rotate(rot);g.font=`${i?'italic ':''}${b?700:400} ${z}px "Miriam Libre"`;g.textAlign=al;g.textBaseline='middle';g.direction='rtl';if(sp)g.letterSpacing=sp+'px';if(halo){g.strokeStyle=halo;g.lineWidth=6;g.lineJoin='round';g.strokeText(s,0,0)}g.fillStyle=c;g.fillText(s,0,0);g.restore()};
/* engraved boat from above. t=0 crowd, t=1 ours */
function boat(g,x,y,L,a,t,c){g.save();g.translate(x,y);g.rotate(a);const k=L/2,b=L*.17,col=c||(t?INK:RED);
  const hull=(m)=>{g.beginPath();g.moveTo(k*m,0);g.bezierCurveTo(k*.45*m,-b*1.25*m,-k*.5*m,-b*1.2*m,-k*.93*m,-b*.62*m);g.lineTo(-k*.93*m,b*.62*m);g.bezierCurveTo(-k*.5*m,b*1.2*m,k*.45*m,b*1.25*m,k*m,0);g.closePath()};
  hull(1);g.fillStyle=t?'#fff':'#F3C9C0';g.fill();g.save();g.clip();g.strokeStyle=col;g.lineWidth=Math.max(.5,L*.012);
  for(let i=-k;i<k;i+=L*.05){g.globalAlpha=t?.35:.6;g.beginPath();g.moveTo(i,b*.25);g.lineTo(i-L*.05,b*1.3);g.stroke()}g.restore();
  g.strokeStyle=col;g.lineJoin='round';g.lineWidth=Math.max(.9,L*(t?.032:.03));hull(1);g.stroke();g.lineWidth=Math.max(.5,L*.013);hull(.8);g.stroke();
  for(const q of[-.5,-.12,.25]){g.beginPath();g.moveTo(k*q,-b*.7);g.lineTo(k*q,b*.7);g.lineWidth=Math.max(.7,L*.028);g.stroke()}
  if(t==1){g.fillStyle=col;g.beginPath();g.moveTo(k*.42,-b*.1);g.quadraticCurveTo(-k*.05,-b*2.3,-k*.72,-b*1.75);g.quadraticCurveTo(-k*.1,-b*1.1,k*.42,-b*.1);g.fill()}
  g.restore()}
function sounding(g,x,y,n,z,c=INK,a=1){g.save();g.globalAlpha=a;T(g,String(Math.floor(n)),x,y,z,{i:1,c});g.restore()}
function fix(g,x,y,s,p=1,c=INK){g.save();g.strokeStyle=c;g.lineWidth=Math.max(1.3,s*.03);g.lineCap='round';[[-.85,.32,.9,-.42],[-.5,-.8,.38,.85],[.72,-.9,-.55,.75]].forEach((l,i)=>{const q=Math.max(0,Math.min(1,p*3-i));if(!q)return;g.beginPath();g.moveTo(x+l[0]*s,y+l[1]*s);g.lineTo(x+(l[0]+(l[2]-l[0])*q)*s,y+(l[1]+(l[3]-l[1])*q)*s);g.stroke()});
  if(p>=1){g.fillStyle=c;g.beginPath();g.moveTo(x-.14*s,y+.03*s);g.lineTo(x+.17*s,y-.11*s);g.lineTo(x+.02*s,y+.13*s);g.fill()}g.restore()}
function dash(g,pts,c=PEN,lw=1.6,d=[8,6]){g.save();g.strokeStyle=c;g.lineWidth=lw;g.setLineDash(d);g.lineCap='round';g.beginPath();pts.forEach((p,i)=>i?(p.length>2?g.quadraticCurveTo(...p):g.lineTo(...p)):g.moveTo(...p));g.stroke();g.restore()}
function neat(g,x,y,w,h,t){/* printed border strip */g.save();g.fillStyle=BLANK;g.fillRect(x,y,w,h);g.fillStyle=INK;const v=h>w,L=v?h:w,u=t*4.2;for(let i=0,o=0;o<L;o+=u,i++)if(i%2==0)v?g.fillRect(x,y+o,w,Math.min(u,L-o)):g.fillRect(x+o,y,Math.min(u,L-o),h);g.strokeStyle=INK;g.lineWidth=1.4;g.strokeRect(x,y,w,h);v?g.strokeRect(x-4,y,w+8,h):g.strokeRect(x,y-4,w,h+8);g.restore()}
/* ---- the big sheet used by the opener, the film, the cover and the page header ---- */
const M=3.1,BM=.84,TY=.55; /* border x, border y, track y, in sheet heights */
function sheet(h,d,seed=4,wide=4.8){const cv=document.createElement('canvas'),w=h*wide;cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.w=w;g.h=h;g.d=d;
  const f=(x,y)=>{x/=h;y/=h;const s=Math.hypot((x-(M+1.25))*.7,(y-.02)*1.25);return Math.min(1,s*.95-.16+(fbm(x*3.1,y*3.1,seed)-.5)*.62)};
  chart(g,f,{printed:(x,y)=>x>M*h&&y<BM*h});
  g.strokeStyle='rgba(91,115,131,.32)';g.lineWidth=1;for(let i=0;i<w/h*3;i++){const x=i*h/3;g.beginPath();g.moveTo(x,x>M*h?BM*h:0);g.lineTo(x+2,h);g.stroke()}for(let i=1;i<3;i++){g.beginPath();g.moveTo(0,i*h/3);g.lineTo(M*h,i*h/3+2);g.stroke()}
  g.strokeStyle='rgba(11,60,93,.3)';for(let i=Math.ceil(M*3);i<w/h*3;i++){g.beginPath();g.moveTo(i*h/3,0);g.lineTo(i*h/3,BM*h);g.stroke()}for(let i=1;i<3;i++){g.beginPath();g.moveTo(M*h,i*h/3);g.lineTo(w,i*h/3);g.stroke()}
  const pl=[];for(let i=0;i<900;i++){const x=M+.13+hash(i,1,seed)*1.4,y=.04+hash(i,2,seed)*.74,cr=Math.hypot((x-(M+.62))*.9,(y-.24)*1.3);if(f(x*h,y*h)<.03||hash(i,3,seed)<cr*1.7-.12)continue;if(Math.abs(y-TY)<.065&&x<M+.58)continue;if(pl.some(p=>Math.hypot(p[0]-x,(p[1]-y)*1.25)<.066))continue;pl.push([x,y])}
  const nm=[];for(let i=0;i<260;i++){const x=M+.1+hash(i,4,seed)*1.6,y=.05+hash(i,5,seed)*.76,z=f(x*h,y*h);if(z<.05||Math.abs(y-TY)<.05||pl.some(p=>Math.hypot(p[0]-x,p[1]-y)<.075)||nm.some(p=>Math.hypot(p[0]-x,p[1]-y)<.1))continue;nm.push([x,y]);sounding(g,x*h,y*h,2+z*44,Math.max(12,h*.021),INK,.8)}
  pl.sort((a,b)=>a[1]-b[1]).forEach((p,i)=>boat(g,p[0]*h,p[1]*h,h*.092*(.85+hash(i,6)*.3),hash(i,7)*6.3,0));
  const t=Math.max(8,h*.02);neat(g,M*h-t,0,t,BM*h+t,t);neat(g,M*h-t,BM*h,w-M*h+t,t,t);
  return{cv,h,w,d}}
/* ---- the page ---- */
const still=window.matchMedia('(prefers-reduced-motion: reduce)'),dpr=()=>Math.min(2,window.devicePixelRatio||1);
let S=null,key='',raf=0,here=null;
function art(host,s){
  cancelAnimationFrame(raf);titleBlock();const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  const d=dpr(),id=h+'@'+d+(document.fonts&&document.fonts.check('16px "Miriam Libre"'));if(id!==key){S=sheet(h,d);key=id}
  let cv=host.querySelector('canvas');if(!cv){cv=document.createElement('canvas');host.appendChild(cv)}cv.width=w*d;cv.height=h*d;const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);
  const n=s.total,big=w>920,sx=big?.6:.42,step=Math.min(.21,((1-sx)*w/h-(big?.55:.36))/n),at=i=>-.27-i*step,to=at(s.now<0?n:s.now),from=here==null?to:here;here=to;
  const fresh=s.moved>=0&&s.done[s.moved]&&!still.matches?s.moved:-1,Y=TY*h,r=h*(big?.09:.085);
  const draw=(bx,cut)=>{const X=(M+bx)*h-sx*w,px=q=>(M+q)*h-X;g.fillStyle=BLANK;g.fillRect(0,0,w,h);g.drawImage(S.cv,-X,0,S.w,h);
    dash(g,[[sx*w+h*.08,Y],[Math.max(sx*w+h*.08,px(.5)),Y]],PEN,1.6);
    for(let i=0;i<n;i++){const x=px(at(i)),y=Y+(i%2?.24:-.24)*h;if(s.done[i]){const p=i===fresh?cut:1;fix(g,x,y,r,p);if(p>=1)T(g,String(i+1),x+r*1.35,y+4,big?18:16,{i:1})}
      if(!s.done[i]&&i!==s.now||i===fresh&&cut<1){const a=r*.62;dash(g,[[x-a,y],[x+a,y+.5]],PEN,1.6,[5,4]);dash(g,[[x,y-a],[x+.5,y+a]],PEN,1.6,[5,4])}}
    boat(g,sx*w,Y,h*(big?.135:.15),Math.PI,1)};
  if(fresh<0){draw(to,1);return}
  /* three bearings, one after the other, and only then the current takes the chart to the next place */
  const t0=performance.now();(function go(){const t=(performance.now()-t0)/1000;draw(from+(to-from)*Math.max(0,Math.min(1,(t-.65)/.75)),Math.min(1,t/.55));if(t<1.4)raf=requestAnimationFrame(go)})()}
/* the title block of a chart: a small first word, a large name */
function titleBlock(){const t=document.getElementById('pcTitle');if(!t||t.children.length)return;const w=t.textContent.trim().split(/\s+/);if(w.length<2)return;const b=document.createElement('span');b.className='big';b.textContent=w.slice(1).join(' ');t.replaceChildren(w[0]+' ',b)}
const SIGN={
no:'<path d="M20 9.5 20.4 31M9 20.4 31 19.8" stroke="#5B7383" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="3.5 2.4"/>',
now:'<path d="M2 20C10 12.500 24 11 36 14.500V25.500C24 29 10 27.500 2 20Z" fill="#fff" stroke="#0B3C5D" stroke-width="1.900" stroke-linejoin="round"/><path d="M15 14V26M22 13.300V26.700M29 13.500V26.500" stroke="#0B3C5D" stroke-width="1.500"/><path d="M12 20.500C15 31 24 35.500 33 33.500 25 30 17 26 12 20.500Z" fill="#0B3C5D"/>',
done:'<g stroke="#0B3C5D" stroke-width="1.7" stroke-linecap="round" fill="none"><path d="M3 27.500 38 13.500M9 4 26.500 37M35 3 9.500 36"/></g><path d="M17.500 21.500 24.300 18.800 20.600 25Z" transform="translate(-.5 -1.500)" fill="#0B3C5D" stroke="#0B3C5D" stroke-width="1.500"/>'};
const svg=st=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">'+SIGN[st]+'</svg>';
function mark(host,st){host.innerHTML=svg(st)}
const root=document.documentElement.style;root.setProperty('--fix','url("data:image/svg+xml,'+encodeURIComponent(svg('done'))+'")');root.setProperty('--grain','url('+grain().toDataURL()+')');
window.bwcBook={art,mark,write:(host,on)=>mark(host,on?'done':'no')};
})();
