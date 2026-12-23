import { railSceneMarkup } from './rail-scene.js';
const slats = Array.from({length:36}, (_,i) => '<path d="M'+i*36+' 0v370" stroke="#38231b" stroke-width="3" opacity=".55"/><path d="M'+(i*36+5)+' 0v370" stroke="#c38a54" opacity=".28"/>').join('');
const grain = Array.from({length:32}, (_,i) => {
  const y=427+i*8;
  return '<path d="M-30 '+y+' Q220 '+(y-13)+' 475 '+(y+3)+' T940 '+(y-3)+' T1240 '+(y+2)+'" fill="none" stroke="'+(i%3?'#8d542e':'#ffe2a0')+'" opacity=".24" stroke-width="'+(i%4===0?2:1)+'"/>';
}).join('');
export function sceneMarkup() {
return `<svg viewBox="0 0 1200 680" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated traditional sushi counter">
<defs>
  <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#60402b"/><stop offset="1" stop-color="#a06b40"/></linearGradient>
  <linearGradient id="counter" x2=".14" y2="1"><stop stop-color="#eac28b"/><stop offset=".32" stop-color="#dca569"/><stop offset="1" stop-color="#a8693d"/></linearGradient>
  <linearGradient id="coat" x2="1" y2="1"><stop stop-color="#fff5dc"/><stop offset=".55" stop-color="#e4d8bc"/><stop offset="1" stop-color="#a99d86"/></linearGradient>
  <linearGradient id="skin" x2=".8" y2="1"><stop stop-color="#f8c49a"/><stop offset=".6" stop-color="#d9966b"/><stop offset="1" stop-color="#ad674a"/></linearGradient>
  <linearGradient id="apron" x2="1" y2="1"><stop stop-color="#47534f"/><stop offset="1" stop-color="#202e2d"/></linearGradient>
  <linearGradient id="fish" x2="0" y2="1"><stop stop-color="#ffab77"/><stop offset=".55" stop-color="#ed6f4d"/><stop offset="1" stop-color="#bf4935"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#ffd889" stop-opacity=".52"/><stop offset="1" stop-color="#f9aa50" stop-opacity="0"/></radialGradient>
  <pattern id="lattice" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M0 0H42V42H0Z M21 0V42 M0 21H42" fill="none" stroke="#63442d" stroke-width="3"/></pattern>
  <filter id="paper-grain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/></filter>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="8"/></filter>
  <g id="rice" stroke="#563729" stroke-width="2.4"><path d="M-38 0 Q-39 -12 -25 -16 L24 -17 Q40 -11 38 2 L33 14 Q0 24 -33 13Z" fill="#f5e6c7"/><path d="M-31 6l5 4m7-3 5 5m7-4 4 5m8-5 5 4m8-7 5 3" stroke="#c6ad8d" stroke-width="1.6"/></g>
  <g id="topping"><path d="M-43 -9 Q-38 -24 -20 -25 Q7 -32 32 -22 Q43 -18 43 -7 L33 1 Q0 -7 -34 4Z" stroke="#563729" stroke-width="2.4"/><path d="M-27 -23l-8 19m21-23-8 20m23-22-8 19m22-17-7 17m20-12-6 14" fill="none" stroke="#ffddae" stroke-width="2.5" opacity=".8"/></g>
  <g id="service-hand-art" stroke="#684633" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M828 337q23 5 35 22l-52 64-29-21z" fill="url(#coat)"/>
    <path d="M791 394l25 20-10 13-25-20z" fill="#f4e5c7"/>
    <path d="M785 405q-12 3-24 13l-22 19q-6 6-1 10 5 3 12-3l12-9-11 15q-4 6 1 9 5 3 10-4l13-15q11-5 20-16l10-8z" fill="url(#skin)"/>
    <path d="M760 435l13-10m-8 17 13-11" fill="none" stroke="#a66a4e" stroke-width="2"/>
  </g>
  <g id="wasabi"><path d="M-31 3Q-30-7-20-10Q-19-21-9-22Q-2-39 8-26Q16-24 19-15Q31-10 32 2Q0 14-31 3Z" fill="#83a94c" stroke="#435e2d" stroke-width="2.5"/><path d="M-20-7q18 8 40-1 M-15-15q14 7 28 0 M-7-23q8 4 15 0 M-24 0q23 9 47-1" fill="none" stroke="#bad479" stroke-width="2.5" stroke-linecap="round"/></g>
  <g id="sushi0"><use href="#rice"/><use href="#topping" fill="url(#fish)"/></g>
  <g id="sushi1" stroke="#563729" stroke-width="2.4"><path d="M-35 -10 Q-38 -22 0 -25 Q38 -22 35 -10 L32 15 Q0 28 -32 14Z" fill="#344039"/><ellipse cy="-12" rx="35" ry="15" fill="#eee1c2"/><g fill="#ed7945" stroke="#c65c36" stroke-width="1">${Array.from({length:12},(_,i)=>'<circle cx="'+(-24+(i%4)*15+(Math.floor(i/4)%2)*3)+'" cy="'+(-18+Math.floor(i/4)*6)+'" r="5"/>').join('')}</g></g>
  <g id="sushi2"><use href="#rice"/><use href="#topping" fill="#dfcfb6"/></g>
  <g id="sushi3"><use href="#rice"/><use href="#topping" fill="#e5b95e"/></g>
  <pattern id="rail-tread" width="36" height="80" patternUnits="userSpaceOnUse"><rect width="36" height="80" fill="#53615c"/><path d="M1 0v80 M5 0v80" stroke="#303c37" stroke-width="3"/><path d="M9 0v80" stroke="#879187" stroke-width="2"/></pattern>
</defs>
<g id="title-scene">
<rect width="1200" height="430" fill="url(#wall)"/>
<rect width="1200" height="360" fill="url(#lattice)" opacity=".76"/>
<g>${slats}</g>
<path d="M0 45H1200 M0 270H1200 M0 350H1200" stroke="#3c271d" stroke-width="15"/>
<path d="M0 38H1200 M0 263H1200 M0 343H1200" stroke="#bd8756" stroke-width="3"/>
<g fill="#69462d" stroke="#39271e" stroke-width="5"><path d="M105 0h20v365h-20z M398 0h19v365h-19z M1018 0h21v365h-21z"/></g>
<g opacity=".85"><rect x="1049" y="77" width="137" height="151" rx="3" fill="#422e22" stroke="#b17b4c" stroke-width="5"/><path d="M1059 140h118m-118 44h118" stroke="#b17b4c" stroke-width="6"/><g fill="#ba9c72" stroke="#483025" stroke-width="2"><path d="M1064 120q18 17 34 0l-3 12q-15 12-29 0z M1106 119q19 18 37 0l-4 14q-14 10-29 0z M1066 163q22 17 43 0l-4 13q-19 9-35 0z M1115 161q22 18 45 0l-5 15q-21 9-36 0z"/></g></g>
<g><ellipse cx="295" cy="58" rx="173" ry="150" fill="url(#glow)"/><path d="M295 0v22" stroke="#39261b" stroke-width="5"/><path d="M252 35q43-22 86 0l9 48q-52 19-104 0z" fill="#e6ad66" stroke="#543623" stroke-width="4"/><path d="M252 42q43 13 86 0 M248 57q47 13 94 0 M246 72q49 13 98 0" fill="none" stroke="#a86f39" stroke-width="2"/></g>
<g id="chef" stroke="#4c3428" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="737" cy="389" rx="231" ry="24" fill="#36271e" opacity=".35" filter="url(#shadow)"/>
  <path d="M649 241 Q602 248 567 280 Q542 310 523 382 L595 411 874 410 947 381 Q932 307 899 278 Q861 246 813 239Z" fill="url(#coat)"/>
  <path d="M647 253l-36 102 23 54m180-156 45 105-16 51 M568 291q32 9 48 42m283-42q-32 8-48 44" fill="none" stroke="#9c8d74" stroke-width="3"/>
  <path d="M682 226l-5 30 54 45 53-45-5-37Z" fill="url(#skin)"/>
  <path d="M653 246l28-9 50 57-32 33z M813 245l-30-8-52 57 32 33z" fill="#f9ecd1"/>
  <path d="M677 251l18 70 74 0 23-70 20 9-14 61 42 86H625l43-87-13-62z" fill="url(#apron)"/>
  <path d="M690 267l8 35m88-35-8 35 M651 352l-10 36m196-36 10 36" fill="none" stroke="#77847a" stroke-width="2"/>
  <path d="M680 323q54 12 112 0m-120 59q61 10 132 0" stroke="#849086" stroke-width="2" fill="none"/>
  <path d="M656 142 Q646 131 645 151 Q645 178 662 183 M808 142 Q822 132 820 154 Q819 176 803 183" fill="url(#skin)"/>
  <path d="M660 111 Q674 82 729 82 Q795 82 807 118 L804 178 Q799 215 761 238 Q737 251 708 240 Q671 223 661 184Z" fill="url(#skin)"/>
  <path class="heat-face" d="M660 111 Q674 82 729 82 Q795 82 807 118 L804 178 Q799 215 761 238 Q737 251 708 240 Q671 223 661 184Z" fill="#e44432" stroke="none"/>
  <path d="M660 144q-13-29 3-49 22-32 68-30 60-2 78 38 8 19-3 45l-9-32q-35 0-55-19-32 20-69 21z" fill="#33312a"/>
  <path d="M663 104q-8-14 1-38 66-27 137 2 10 20 4 40-70-17-142-4z" fill="#f0e3c4"/>
  <path d="M662 92q69-20 142 3 M675 70q57-18 114 1" stroke="#b8a98c" stroke-width="3" fill="none"/>
  <g fill="none" stroke="#443127" stroke-width="7"><path id="brow-l" d="M677 145q15-8 31-2"/><path id="brow-r" d="M752 142q17-6 32 3"/></g>
  <g fill="#302b24" stroke-width="2"><path d="M678 157q14-10 28 0-13 9-28 0z M752 157q15-10 29 0-14 9-29 0z" fill="#f7e2c1"/><ellipse cx="694" cy="157" rx="4" ry="6"/><ellipse cx="765" cy="157" rx="4" ry="6"/></g>
  <path d="M729 151l-8 26q7 5 15 0" fill="none" stroke="#a6654a" stroke-width="3"/>
  <path id="mouth" d="M709 204q19 8 39-1" fill="none" stroke="#774638" stroke-width="3"/>
  <path d="M684 176l13 3m69 0 13-4 M706 222q23 11 45-1 M669 166l8 4m111 0 8-4" fill="none" stroke="#a96b50" stroke-width="2"/>
  <g id="spatula" stroke="#684326" stroke-width="4" stroke-linejoin="round"><path d="M863 366l35-112 13 4-35 113z" fill="#bd8651"/><path d="M896 256q-8-24 4-53 9-19 27-13 21 6 19 27-1 28-32 47z" fill="#d9a768"/><path d="M909 244q-3-20 10-40m0 43q-1-16 13-34" fill="none" stroke="#ae7746" stroke-width="2"/></g>
  <g id="chef-hands"><path d="M545 358q-12 14-7 32l70 14 35-18q-4-12-20-16l-28-4-23-13z M924 358q16 11 13 30l-75 16-34-17q4-12 19-16l26-5 25-13z" fill="url(#skin)"/>
  <path d="M594 374l28 10m-34-3 27 10m256-17-28 10m33-3-28 10" fill="none" stroke="#a66a4e" stroke-width="2"/></g>
</g>
<path d="M0 388 Q600 375 1200 388 L1200 680H0Z" fill="url(#counter)" stroke="#6e432b" stroke-width="5"/>
<path d="M0 405 Q600 392 1200 405" fill="none" stroke="#f6d59b" stroke-width="5"/>
<g>${grain}</g>
<path d="M0 658h1200v22H0z" fill="#89512f"/><path d="M0 657h1200" stroke="#f1bb7d" stroke-width="4"/>
<g id="plate-position"><g id="plate-arrival"><g id="plate" transform="translate(735 492)">
  <ellipse cy="20" rx="188" ry="24" fill="#533b29" opacity=".38" filter="url(#shadow)"/>
  <path d="M-187 -3 Q-181 -24 0 -27 Q181 -24 187 -3 L170 15 Q0 43 -170 15Z" fill="#536c66" stroke="#344943" stroke-width="3"/>
  <ellipse cy="-4" rx="187" ry="25" fill="#a6b3a0" stroke="#435b54" stroke-width="3"/>
  <ellipse cy="-4" rx="165" ry="17" fill="#879e90" stroke="#d3cfac" stroke-width="2"/>
  <g id="pieces"></g>
</g></g></g>
<g id="service-position" pointer-events="none"></g>
<g id="hands" stroke="#694633" stroke-width="3" stroke-linejoin="round">
  <g id="hand-right"><path d="M1070 680l-22-44q-15-26-34-40l-27-20q-12-10-19-3-6 7 4 17l14 15-32-13q-15-6-20 3-4 8 9 15l35 22q10 9 17 48z" fill="url(#skin)"/><path d="M976 609l27 15m-17-23 23 17" fill="none" stroke="#a66a4e" stroke-width="2"/><path d="M1013 653l44-22 30 49h-68z" fill="#eee1c3"/></g>
  <g id="hand-left"><path d="M105 680l22-44q15-26 34-40l27-20q12-10 19-3 6 7-4 17l-14 15 32-13q15-6 20 3 4 8-9 15l-35 22q-10 9-17 48z" fill="url(#skin)"/><path d="M199 609l-27 15m17-23-23 17" fill="none" stroke="#a66a4e" stroke-width="2"/><path d="M162 653l-44-22-30 49h63z" fill="#eee1c3"/></g>
</g>
<rect width="1200" height="680" filter="url(#paper-grain)" opacity=".09" style="mix-blend-mode:multiply;pointer-events:none"/>
</g>${railSceneMarkup()}</svg>`;
}
export function drawPlate(pieces, fake=false, active=-1) {
  document.querySelector('#pieces').innerHTML = pieces.map((p,i) => {
    if (!p) return '';
    const x=(i-(pieces.length-1)/2)*91;
    const icon=p.kind==='wasabi'?'wasabi':'sushi'+p.type;
    return '<g transform="translate('+x+' -12)" class="piece"><use href="#'+icon+'"/>'+
      (i===active?'<path d="M-7 35l7-8 7 8z" fill="#ffe6a1" stroke="#744824" stroke-width="1.5"/>':'')+'</g>';
  }).join('');
  document.querySelector('#plate').classList.toggle('fake-plate',fake);
}
export function expression(level) {
  const brows=[['M677 145q15-8 31-2','M752 142q17-6 32 3','M709 204q19 8 39-1'],
  ['M677 143q15-5 31 1','M752 144q17-7 32-3','M712 205q17-3 34 0'],
  ['M677 139q15 0 31 8','M752 147q17-9 32-9','M710 209q20-10 39 0'],
  ['M677 135l31 13','M752 148l32-14','M708 210q20-15 42 0']][level];
  ['#brow-l','#brow-r','#mouth'].forEach((id,i)=>document.querySelector(id).setAttribute('d',brows[i]));
}

