/* resultant-intelligence: the result stands first, on the right. A vessel that reached its line is a lesson that was done. Drawing functions ported from the brand book. */
(function () {
'use strict';
let N=0,F=18;const VS={};
/* vessel profiles: half width, height from the lip, corner radius */
const PR={
 erl:(w,h)=>[[w*.17,0,0],[w*.15,h*.035,0],[w*.15,h*.3,w*.14],[w*.5,h*.94,w*.09],[w*.42,h,0]],
 beak:(w,h)=>[[w*.5,0,0],[w*.47,h*.03,0],[w*.47,h,w*.1]]};
const f1=n=>n.toFixed(1);
function rnd(P,close){let d='';P.forEach((p,i)=>{const a=P[i-1],b=P[i+1],r=p[2]||0;if(!i){d+=`M${f1(p[0])} ${f1(p[1])}`;return}if(!b||!r){d+=`L${f1(p[0])} ${f1(p[1])}`;return}const l1=Math.hypot(a[0]-p[0],a[1]-p[1]),l2=Math.hypot(b[0]-p[0],b[1]-p[1]),k=Math.min(r,l1*.5,l2*.5);d+=`L${f1(p[0]+(a[0]-p[0])/l1*k)} ${f1(p[1]+(a[1]-p[1])/l1*k)}Q${f1(p[0])} ${f1(p[1])} ${f1(p[0]+(b[0]-p[0])/l2*k)} ${f1(p[1]+(b[1]-p[1])/l2*k)}`});return d+(close?'Z':'')}
const T=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" font-size="${o.z||F}" text-anchor="${o.a||'middle'}" direction="${o.d||'rtl'}" ${o.w?`font-weight="500"`:''} fill="${o.c||'#EFFBF4'}" ${o.id?`id="${o.id}"`:''} ${o.x||''}>${t}</text>`;
const DEF=`<linearGradient id="lq" x1="0" x2="1"><stop offset="0" stop-color="#2C9C7C"/><stop offset=".12" stop-color="#5FD0A9"/><stop offset=".34" stop-color="#9BEFD0"/><stop offset=".6" stop-color="#6CD9B3"/><stop offset=".9" stop-color="#3DB38F"/><stop offset="1" stop-color="#1F7F66"/></linearGradient><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#EFFBF4" stop-opacity=".2"/><stop offset=".14" stop-color="#EFFBF4" stop-opacity=".03"/><stop offset=".86" stop-color="#EFFBF4" stop-opacity=".02"/><stop offset="1" stop-color="#EFFBF4" stop-opacity=".24"/></linearGradient><linearGradient id="dp" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0A4A40" stop-opacity="0"/><stop offset="1" stop-color="#0A4A40" stop-opacity=".45"/></linearGradient><linearGradient id="hi" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".6" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>`;
/* x,y = middle of the base */
function G(t,x,y,w,h,o={}){
  const id=o.id||'v'+N++,P=PR[t](w,h).map(p=>[p[0],p[1]+y-h,p[2]]),R=P.map(p=>[x+p[0],p[1],p[2]]),L=P.map(p=>[x-p[0],p[1],p[2]]).reverse(),out=rnd([...R,...L]),
  hw=v=>{for(let i=1;i<P.length;i++)if(v<=P[i][1]+.01){const a=P[i-1],b=P[i],k=(v-a[1])/((b[1]-a[1])||1);return a[0]+(b[0]-a[0])*Math.min(1,Math.max(0,k))}return 0},
  ly=l=>y-(h-w*.0)*l*.96-h*.02,st=o.ghost?`stroke-dasharray="${o.ghost==2?'3 9':'9 8'}" stroke-opacity="${o.ghost==2?.6:.85}"`:'',s=Math.max(.7,Math.min(1.5,w/120)),lip=P[0][0];
  VS[id]={ly,hw,x,set(l,root){const e=(root||document).querySelector('#'+id+'q');if(!e)return;const yy=ly(l),r=Math.max(0,hw(yy)-1.5*s);e.firstChild.setAttribute('y',yy);e.children[1].setAttribute('cy',yy);e.children[1].setAttribute('rx',r);e.children[1].setAttribute('ry',Math.min(r*.17,11));e.style.display=l>.004?'':'none'},mark(l,root){const e=(root||document).querySelector('#'+id+'m');if(e)e.setAttribute('transform',`translate(0 ${ly(l)-ly(0)})`)}};
  const l=o.l||0,yy=ly(l),r=Math.max(0,hw(yy)-1.5*s);let g=`<g id="${id}">`;
  if(!o.ghost)g+=`<ellipse cx="${x}" cy="${y+3}" rx="${w*.56}" ry="${Math.max(3,w*.035)}" fill="#061f1e" opacity=".55"/>`;
  g+=`<clipPath id="${id}c"><path d="${out}Z"/></clipPath><g clip-path="url(#${id}c)"><g id="${id}q" ${l>.004?'':'style="display:none"'}><rect x="${x-w/2}" y="${f1(yy)}" width="${w}" height="${h+20}" fill="url(#lq)"/><ellipse cx="${x}" cy="${f1(yy)}" rx="${f1(r)}" ry="${f1(Math.min(r*.17,11))}" fill="#CFFBE8" stroke="#2C9C7C" stroke-width="1"/><rect x="${x-w/2}" y="${y-h*.5}" width="${w}" height="${h*.5}" fill="url(#dp)"/></g>`;
  if(!o.ghost){g+=`<path d="${out}Z" fill="url(#gl)"/>`;
    /* window light, bent by the wall */
    const a=[],b=[];for(let i=0;i<=12;i++){const v=y-h+h*(.06+.8*i/12);a.push([x-hw(v)*.78,v]);b.push([x-hw(v)*.78+Math.min(hw(v)*.17*Math.min(1,w/90),15),v])}g+=`<path d="${rnd([...a,...b.reverse()],1)}" fill="url(#hi)" opacity=".55"/>`;
    const c=[];for(let i=0;i<=10;i++){const v=y-h+h*(.36+.52*i/10);c.push([x+hw(v)*.84,v])}g+=`<path d="${rnd(c)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${1.6*s}" stroke-linecap="round"/>`}
  g+='</g>';
  if(o.tk){for(let i=1;i<=o.tk;i++){const v=ly(i/o.tk*(o.tm||.9)),e=hw(v),big=i%5==0||o.tk<6;g+=`<path d="M${f1(x+e*.96)} ${f1(v)}h${-f1(e*(big?.5:.28))}" stroke="${o.dk?'#0A2D2B':'#EFFBF4'}" stroke-width="${big?1.8:1.1}" opacity=".9"/>`}}
  g+=`<path d="${out}" fill="none" stroke="#EFFBF4" stroke-width="${f1(2.3*s)}" stroke-linejoin="round" ${st}/>`;
  if(!o.ghost)g+=`<path d="${out}" fill="none" stroke="#0F3D3A" stroke-width="${f1(.8*s)}" stroke-opacity=".5" transform="translate(${x} ${y}) scale(${1-3.2*s/w} ${1-2.6*s/h}) translate(${-x} ${-y})"/><path d="M${f1(x-hw(y-h*.05)*.8)} ${f1(y-3.2*s)}H${f1(x+hw(y-h*.05)*.8)}" stroke="#fff" stroke-opacity=".6" stroke-width="${2*s}" stroke-linecap="round" ${t=='ball'||t=='tube'?'display="none"':''}/>`;
  g+=`<ellipse cx="${x}" cy="${y-h}" rx="${f1(lip)}" ry="${f1(Math.max(1.6,Math.min(lip*.2,11)))}" fill="none" stroke="#EFFBF4" stroke-width="${f1(1.8*s)}" ${st}/>`;
  if(t=='cyl'&&!o.ghost)g+=`<path d="M${x-w*.72} ${y+w*.13}q0 ${-w*.14} ${w*.3} ${-w*.14}h${w*.84}q${w*.3} 0 ${w*.3} ${w*.14}z" fill="#EFFBF4" fill-opacity=".14" stroke="#EFFBF4" stroke-width="${f1(1.8*s)}"/>`;
  if(o.m!=null){const m0=ly(0);g+=`<g id="${id}m" transform="translate(0 ${f1(ly(o.m)-m0)})"><path d="M${f1(x-hw(ly(o.m))-10)} ${f1(m0)}H${f1(x+hw(ly(o.m))+10)}" stroke="#fff" stroke-width="2.4" stroke-dasharray="7 4"/></g>`}
  return g+'</g>'}
/* a tube: glass wall, bore, light along it, and what runs in it */
function P(pts,w,o={}){const d=rnd(pts.map(p=>[p[0],p[1],p[2]??w*1.7])),c=o.cls||'';let s=`<g class="${c}" ${o.id?`id="${o.id}"`:''} fill="none" stroke-linecap="butt">`;if(o.ghost)return s+`<path d="${d}" stroke="#EFFBF4" stroke-width="${w*.35}" stroke-dasharray="3 9" stroke-opacity=".75"/></g>`;
  s+=`<path class="w" pathLength="1" d="${d}" stroke="#EFFBF4" stroke-width="${w}"/><path class="w" pathLength="1" d="${d}" stroke="${o.bg||'#1B4F4B'}" stroke-width="${f1(w-Math.max(2.4,w*.26))}"/><path class="q" pathLength="1" d="${d}" stroke="#74DDB8" stroke-width="${f1(w*.56)}" ${o.l?'':'style="display:none"'}/><path class="w" pathLength="1" d="${d}" stroke="#fff" stroke-opacity=".7" stroke-width="${f1(Math.max(1,w*.1))}" transform="translate(${f1(-w*.17)} ${f1(-w*.17)})"/>`;return s+'</g>'}
const drop=(x,y,s)=>`<path d="M${x} ${y-15*s}C${x+3*s} ${y-6*s} ${x+9*s} ${y-1*s} ${x+9*s} ${y+5*s}A${9*s} ${9*s} 0 0 1 ${x-9*s} ${y+5*s}C${x-9*s} ${y-1*s} ${x-3*s} ${y-6*s} ${x} ${y-15*s}Z" fill="#7BE0BB" stroke="#EFFBF4" stroke-width="${1.4*s}"/><path d="M${x-4*s} ${y+3*s}q0 5 ${4*s} ${6*s}" stroke="#fff" stroke-width="${1.8*s}" fill="none" stroke-linecap="round"/>`;
const calm=matchMedia('(prefers-reduced-motion:reduce)');
document.body.insertAdjacentHTML('beforeend',`<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs>${DEF}</defs></svg>`);
const LINE=.72,TOP=.62,ez=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,cl=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));

