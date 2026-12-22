/* positive-intelligence: every lesson is one cut-paper shadow around an empty centre. Sharp = still talking,
   soft edge = the one being worked on, melted = done. What is counted is what is still standing. */
(function () {
  'use strict';
/* cut paper: each voice has its own pose, one object, one eye */
const HEAD='<path d="M128 48C126 24 100 16 84 26C76 31 74 40 74 46L62 60C61 63 64 65 68 65L69 71L66 75L70 79C70 88 78 92 90 90L92 106L124 106C122 90 130 72 128 48Z"/>',EYE='<path d="M79 50Q87 42 96 48Q88 55 79 50Z"/>',L=(d,w)=>`<path d="${d}" fill="none" stroke="url(#g)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,g=(t,x)=>`<g transform="${t}">${x}</g>`;
const V=[
{s:HEAD+'<circle cx="106" cy="24" r="17"/><circle cx="126" cy="36" r="13"/><circle cx="133" cy="54" r="12"/><circle cx="134" cy="72" r="12"/><circle cx="131" cy="89" r="12"/><circle cx="86" cy="24" r="10"/><path d="M92 98C66 106 58 140 44 240L168 240C164 160 152 112 126 98Z"/><path d="M98 110C72 112 50 104 34 94L2 84Q-2 87 2 91L24 101C18 104 20 111 30 113C52 124 74 136 98 140Z"/>',h:EYE+'<path d="M92 150Q84 190 78 226Q88 190 96 152ZM112 146Q112 190 110 228Q120 188 118 146ZM134 148Q142 190 146 226Q148 186 140 146Z"/><path d="M98 108L112 126L122 106L112 114Z"/>'},
{s:g('translate(20 0)',HEAD+'<path d="M74 30L136 26L132 16L122 14L120 -8L84 -6L84 18L70 22Z"/>')+'<path d="M112 98C98 112 100 164 86 240L182 240C182 172 168 110 146 98Z"/><path d="M122 104L54 62L46 72L112 142Z"/><path d="M14 56L82 62L81 70L13 64ZM46 44L55 45L51 86L42 85Z"/>'+L('M18 62L30 152M50 84L50 140M78 68L68 154',1.8)+'<circle cx="50" cy="150" r="10"/><path d="M42 160L58 160L66 204L34 204Z"/>'+L('M42 166L29 154M58 166L69 156M43 204L40 222M57 204L61 222',5),h:g('translate(20 0)',EYE+'<path d="M84 8H120V13H84Z"/>')+'<circle cx="128" cy="130" r="4"/><circle cx="130" cy="152" r="4"/><circle cx="132" cy="174" r="4"/><circle cx="134" cy="196" r="4"/>'},
{s:HEAD+'<circle cx="134" cy="30" r="12"/><path d="M92 100L124 100L136 112L136 240L80 240L80 112Z"/><path d="M34 34H50V240H34Z"/><path d="M84 116L50 132L50 146L84 146Z"/>',h:'<circle cx="86" cy="50" r="7"/><path d="M93 49H112V51H93Z"/><path d="M90 126H102V138H90ZM112 126H124V138H112ZM90 152H102V164H90ZM112 152H124V164H112ZM90 178H102V190H90ZM112 178H124V190H112ZM90 204H102V216H90ZM112 204H124V216H112Z"/>'+Array.from({length:12},(_,i)=>`<path d="M${i%3?42:38} ${46+i*16}H50V${49+i*16}H${i%3?42:38}Z"/>`).join('')},
{s:HEAD+'<path d="M44 214H164V240H44ZM70 192H138V214H70Z"/><path d="M90 98C80 134 86 164 82 194L126 194C126 156 132 124 124 98Z"/><path d="M92 106L64 46L52 50L80 140Z"/><path d="M36 -4H72C72 20 64 28 58 30V38H67V46H41V38H50V30C44 28 36 20 36 -4Z"/><path d="M120 98C156 118 158 162 182 184C160 190 138 184 122 172Z"/>'+L('M37 4Q22 4 28 16Q34 24 43 22M71 4Q86 4 80 16Q74 24 65 22',4),h:EYE+'<path d="M54 6L57 12L63 12L58 16L60 22L54 18L48 22L50 16L45 12L51 12Z"/><path d="M138 128Q150 150 162 172Q146 160 134 136Z"/>'},
{s:'<circle cx="68" cy="30" r="18"/><circle cx="94" cy="18" r="23"/><circle cx="122" cy="28" r="19"/><path d="M58 28H134Q140 46 122 47H70Q52 46 58 28Z"/>'+g('translate(-14 104) rotate(-34 100 60)',HEAD)+'<path d="M60 240C44 236 40 224 54 218C56 180 80 148 124 142C166 142 180 196 176 240Z"/>'+L('M84 176Q60 200 58 226',15)+L('M72 58L68 72M94 62L89 80M116 58L112 74M134 60L131 70',3.5),h:g('translate(-14 104) rotate(-34 100 60)','<path d="M78 50Q87 56 96 50Q88 60 78 50Z"/>')+'<path d="M110 160Q146 166 158 226Q134 184 108 170Z"/>'},
{s:g('translate(24 14) rotate(-14 100 60)',HEAD)+'<path d="M112 116C98 134 96 170 104 240L172 240C182 186 176 126 146 108Z"/><path d="M122 126L46 116L42 127L118 154Z"/><path d="M-6 108H80V116H-6Z"/>'+[[0,88],[26,88],[52,88],[13,66],[39,66],[26,44],[28,22]].map(([x,y])=>`<path d="M${x} ${y}H${x+21}L${x+17} ${y+19}H${x+4}Z"/><path d="M${x+20} ${y+3}Q${x+29} ${y+6} ${x+18} ${y+14}" fill="none" stroke="url(#g)" stroke-width="2.6"/>`).join(''),h:g('translate(24 14) rotate(-14 100 60)',EYE)+'<path d="M126 164Q124 200 128 230Q136 196 132 162ZM148 160Q152 196 156 228Q160 190 154 156Z"/>'},
{s:g('translate(-8 6) rotate(-12 100 60)',HEAD)+'<path d="M84 104C76 128 92 160 116 164C136 160 132 118 118 102Z"/>'+L('M108 154Q70 164 48 194L26 188M110 156Q92 190 74 236L56 236M114 156Q124 196 112 238L96 240M116 154Q146 176 142 214L128 226M116 150Q160 156 182 188L180 204',11)+L('M92 116Q60 116 42 92M92 122Q56 136 28 126M116 114Q146 102 160 76M118 122Q152 124 178 108',9)+'<circle cx="40" cy="88" r="8"/><circle cx="24" cy="125" r="8"/><circle cx="162" cy="72" r="8"/><circle cx="182" cy="106" r="8"/><path d="M122 40Q148 36 160 20Q150 46 126 54ZM124 52Q152 54 166 44Q152 66 126 64Z"/>',h:g('translate(-8 6) rotate(-12 100 60)',EYE)+'<path d="M98 118Q104 136 114 148Q112 128 106 114Z"/>'},
{s:'<path d="M40 240C42 200 74 184 112 184C154 184 174 208 176 240Z"/><path d="M92 196C88 160 88 126 94 92L124 92C120 126 124 160 132 196Z"/><path d="M134 50C132 26 104 14 84 24C74 30 72 40 72 48L62 60C61 64 64 66 68 66L69 72L66 76L71 80C72 90 80 94 94 94L126 96C132 82 135 68 134 50Z"/><path d="M106 26Q120 -18 142 -14Q148 20 132 48ZM86 26Q84 -12 100 -22Q114 -2 110 26Z"/><path d="M60 224Q34 176 40 148L22 128Q20 122 27 124L36 130L34 114Q38 110 42 116L50 142Q54 176 84 204Z"/>',h:'<path fill-rule="evenodd" d="M88 38a13 13 0 1 0 .1 0ZM86 46a5 5 0 1 1-.1 0Z"/><path d="M116 22Q126 -2 136 -4Q138 18 128 36Z"/><path d="M84 212Q112 198 146 212Q112 206 84 212Z"/>'},
{s:'<path d="M66 14H136V92H122V104H92V92H74V80L68 74L72 68L58 62L66 48Z"/><path d="M80 102H138L158 240H60Z"/><path d="M88 112L40 120V132L88 140Z"/>'+L('M40 126V104M10 104H70M10 104L2 146M10 104L20 146M70 104L60 146M70 104L80 146',3)+'<path d="M-4 146H26Q22 160 11 160Q0 160 -4 146ZM54 146H86Q82 160 70 160Q58 160 54 146Z"/>',h:'<path d="M70 42H88V56H70ZM92 47H128V50H92Z"/><path d="M98 60H106V68H98ZM110 60H118V68H110ZM98 72H106V80H98ZM110 72H118V80H110Z"/><path d="M84 152H136V155H84ZM82 176H140V179H82ZM80 200H144V203H80Z"/>',t:'<circle cx="96" cy="153" r="7"/><circle cx="112" cy="153" r="7"/><circle cx="128" cy="177" r="7"/><circle cx="92" cy="177" r="7"/><circle cx="108" cy="201" r="7"/><circle cx="124" cy="201" r="7"/>'},
{s:'<path d="M34 240C26 206 44 190 40 156C36 112 58 58 98 54C142 50 156 104 154 146C152 184 176 204 166 240C150 230 142 246 126 238C110 230 100 246 82 238C66 230 52 248 34 240Z"/>',h:'<rect x="70" y="138" width="58" height="26" rx="6" transform="rotate(-5 99 151)"/>'}];
const memo={},art=(i,v=0)=>memo[i+'_'+v]??=(p=>{const f=['#33142E,#5B274C,#A8486B','#6B2D56,#A34A6C,#EE8A72','#F08E74,#F6A582,#FFC79E'][v].split(','),body=`<g mask="url(#m)" fill="url(#g)">${p.s}</g>${v?'':`<g fill="url(#g)">${p.t||''}</g>`}`,rod='<path d="M108 236V286" stroke="url(#r)" stroke-width="3"/>';return'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -30 240 330" width="480" height="660"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="250"><stop stop-color="${f[0]}"/><stop offset=".6" stop-color="${f[1]}"/><stop offset="1" stop-color="${f[2]}"/></linearGradient><linearGradient id="r" x1="0" y1="0" x2="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 236) scale(1 50)"><stop stop-color="${f[2]}"/><stop offset="1" stop-color="${f[2]}" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="-40" y="-50" width="300" height="360"><rect x="-40" y="-50" width="300" height="360" fill="#fff"/>${v==2?'':`<g fill="#000">${p.h}</g>`}</mask><filter id="a" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${[5,9,13][v]}"/></filter><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${[.35,3.4,7][v]}"/></filter></defs><g filter="url(#a)" opacity="${[.55,.6,.5][v]}" transform="translate(7 4)">${body.replace(/url\(#g\)/g,['#F2785C','#F2785C','#FFB184'][v])}</g><g filter="url(#b)">${rod}${body}</g></svg>`)})(V[i]);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CAST = [4, 0, 8, 6, 1, 5, 2, 3, 7, 9], V_OF = { no: 0, now: 1, done: 2 };
  const src = (i, v) => art(CAST[i % CAST.length], v);
  const wide = () => window.matchMedia('(min-width: 1000px)').matches;
  /* the arc: x in percent from the left (lesson 1 on the right), y in px */
  function spot(i, n) {
    const u = n > 1 ? i / (n - 1) : .5, big = wide(), k = Math.abs(u - .5) * 2;
    return big ? [92.5 - u * 85, Math.round(150 * k * k)] : [50 + (.5 - u) * (100 - 100 / n), Math.round(30 * k * k)];
  }
  const three = i => [0, 1, 2].map(v => `<img alt="" src="${src(i, v)}">`).join('');
  const set = (el, v) => { if (el.dataset.v !== String(v)) el.dataset.v = v; };

  function draw(host, s) {
    const kids = host.querySelectorAll('.pi-sh');
    let box = host.firstElementChild;
    if (!box || kids.length !== s.total) {
      host.innerHTML = '<div class="pi-ring">' + s.done.map((_, i) => `<span class="pi-sh">${three(i)}</span>`).join('') +
        `</div><div class="pi-left"><svg viewBox="58 10 82 98" aria-hidden="true"><g fill="#4A2340">${HEAD}</g></svg><b></b></div>`;
      box = host.firstElementChild;
    }
    host.querySelectorAll('.pi-sh').forEach((el, i) => {
      const [x, y] = spot(i, s.total);
      el.style.left = x + '%'; el.style.top = y + 'px';
      el.style.setProperty('--f', x < 49 ? -1 : 1);
      set(el, s.done[i] ? 2 : i === s.now ? 1 : 0);
    });
    host.querySelectorAll('.pi-sh').forEach((el, i) => el.classList.toggle('is-cur', i === s.current));
    const left = s.done.filter(d => !d).length, b = host.querySelector('b');
    if (b.textContent !== String(left)) {
      b.textContent = left;
      if (s.moved >= 0 && !calm && b.animate) b.animate([{ opacity: 0, transform: 'translateY(-.45em)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'ease-out' });
    }
    host.querySelector('.pi-left').hidden = !left;
  }
  function mark(host, st, i, s) {
    host.innerHTML = `<img alt="" src="${src(i, V_OF[st])}">`;
    const b = host.closest('.pc-les'), [x, y] = spot(i, s.total);
    b.style.setProperty('--x', x + '%'); b.style.setProperty('--y', y + 'px');
    const sh = document.querySelectorAll('#pcArt .pi-sh')[i];
    if (sh) sh.classList.toggle('is-cur', b.classList.contains('is-active'));
  }
  function write(host, on) {
    if (!host.firstElementChild) {
      const i = [...document.querySelectorAll('.pc-wmark')].indexOf(host);
      host.innerHTML = [0, 2].map(v => `<img alt="" src="${art([0, 1, 5, 6, 8, 3, 2, 4][i % 8], v)}">`).join('');
    }
    host.dataset.v = on ? 2 : 0;
  }
  window.bwcBook = { art: draw, mark, write };
})();