export function animateBite(piece, index, count, flick=false, throwing=false) {
  const svg=document.querySelector('.scene svg');
  const ns='http://www.w3.org/2000/svg';
  const outer=document.createElementNS(ns,'g');
  outer.setAttribute('transform','translate('+(600+(index-(count-1)/2)*91)+' 480)');
  const moving=document.createElementNS(ns,'g');
  const sushi=document.createElementNS(ns,'use');
  sushi.setAttribute('href',flick?'#wasabi':'#sushi'+piece.type);
  moving.append(sushi); outer.append(moving); svg.append(outer);
  if (!moving.animate) { outer.remove(); return; }
  const animation=moving.animate(throwing?[
    {transform:'translate(0px, 0px) rotate(0deg) scale(1)',opacity:1},
    {transform:'translate(130px, -140px) rotate(210deg) scale(1)',opacity:1,offset:.45},
    {transform:'translate(340px, -40px) rotate(480deg) scale(.65)',opacity:0}
  ]:flick?[
    {transform:'translate(0px, 0px) scale(1)',opacity:1},
    {transform:'translate(330px, -180px) rotate(180deg) scale(.8)',opacity:0}
  ]:[
    {transform:'translate(0px, 0px) scale(1)',opacity:1},
    {transform:'translate(0px, 55px) scale(1.12)',opacity:1,offset:.55},
    {transform:'translate(0px, 205px) scale(1.5)',opacity:0}
  ],{duration:throwing?440:290,easing:'ease-in-out'});
  animation.onfinish=()=>outer.remove();
}