/* ---------- the bench: one vessel for each lesson, one tube, and the result at its end ---------- */
let raf=0;
function art(host,s){
  cancelAnimationFrame(raf);
  const W=host.clientWidth,H=host.clientHeight,n=s.total;if(W<220||!H||!n)return;
  const ph=W<700,base=H-(ph?28:34),fw=ph?142:Math.min(290,W*.23),fh=ph?H-52:H-58,fx=W-(ph?76:fw*.56+22),V=[];
  if(!ph){const x0=28,sp=(fx-fw*.62-x0)/n,w=Math.min(96,sp*.66),h=Math.min(128,Math.max(84,w*1.36));for(let i=0;i<n;i++)V.push({x:x0+(i+.5)*sp,y:base,w,h,d:1})}
  else{const cols=n>12?4:3,rows=Math.ceil(n/cols),sp=(W-156)/cols,pitch=(H-14)/rows,h=Math.min(66,pitch*.52),w=Math.min(50,h*.86,sp*.66);
    for(let i=0;i<n;i++){const back=n-1-i,r=rows-1-Math.floor(back/cols),k=back%cols,d=(rows-1-r)%2?-1:1;V.push({x:6+(d>0?cols-1-k+.5:k+.5)*sp,y:base-(rows-1-r)*pitch,w,h,d,r})}}
  const up=ph?11:26,tw=ph?6:11;
  const tube=i=>{const a=V[i],b=V[i+1],on=s.done[i],o={l:on,id:'rt'+i},go=a.y-a.h-up,x=a.x+a.d*a.w*.24;
    if(!on&&i!==s.now)return '';
    const st=[x,a.y-a.h*(on?.5:.24)];
    if(!b)return P([st,[x,a.y-a.h-(ph?up:44)],[fx-fw*.12,a.y-a.h-(ph?up:44)],[fx-fw*.12,a.y-a.h-(ph?up-24:4)]],tw,o);
    if(b.y===a.y)return P([st,[x,go],[b.x-b.d*b.w*.2,go],[b.x-b.d*b.w*.2,b.y-b.h*.84]],tw,o);
    const side=a.d<0?3+tw/2:Math.max(a.x,b.x)+a.w*.5+7,g2=b.y-b.h-up;return P([st,[x,go,8],[side,go,8],[side,g2,8],[b.x-b.d*b.w*.2,g2,8],[b.x-b.d*b.w*.2,b.y-b.h*.84]],tw,o)};
  const lv=k=>k/n*TOP,cnt=s.done.filter(Boolean).length,ch=s.moved>=0,add=ch&&s.done[s.moved],was=ch?cnt+(add?-1:1):cnt;
  const line=(a,b,y)=>`<path d="M${f1(a)} ${y+4}H${f1(b)}" stroke="#EFFBF4" stroke-opacity=".8" stroke-width="2"/>`;
  const num=(k)=>{const p=Math.round(k/n*100);return T(fx,base-fh*(k/n>.44?.13:Math.max(.13,lv(k)*.96+.09)),p+'%',{w:1,z:ph?36:Math.round(fw*.27),d:'ltr',c:k/n>.44?'#0A2D2B':'#EFFBF4'})};
  let g='';
  new Set(V.map(v=>v.y)).forEach(y=>g+=line(0,y===base?W:W-156,y));
  V.forEach((v,i)=>g+=tube(i));
  V.forEach((v,i)=>{g+=G('beak',v.x,v.y,v.w,v.h,{id:'rv'+i,l:s.done[i]?LINE:0,m:LINE});
    const now=i===s.now;if(now)g+=drop(v.x-v.d*v.w*(i?.2:0),v.y-v.h*(i?.6:1)-(i?0:ph?10:20),ph?.62:1);
    g+=T(v.x,v.y+(ph?21:30),String(i+1),{z:ph?16:20,w:now||s.done[i],c:now||s.done[i]?'#EFFBF4':'#B9DDCF'});if(now)g+=`<path d="M${v.x-9} ${v.y+(ph?25:36)}h18" stroke="#7BE0BB" stroke-width="3"/>`});
  g+=G('erl',fx,base,fw,fh,{id:'rf',l:lv(cnt),m:TOP,tk:10,tm:TOP})+`<g id="rn">${num(cnt)}</g>`;
  host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${g}</svg>`;
  if(!ch||calm.matches)return;
  /* the vessel fills to its line, the tube passes it on, the result rises */
  const m=s.moved,q=host.querySelector('#rt'+m+' .q'),t0=performance.now(),nn=host.querySelector('#rn');let swapped=0;nn.innerHTML=num(was);
  (function go(now){const t=Math.max(0,(now-t0)/1000),a=ez(cl(t,0,add?.6:.5));VS['rv'+m].set(LINE*(add?a:1-a),host);
    if(q&&add){const k=cl(t,.5,.95);q.style.strokeDasharray='1 1';q.style.strokeDashoffset=1-k;q.style.visibility=k?'':'hidden'}
    const b=ez(cl(t,add?.85:.2,add?1.4:.8));VS.rf.set(lv(was)+(lv(cnt)-lv(was))*b,host);if(b>.5&&!swapped){swapped=1;nn.innerHTML=num(cnt)}
    if(t<1.42)raf=requestAnimationFrame(go);else if(q)q.style.strokeDasharray=q.style.strokeDashoffset=''})(t0);
}

/* a lesson in the list: the same vessel, with its line */
function mark(host,st){host.innerHTML=`<svg viewBox="0 0 46 50">${G('beak',23,46,34,42,{l:st==='done'?LINE:0,m:LINE})}${st==='now'?drop(23,20,.72):''}</svg>`}
/* beside an answer: a dashed label, or a paper label with writing on it */
function write(host,on){host.innerHTML=`<svg viewBox="0 0 34 26"><path d="M9 2H32V24H9L2 13Z" fill="${on?'#0A2D2B':'none'}" stroke="#0A2D2B" stroke-width="2" stroke-linejoin="round" ${on?'':'stroke-dasharray="4 3"'}/>${on?'<path d="M14 9H27M14 16H23" stroke="#7BE0BB" stroke-width="2.4"/><circle cx="8" cy="13" r="1.8" fill="#EFFBF4"/>':''}</svg>`}
window.bwcBook={art,mark,write};
})();
