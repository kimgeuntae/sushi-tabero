import { noteOffset } from './rail.js';

// The title scene supplies the shared chef, sushi and hand artwork.
export function railSceneMarkup() {
  const grain=Array.from({length:16},(_,i)=>'<path d="M0 '+(550+i*9)+'q300 -9 600 0t600 0"/>').join('');
  return [
    '<g id="rail-scene">',
    '<rect width="1200" height="405" fill="url(#wall)"/>',
    '<rect width="1200" height="405" fill="url(#lattice)" opacity=".65"/>',
    '<path d="M0 45h1200 M0 270h1200 M0 350h1200" stroke="#432b1e" stroke-width="13"/>',
    '<path d="M0 38h1200 M0 263h1200" stroke="#bd8756" stroke-width="3"/>',
    '<g transform="translate(1045 57) scale(.76) translate(-735 -65)"><use href="#chef"/></g>',
    '<path d="M0 390Q600 375 1200 390V680H0Z" fill="url(#counter)" stroke="#74462c" stroke-width="4"/>',
    '<g opacity=".25" stroke="#855331" fill="none">'+grain+'</g>',
    '<path d="M0 401h1200v134H0z" fill="#343c37" stroke="#3d2b21" stroke-width="5"/>',
    '<path d="M0 412h1200v91H0z" fill="url(#rail-tread)"/>',
    '<path d="M0 403h1200v10H0z M0 503h1200v18H0z" fill="#aeb0a0" stroke="#404a41" stroke-width="3"/>',
    '<path d="M0 520h1200v15H0z" fill="#59645a" stroke="#343c37" stroke-width="3"/>',
    '<g id="rail-plates"></g>',
    '<g id="rail-chef-hand" transform="translate(1040 450) scale(.8) translate(-735 -450)"><g class="rail-hand-reach"><use href="#service-hand-art"/></g></g>',
    '<g id="rail-target" pointer-events="none">',
    '<path d="M211 408v91 M309 408v91" stroke="#ffcf75" stroke-width="3" stroke-dasharray="7 5" opacity=".9"/>',
    '<ellipse cx="260" cy="456" rx="47" ry="36" fill="#ffd47b" fill-opacity=".07" stroke="#ffd47b" stroke-width="4"/>',
    '<path d="M246 540l14 13 14-13z" fill="#f8cb79" stroke="#75482a" stroke-width="2"/>',
    '<text x="260" y="575" text-anchor="middle" font-family="system-ui,sans-serif" font-size="17" font-weight="900" letter-spacing="3" fill="#593721">EAT</text>',
    '</g>',
    '<g id="rail-player-hand" stroke="#694633" stroke-width="3" stroke-linejoin="round">',
    '<path d="M505 680l-24-39q-13-22-35-34l-38-23q-12-9-20-5-8 5-1 14l20 20-35-14q-13-5-18 3-4 8 9 16l41 24 18 38z" fill="url(#skin)"/>',
    '<path d="M389 594l28 19m-17-25 26 19" fill="none" stroke="#a66a4e" stroke-width="2"/>',
    '<path d="M431 659l54-24 27 45h-81z" fill="#eee1c3"/>',
    '</g><g id="rail-effects" pointer-events="none"></g><g id="rail-flight"></g></g>'
  ].join('');
}

export function railPlateMarkup(plate) {
  const radius=58+(plate.notes.length-1)*47.5;
  return '<g><ellipse cy="15" rx="'+radius+'" ry="19" fill="#33251a" opacity=".35"/>'+
    '<ellipse rx="'+radius+'" ry="25" fill="#536c66" stroke="#344943" stroke-width="3"/>'+
    '<ellipse cy="-4" rx="'+(radius-4)+'" ry="20" fill="#a6b3a0" stroke="#435b54" stroke-width="2"/>'+
    plate.notes.map((note,i)=>{
      const x=noteOffset(i,plate.notes.length);
      const icon=note.kind==='wasabi'?'wasabi':'sushi'+note.type;
      return '<g data-note="'+i+'" transform="translate('+x+' -15)"><use href="#'+icon+'"/></g>';
    }).join('')+'</g>';
}

export function railHand() {
  const hand=document.querySelector('#rail-player-hand');
  hand.getAnimations().forEach(a=>a.cancel());
  hand.animate([
    {transform:'translate(0,0)'},
    {transform:'translate(-125px,-115px)',offset:.38},
    {transform:'translate(-110px,-85px)',offset:.65},
    {transform:'translate(0,0)'}
  ],{duration:290,easing:'ease-in-out'});
}

export function railFlight(note) {
  const ns='http://www.w3.org/2000/svg';
  const outer=document.createElementNS(ns,'g'), moving=document.createElementNS(ns,'g');
  const art=document.createElementNS(ns,'use');
  outer.setAttribute('transform','translate(260 455)');
  art.setAttribute('href','#sushi'+note.type);
  moving.append(art); outer.append(moving); document.querySelector('#rail-flight').append(outer);
  const animation=moving.animate([
    {transform:'translate(0,0)',opacity:1},
    {transform:'translate(-25px,190px) scale(1.5)',opacity:0}
  ],{duration:280,easing:'ease-out'});
  animation.onfinish=()=>outer.remove();
}

// A centered hit releases two gold rings and a small spray of rice grains.
export function railBurst() {
  const ns='http://www.w3.org/2000/svg';
  const group=document.createElementNS(ns,'g');
  group.setAttribute('transform','translate(260 455)');
  document.querySelector('#rail-effects').append(group);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (let i=0;i<2;i++) {
    const ring=document.createElementNS(ns,'circle');
    ring.setAttribute('r',String(22+i*10));
    ring.setAttribute('fill','none');
    ring.setAttribute('stroke',i?'#fff3b7':'#ffb64e');
    ring.setAttribute('stroke-width',i?'3':'5');
    group.append(ring);
    const animation=ring.animate([
      {transform:'scale(.55)',opacity:1},
      {transform:reduced?'scale(1)':'scale(2.5)',opacity:0}
    ],{duration:360+i*80,easing:'ease-out'});
    if (i===1) animation.onfinish=()=>group.remove();
  }
  if (reduced) return;
  for (let i=0;i<14;i++) {
    const angle=i*Math.PI*2/14, distance=58+(i%3)*13;
    const grain=document.createElementNS(ns,'ellipse');
    grain.setAttribute('rx',i%2?'4':'6');
    grain.setAttribute('ry',i%2?'2':'2.5');
    grain.setAttribute('fill',i%3?'#ffe5a1':'#fff7d5');
    group.append(grain);
    grain.animate([
      {transform:'translate(0,0) rotate(0deg)',opacity:1},
      {transform:'translate('+(Math.cos(angle)*distance)+'px,'+(Math.sin(angle)*distance*.72)+'px) rotate('+(i*57)+'deg)',opacity:0}
    ],{duration:360,easing:'ease-out'});
  }
}