export function heatFace(amount) {
  document.querySelector('.heat-face').style.opacity=String(amount*.55);
  const left=document.querySelector('#brow-l'), right=document.querySelector('#brow-r'), mouth=document.querySelector('#mouth');
  left.setAttribute('d','M677 '+(145-10*amount)+'q15 '+(-8+8*amount)+' 31 '+(-2+5*amount));
  right.setAttribute('d','M752 '+(142+6*amount)+'q17 '+(-6-3*amount)+' 32 '+(3-11*amount));
  mouth.setAttribute('d','M709 '+(204+6*amount)+'q19 '+(8-23*amount)+' 39 '+(-1+amount));
}

// Each hand travels to its own slot, releases the piece, and withdraws.
export function animateService(index, count, secondsUntilPlace, beat) {
  if (secondsUntilPlace<=0) return null;
  const ns='http://www.w3.org/2000/svg';
  const hand=document.createElementNS(ns,'g');
  const art=document.createElementNS(ns,'use');
  art.setAttribute('href','#service-hand-art');
  hand.append(art);
  document.querySelector('#service-position').append(hand);
  const x=(index-(count-1)/2)*91;
  const lead=Math.min(.28,beat*.65,secondsUntilPlace);
  const retreat=Math.min(.16,beat*.27);
  const duration=lead+retreat;
  if (!hand.animate) { hand.remove(); return null; }
  const animation=hand.animate([
    {transform:'translate('+(x+65)+'px, -105px)',opacity:0},
    {transform:'translate('+(x+35)+'px, -68px)',opacity:1,offset:Math.min(.25,lead/duration*.5)},
    {transform:'translate('+x+'px, 0px)',opacity:1,offset:lead/duration},
    {transform:'translate('+(x+55)+'px, -90px)',opacity:0}
  ],{duration:duration*1000,delay:Math.max(0,(secondsUntilPlace-lead)*1000),easing:'linear'});
  animation.onfinish=()=>hand.remove();
  return {cancel(){animation.cancel();hand.remove();}};
}
