/* thinking-fast-slow: the page drawings, ported from the brand book. The red fin is the fast answer and it is always there.
   Every lesson that was done engraves its own part of the plate over it, until the fin turns out to be a sail. */
(function () {
'use strict';
const PI=Math.PI;
const rnd=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
const smooth=(a,x)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return hash(a,i)*(1-u)+hash(a,i+1)*u};
/* points through a soft curve */
function curve(P,n=14){if(P.length<3)n=30;const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)))}}o.push(P[P.length-1]);return o}

/* ---- the fast hand: a loaded brush that runs dry ---- */
function brush(c,P,w,o={}){const p=curve(P),n=Math.max(5,Math.min(64,w*(c.kk||1)*.75|0)),sd=o.seed||1,dry=o.dry??.55,N=p.length,nor=p.map((v,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(N-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
  c.lineCap='round';c.lineJoin='round';
  for(let b=0;b<n;b++){const u=(b+.5)/n*2-1,edge=Math.abs(u),k=hash(b,sd);c.strokeStyle=['#B3341F','#B3341F','#BE3C24','#A32C19'][k*4|0];c.lineWidth=w/n*(1.15+k*1.1);let on=false;c.beginPath();
    for(let i=0;i<N;i++){const t=i/(N-1),pr=(o.flat?1:o.tip?.1+.95*Math.min(1,t*1.7):Math.min(1,.55+t*5)*(1-.32*t*t)),j=(smooth(b+sd*9,t*5)-.5)*w*.05,x=p[i][0]+nor[i][0]*(u*w/2*pr+j),y=p[i][1]+nor[i][1]*(u*w/2*pr+j);
      const gap=smooth(b*1.7+sd,t*7+k*9)<dry*(t*1.15-.18)+edge*edge*edge*.34||t<k*.035||t>1-k*k*.16*dry*1.6;
      if(gap)on=false;else if(on)c.lineTo(x,y);else{c.moveTo(x,y);on=true}}
    c.stroke()}
  if(o.drops){const R=rnd(sd*77),e=p[N-1];c.fillStyle='#B3341F';for(let i=0;i<o.drops;i++){const a=R()*6.3,d=w*(.6+R()*2.2),r=w*(.015+R()*R()*.09);c.beginPath();c.ellipse(e[0]+Math.cos(a)*d,e[1]+Math.sin(a)*d*.6,r*1.5,r,a,0,7);c.fill()}}}

/* ---- the slow hand: tone becomes line width. nothing is ever filled ---- */
const ANG=[0,.62,-.62,1.15,-1.15,.22,PI/2,-.24];
class Plate{
  constructor(W,H,k,vw,pitch=4.1){this.W=W;this.H=H;this.k=k;this.s=W/vw;this.vw=vw;this.vh=H/this.s;this.pt=pitch*k;const c=document.createElement('canvas');c.width=W;c.height=H;this.c=c.getContext('2d',{willReadFrequently:true});this.c.scale(this.s,this.s);this.id=0;this.cont=[];this.used=new Set();this.lines=[]}
  path(P){const c=this.c;c.beginPath();P.forEach(p=>c.lineTo(p[0],p[1]));c.closePath()}
  /* tone 0 dark to 255 paper, along the axis g */
  shape(P,a,b,g,ang=0,o={}){const c=this.c,id=++this.id,G=c.createLinearGradient(...g),f=t=>`rgb(${t|0},${ang*24+12},${id*3})`;G.addColorStop(0,f(a));if(o.mid!=null)G.addColorStop(.5,f(o.mid));G.addColorStop(1,f(b));this.used.add(ang);const bb=this.bb=this.bb||{},z=bb[ang]=bb[ang]||[1e9,1e9,-1e9,-1e9];P.forEach(v=>{z[0]=Math.min(z[0],v[0]);z[1]=Math.min(z[1],v[1]);z[2]=Math.max(z[2],v[0]);z[3]=Math.max(z[3],v[1])});c.fillStyle=G;this.path(P);c.fill();if(o.w!==0)this.cont.push({P:[...P,P[0]],w:o.w||1.5,id});return this}
  disc(x,y,r,a,b,ang=1,o={}){const P=[];for(let i=0;i<40;i++)P.push([x+Math.cos(i/40*2*PI)*r,y+Math.sin(i/40*2*PI)*(o.ry||r)]);return this.shape(P,a,b,[x-r*.7,y-r*.7,x+r*.7,y+r*.7],ang,o)}
  line(P,w=1.5,o={}){this.cont.push({P:o.raw?P:curve(P,8),w,id:o.id??999,taper:1});return this}
  hatch(){const{W,H,pt}=this,d=this.c.getImageData(0,0,W,H).data,D=Math.hypot(W,H)/2,st=2.4*this.k,out=[];
    const run=(ang,ai,cross)=>{const ux=Math.cos(ang),uy=Math.sin(ang),vx=-uy,vy=ux,pp=cross?pt*1.15:pt,z=this.bb[ai],K=[[0,1],[2,1],[2,3],[0,3]].map(v=>[Math.max(0,Math.min(W,z[v[0]]*this.s))-W/2,Math.max(0,Math.min(H,z[v[1]]*this.s))-H/2]),So=K.map(v=>v[0]*vx+v[1]*vy),Ss=K.map(v=>v[0]*ux+v[1]*uy),o1=Math.max(...So)+3,s0=Math.min(...Ss)-3,s1=Math.max(...Ss)+3;
      for(let o=Math.floor((Math.min(...So)-3)/pp)*pp;o<o1;o+=pp){let r=[];const end=()=>{if(r.length>2)out.push(this.ribbon(r,vx,vy));r=[]};
        for(let s=s0;s<s1;s+=st){const wob=Math.sin(s*.013+o*.05)*.55+Math.sin(s*.05+o)*.22;let x=W/2+ux*s+vx*(o+wob),y=H/2+uy*s+vy*(o+wob);if(x<0||y<0||x>=W||y>=H){if(r.length)end();continue}
          const i=((y|0)*W+(x|0))*4;if(d[i+3]<128||Math.abs(d[i+1]-(ai*24+12))>7){if(r.length)end();continue}
          const k=1-d[i]/255;let w=cross?(k-.56)*pp*1.25:pp*(.06+.74*k);if(k<.07||w<.22){if(r.length)end();continue}
          x+=vx*k*pp*.55;y+=vy*k*pp*.55;r.push([x,y,w*(.92+hash(o|0,s*.2|0)*.16)])}
        end()}};
    for(const a of this.used){run(ANG[a],a,false);run(ANG[a]+1.02,a,true)}
    for(const q0 of this.cont){const P=q0.P.map(p=>[p[0]*this.s,p[1]*this.s]),n=P.length;let dense=[];for(let i=0;i<n-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),m=Math.max(1,l/4|0);for(let j=0;j<m;j++)dense.push([P[i][0]+(P[i+1][0]-P[i][0])*j/m,P[i][1]+(P[i+1][1]-P[i][1])*j/m])}dense.push(P[n-1]);
      let r=[];const w=q0.w*Math.max(.62*this.k,Math.min(this.s,1.25*this.k));const fin=()=>{if(r.length>1)out.push(this.stroke(r));r=[]};
      dense.forEach((p,i)=>{const x=Math.max(0,Math.min(W-1,p[0]|0)),y=Math.max(0,Math.min(H-1,p[1]|0)),e=((y*W)+x)*4;if(d[e+3]>200&&d[e+2]>q0.id*3+1&&q0.id<900){fin();return}const t=i/(dense.length-1),tp=q0.taper?Math.pow(Math.sin(PI*(.04+.92*t)),.6):1;r.push([p[0]+(smooth(q0.id,i*.13)-.5)*.8,p[1]+(smooth(q0.id+5,i*.13)-.5)*.8,w*tp*(.72+smooth(q0.id+2,i*.09)*.6)])});fin()}
    this.lines=out;return this}
  stroke(r){const L=[],Q=[];for(let i=0;i<r.length;i++){const a=r[Math.max(0,i-1)],b=r[Math.min(r.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*r[i][2]/2,ny=(b[0]-a[0])/l*r[i][2]/2;L.push([r[i][0]+nx,r[i][1]+ny]);Q.push([r[i][0]-nx,r[i][1]-ny])}const p=new Path2D();L.concat(Q.reverse()).forEach((v,i)=>i?p.lineTo(v[0],v[1]):p.moveTo(v[0],v[1]));const m=r[r.length>>1];return{p,x:m[0]/this.W,y:m[1]/this.H,o:1}}
  ribbon(r,vx,vy){const p=new Path2D(),n=r.length;for(let i=0;i<n;i++){const h=r[i][2]/2*Math.min(1,(i+.35)/2.2,(n-i-.65)/2.2);p[i?'lineTo':'moveTo'](r[i][0]+vx*h,r[i][1]+vy*h)}for(let i=n-1;i>=0;i--){const h=r[i][2]/2*Math.min(1,(i+.35)/2.2,(n-i-.65)/2.2);p.lineTo(r[i][0]-vx*h,r[i][1]-vy*h)}const m=r[n>>1];return{p,x:m[0]/this.W,y:m[1]/this.H,o:0}}
  print(c,a=0,b=1e9){c.fillStyle='#22252B';const L=this.lines;for(let i=a;i<Math.min(b,L.length);i++)c.fill(L[i].p);}
}
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

const LEAD=[[346,2],[392,-84],[486,-178],[652,-246]],TRAIL=[[606,2],[556,-62],[566,-150],[652,-246]],FIN=[...curve(LEAD,8),...curve(TRAIL,8).reverse()];
const between=u=>LEAD.map((a,i)=>[a[0]+(TRAIL[i][0]-a[0])*u,a[1]+(TRAIL[i][1]-a[1])*u]);
function finRed(c,x,y,s,wave=1){c.save();c.translate(x,y);c.scale(s,s);c.translate(-490,0);for(let i=0;i<7;i++)brush(c,between(.05+i*.15).reverse(),[50,56,58,56,50,42,30][i],{seed:i+3,dry:.36,tip:1});brush(c,LEAD.slice().reverse(),13,{seed:31,dry:.25,tip:1});brush(c,TRAIL.slice().reverse(),12,{seed:33,dry:.25,tip:1});
  if(wave){brush(c,[[215,22],[290,6],[365,26],[440,8],[520,25],[600,8],[690,24],[775,10]],17,{seed:41,dry:.75,drops:7})}c.restore()}
function sea(p,y,H,a=205,b=95){p.shape(rect(-10,y,p.vw+20,H-y+10),a,b,[0,y,0,H],0,{w:0});const R=rnd(9);for(let i=0;i<26;i++){const yy=y+10+Math.pow(R(),.8)*(H-y-14),x=R()*p.vw,l=24+R()*70*(1+(yy-y)/120);p.shape([[x,yy],[x+l*.3,yy-3-R()*4],[x+l*.62,yy-2],[x+l,yy+1],[x+l*.55,yy+4]],250,225,[x,yy-4,x,yy+4],0,{w:0})}}
function boat(p,x,y,s){const T=(P)=>P.map(v=>[x+(v[0]-490)*s,y+v[1]*s]);
  p.shape(T([[322,18],[676,8],[700,2],[652,80],[618,92],[402,94],[366,80]]),150,18,[x,y+8*s,x,y+94*s],5,{w:2.2});p.shape(T([[322,18],[700,2],[694,16],[332,33]]),235,215,[x,y,x,y+30*s],0,{w:1.6});
  p.line(T([[352,50],[500,54],[668,40]]),1.2,{});p.line(T([[372,68],[500,74],[656,60]]),1.1,{});
  p.shape(T([[534,-196],[541,-198],[556,14],[545,14]]),190,40,[x+40*s,y,x+70*s,y],6,{w:1.5});
  p.line(T([[652,-246],[690,-110],[697,2]]),1);p.line(T([[538,-196],[400,-70],[324,16]]),.9);
  p.line(T(curve(LEAD,8)),4.6,{raw:1});p.line(T(curve(TRAIL,8)),1.9,{raw:1});
  for(let i=1;i<6;i++){const a=curve(LEAD,8),b=curve(TRAIL,8),k=i*4,m=[(a[k][0]+b[k][0])/2,(a[k][1]+b[k][1])/2+14];p.line(T([a[k],m,b[k]]),1.15)}
  for(let i=0;i<22;i++){const b=curve(TRAIL,8)[Math.min(24,2+i)],l=16+hash(i,4)*30;p.line(T([[b[0]-2,b[1]],[b[0]-l*.5,b[1]+5],[b[0]-l,b[1]+4]]),1.3)}
  p.line(T([[350,1],[490,8],[626,1]]),2.4);
  /* the sailor decides it */
  p.shape(T([[640,6],[636,-22],[648,-44],[664,-46],[676,-24],[678,4]]),130,30,[x+146*s,y,x+190*s,y],3,{w:1.6});p.line(T([[648,-36],[632,-20],[612,-14]]),4.2);p.line(T([[616,-16],[606,-24],[592,-22]]),1.5);p.line(T([[614,-13],[612,-4],[606,2]]),1.5);p.disc(x+168*s,y-57*s,11.5*s,250,120,2,{w:1.5});p.shape(T([[640,-62],[678,-68],[672,-78],[660,-81],[648,-74]]),90,20,[x,y-80*s,x,y-60*s],1,{w:1.3})}
function gull(p,x,y,s){p.line([[x-22*s,y-6*s],[x-10*s,y-13*s],[x,y],[x+11*s,y-12*s],[x+25*s,y-4*s]],1.8)}
const S={
 ship:[1000,(c,H)=>finRed(c,490,H*.66,H/470),(p,H)=>{const y=H*.66,s=H/470;p.shape([[-10,y-26],[70,y-58],[150,y-50],[240,y-22],[300,y-8],[330,y+2],[-10,y+2]],225,140,[0,y-50,0,y],1,{w:1.3});p.shape([[1010,y-20],[930,y-34],[850,y-14],[800,y+2],[1010,y+2]],230,165,[0,y-30,0,y],2,{w:1.2});sea(p,y,H);boat(p,490,y,s);gull(p,820,H*.42,1.1);gull(p,892,H*.34,.8)}],
 s1:[400,(c,H)=>slash(c,H),()=>{}],s2:[400,(c,H)=>slash(c,H),(p,H)=>{const C=curve([[322,H*.24],[240,H*.42],[180,H*.52],[86,H*.76]],6),A=[],B=[];C.forEach((v,i)=>{const w=42*(.28+.72*Math.sin(PI*(.06+.88*i/C.length)));A.push([v[0]-w*.55,v[1]-w*.84]);B.push([v[0]+w*.55,v[1]+w*.84])});p.shape([...A,...B.reverse()],210,20,[150,H*.2,240,H*.8],3,{w:2.6});}]
};
function slash(c,H){brush(c,[[330,H*.2],[240,H*.42],[180,H*.52],[70,H*.82]],74,{seed:7,dry:.7})}

/* ---- the page ---- */
const still=window.matchMedia('(prefers-reduced-motion: reduce)'),D=()=>Math.min(2,Math.max(1,window.devicePixelRatio||1));
/* one sheet: the red layer as a picture, the black one as separate lines */
function sheet(name,w,h,pitch){const k=D(),[vw,red,blk]=S[name],W=w*k|0,H=h*k|0,sc=W/vw,vh=H/sc,v=document.createElement('canvas');v.width=W;v.height=H;const c=v.getContext('2d');c.scale(sc,sc);c.kk=sc/k*1.3;red(c,vh);const p=new Plate(W,H,k,vw,pitch);blk(p,vh);if(p.id||p.cont.length)p.hatch();return{red:v,p,W,H}}
function canvas(host,W,H){let v=host.querySelector('canvas');if(!v){v=document.createElement('canvas');host.appendChild(v)}v.width=W;v.height=H;return v.getContext('2d')}
let ship=null,key='',raf=0;
function art(host,s){
  cancelAnimationFrame(raf);twoHands();const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  const id=w+'x'+h+'@'+D();if(id!==key){ship=sheet('ship',w,h,w<420?3:3.7);ship.p.lines.sort((a,b)=>b.x-a.x);key=id}
  const c=canvas(host,ship.W,ship.H),n=ship.p.lines.length,at=i=>Math.round(n*i/s.total),fresh=s.moved>=0&&s.done[s.moved]&&!still.matches?s.moved:-1;
  c.drawImage(ship.red,0,0);s.done.forEach((on,i)=>{if(on&&i!==fresh)ship.p.print(c,at(i),at(i+1))});
  if(fresh<0)return;
  /* a short stop in which nothing moves, then the graver, line after line */
  const a=at(fresh),b=at(fresh+1),t0=performance.now();let was=a;
  (function go(){const t=(performance.now()-t0-180)/1150,to=Math.min(b,a+Math.round((b-a)*Math.max(0,t)));if(to>was){ship.p.print(c,was,to);was=to}if(was<b)raf=requestAnimationFrame(go)})()}
/* the title in two hands: the middle word belongs to the fast one */
function twoHands(){const t=document.getElementById('pcTitle');if(!t||t.children.length)return;const w=t.textContent.trim().split(/\s+/);if(w.length!==3)return;const f=document.createElement('span');f.className='fast';f.textContent=w[1];t.replaceChildren(w[0]+' ',f,' '+w[2])}
const made={};
function mark(host,st){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const id=st+w+'x'+h+'@'+D();let v=made[id];
  if(!v){v=made[id]=document.createElement('canvas');const k=D();v.width=w*k|0;v.height=h*k|0;if(st!=='no'){const s=sheet(st==='done'?'s2':'s1',w,h,2.6),c=v.getContext('2d');c.drawImage(s.red,0,0);s.p.print(c)}}
  canvas(host,v.width,v.height).drawImage(v,0,0)}
/* paper */
(()=>{const c=document.createElement('canvas');c.width=c.height=220;const x=c.getContext('2d'),R=rnd(5);x.fillStyle='#EDEBE6';x.fillRect(0,0,220,220);for(let i=0;i<2600;i++){x.fillStyle=R()>.5?'rgba(255,255,255,.35)':'rgba(120,112,95,.09)';x.fillRect(R()*220,R()*220,1,1)}for(let i=0;i<46;i++){x.strokeStyle='rgba(120,110,90,.11)';x.beginPath();const a=R()*220,b=R()*220;x.moveTo(a,b);x.quadraticCurveTo(a+R()*14,b+R()*14,a+R()*24-6,b+R()*20-8);x.stroke()}document.documentElement.style.setProperty('--paper','url('+c.toDataURL()+')')})();
window.bwcBook={art,mark,write:(host,on)=>mark(host,on?'done':'no')};
})();
