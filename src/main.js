import { initialState, record, judge, makePattern, bpmAt, SETTINGS, rhythmOffsets } from './game.js';
import { Sound } from './audio.js';
import { sceneMarkup, drawPlate, expression, animateBite, animateService, heatFace } from './scene.js';

const $=id=>document.getElementById(id);
const sound=new Sound();
$('scene').innerHTML=sceneMarkup();
const stage=$('stage'), overlay=$('overlay'), dialog=$('dialog');
let mode='title', state=initialState(), pattern=null;
let activeSince=0, cursor=0, nextServeAt=0, strikeTimer, reactionUntil=-Infinity;
let origin=0, frozen=0, nextBeat=0, beatIndex=0, events=[], lastBeat=-1, lastInput=-Infinity, lastBeatTime=0, beatLength=60/88;
let motionTimer, previousFocus=null, serviceAnimations=[];
const now=()=>performance.now()/1000;
const elapsed=()=>mode==='playing'?now()-origin:frozen;
$('beat-track').innerHTML=Array.from({length:4},()=>'<i></i>').join('');

function showDialog(html) {
  previousFocus=document.activeElement;
  dialog.innerHTML=html;
  overlay.hidden=false;
  dialog.querySelector('button')?.focus();
}
function closeDialog() {
  overlay.hidden=true;
  if (previousFocus?.isConnected) previousFocus.focus();
}
function resetScene() {
  stage.className='stage';
  $('title').hidden=false; $('hud').hidden=true; $('rhythm').hidden=true; $('tap').hidden=true; $('flick-tap').hidden=true;
  $('feedback').className='feedback';
  cancelService();
  $('plate-position').style.visibility='visible';
  heatFace(0);
  drawPlate([{type:0},{type:1}],false); expression(0);
}
function title() {
  mode='title'; frozen=0; events=[]; sound.stop(); cancelService(); closeDialog(); resetScene();
  $('start').focus();
}
function updateHud() {
  $('score').textContent=String(state.score).padStart(6,'0');
  $('combo').textContent=state.combo;
  $('anger-fill').style.width=state.anger+'%';
  expression(state.anger>=65?3:state.anger>=25?2:pattern?.pieces.length?1:0);
}
function flash(result) {
  const el=$('feedback');
  el.textContent=result; el.className='feedback'+(result==='MISS'?' miss':'');
  void el.offsetWidth; el.classList.add('show');
}
function finish() {
  frozen=elapsed(); mode='over'; sound.stop(); sound.effect('anger'); stage.classList.remove('eat','flick','toss'); stage.classList.add('angry'); expression(3);
  showDialog('<small>END OF SERVICE</small><h2>GAME OVER</h2><p>“The rhythm, please!”</p><div class="results">'+
    [['Total Score',state.score],['Highest Combo',state.best],['Perfect',state.perfect],['Good',state.good],['Miss',state.miss],['Sushi Eaten',state.eaten],['Wasabi Flicked',state.wasabi]].map(([label,value])=>'<div>'+label+' <strong>'+value+'</strong></div>').join('')+
    '</div><div class="actions"><button class="primary" id="retry">RETRY</button><button class="secondary" id="back">TITLE</button></div>');
  $('retry').onclick=start; $('back').onclick=title;
}
function score(result, spicy=false) {
  if (state.over) return;
  record(state,result,spicy);
  flash(result); sound.effect(result);
  if (result==='MISS') {
    stage.classList.add('angry');
    clearTimeout(motionTimer);
    motionTimer=setTimeout(()=>stage.classList.remove('angry'),280);
  }
  updateHud();
  if (state.over && mode!=='striking') finish();
}
async function start() {
  if (mode==='loading') return;
  closeDialog();
  mode='loading';
  const audioReady=await sound.init();
  updateSoundButton(audioReady);
  state=initialState(); pattern=null; cursor=0; activeSince=0; nextServeAt=0; frozen=0;
  clearTimeout(strikeTimer); cancelService(); reactionUntil=-Infinity; heatFace(0);
  nextBeat=.15; beatIndex=0; events=[]; lastBeat=-1; lastInput=-Infinity; lastBeatTime=0; beatLength=60/88;
  stage.className='stage playing';
  $('title').hidden=true; $('hud').hidden=false; $('rhythm').hidden=false; $('tap').hidden=false; $('flick-tap').hidden=false;
  drawPlate([]); $('plate-position').style.visibility='hidden'; updateHud();
  origin=now(); mode='playing';
}
function pause() {
  if (mode==='playing') {
    frozen=elapsed(); mode='paused'; sound.stop(); cancelService();
    showDialog('<small>TAKE A BREATH</small><h2>PAUSED</h2><div class="actions"><button class="primary" id="resume">RESUME</button><button class="secondary" id="quit">TITLE</button></div>');
    $('resume').onclick=resume; $('quit').onclick=title;
  } else if (mode==='paused') resume();
}
async function resume() {
  const ready=await sound.init();
  updateSoundButton(ready);
  if (mode!=='paused') return;
  origin=now()-frozen; mode='playing'; closeDialog();
  for (const event of events) sound.beat(event.index,event.time-frozen,event.length);
  schedulePlacements(frozen);
}
function how() {
  showDialog('<small>COUNTER GUIDE</small><h2>HOW TO PLAY</h2><ul><li>Watch the chef place the plate and each piece. Repeat the same rhythm one bar after the first piece with SPACE or left click.</li><li>Press X or right click to flick plain wasabi away. Using either on sushi throws it and upsets the chef.</li><li>Act on the beat for a PERFECT or GOOD. The response gives you one second of calm, then the chef grows impatient. At three seconds the chef strikes.</li><li>Leave empty plates alone. Three misses end the service. ESC pauses the game.</li></ul><button class="primary" id="close">GOT IT</button>');
  $('close').onclick=closeDialog;
}
function reactionHeat(t) {
  return Math.max(0,Math.min(1,(reactionUntil-t)/.5));
}
function playMotion(motion) {
  // Only one hand animation may control the hand at a time.
  stage.classList.remove('eat','flick','toss');
  void stage.offsetWidth;
  stage.classList.add(motion);
}
function resolvePlate(t) {
  pattern=null; cursor=0; nextServeAt=t+.3;
  stage.classList.remove('responding');
  $('plate-position').style.visibility='hidden';
  heatFace(reactionHeat(t));
}
function strike() {
  if (mode!=='playing') return;
  frozen=elapsed(); mode='striking'; sound.stop(); cancelService();
  resolvePlate(frozen); drawPlate([]);
  stage.classList.add('strike'); heatFace(1);
  sound.effect('anger'); score('MISS'); heatFace(1);
  strikeTimer=setTimeout(()=>{
    stage.classList.remove('strike');
    if (state.over) { finish(); return; }
    heatFace(0);
    origin=now()-frozen; mode='playing';
    for (const event of events) sound.beat(event.index,event.time-frozen,event.length);
  },950);
}
function cancelService() {
  for (const animation of serviceAnimations) animation.cancel();
  serviceAnimations=[];
}
function schedulePlacements(t) {
  if (!pattern) return;
  if (pattern.plateSoundAt>=t) sound.effect('plate',pattern.plateSoundAt-t);
  if (pattern.fake) return;
  for (let i=0;i<pattern.placeTimes.length;i++) {
    const at=pattern.placeTimes[i];
    if (at>=t) {
      sound.effect('serve',at-t);
      const animation=animateService(i,pattern.pieces.length,at-t,pattern.beat);
      if (animation) serviceAnimations.push(animation);
    }
  }
}
function beginPhrase(event) {
  cancelService();
  pattern=makePattern(event.time);
  cursor=0;
  activeSince=event.time;
  const length=event.length;
  pattern.beat=length;
  pattern.plateSoundAt=event.time+.22;
  const offsets=pattern.fake?[]:rhythmOffsets(pattern.pieces.length,Math.floor(event.time/20));
  // The plate lands first. The first sushi follows one beat later.
  pattern.placeTimes=offsets.map(offset=>event.time+(1+offset)*length);
  pattern.responseStart=pattern.fake?event.time+4*length:pattern.placeTimes[0]+4*length;
  pattern.targets=pattern.placeTimes.map(at=>at+4*length);
  pattern.shown=0;
  pattern.responding=false;
  $('plate-position').style.visibility='visible';
  stage.classList.remove('plate-arrive','responding');
  void stage.offsetWidth;
  stage.classList.add('plate-arrive');
  drawPlate([],pattern.fake);
  schedulePlacements(elapsed());
  updateHud();
}
function process(t) {
  heatFace(reactionHeat(t));
  while (events.length && events[0].time<=t && mode==='playing') {
    const event=events.shift();
    lastBeat=event.index; lastBeatTime=event.time; beatLength=event.length;
    [...$('beat-track').children].forEach((el,i)=>el.classList.toggle('active',i===lastBeat%4));
    $('tempo').textContent=Math.round(60/event.length)+' BPM';
    if (!pattern && event.time>=nextServeAt) beginPhrase(event);
  }
  if (!pattern || mode!=='playing') return;
  if (pattern.fake) {
    if (t>=pattern.responseStart) resolvePlate(t);
    return;
  }
  let shown=0;
  while (shown<pattern.placeTimes.length && pattern.placeTimes[shown]<=t) shown++;
  const responding=t>=pattern.responseStart-SETTINGS.perfect*Math.min(1,(pattern.responseStart-activeSince)/4/(60/88));
  if (shown!==pattern.shown || responding!==pattern.responding) {
    pattern.shown=shown;
    pattern.responding=responding;
    stage.classList.toggle('responding',responding);
    drawPlate(pattern.pieces.map((p,i)=>i<shown && i>=cursor?p:null),false,responding?cursor:-1);
  }
  if (!responding) return;
  const age=t-pattern.responseStart;
  heatFace(Math.max(reactionHeat(t),Math.max(0,Math.min(1,(age-1)/2))));
  if (age>=3) strike();
}
function frame() {
  if (mode==='playing') {
    const t=elapsed();
    while (nextBeat<t+.12) {
      const length=60/bpmAt(nextBeat);
      events.push({time:nextBeat,index:beatIndex,length});
      sound.beat(beatIndex,nextBeat-t,length);
      nextBeat+=length; beatIndex++;
    }
    process(t);
    const phase=Math.max(0,Math.min(1,(t-lastBeatTime)/beatLength));
    $('beat-track').style.setProperty('--phase',phase);
    const item=pattern?.pieces[cursor];
    $('cue').textContent=pattern?.fake?'EMPTY PLATE':!pattern || !pattern.responding?'':!item?'':item.kind==='wasabi'?'X / RIGHT · FLICK':'SPACE / LEFT · EAT';
  }
  requestAnimationFrame(frame);
}
function act(flick=false) {
  if (mode!=='playing') return;
  const t=elapsed();
  if (t-lastInput<SETTINGS.inputGap) return;
  lastInput=t;
  process(t);
  if (mode!=='playing') return;
  const item=pattern?.pieces[cursor];
  if (!pattern || pattern.fake || !pattern.responding || !item) {
    playMotion(flick?'flick':'eat');
    sound.effect(flick?'flick':'bite');
    score('MISS');
    return;
  }
  const throwing=flick && item.kind==='sushi';
  if (!throwing && (item.kind==='wasabi')!==flick) {
    playMotion(flick?'flick':'eat');
    sound.effect(flick?'flick':'bite');
    score('MISS');
    return;
  }
  if (throwing) {
    animateBite(item,cursor,pattern.pieces.length,false,true);
    sound.effect('toss');
    playMotion('toss');
    reactionUntil=t+1.5;
    score('MISS');
    heatFace(1);
  } else {
    const result=judge(t-pattern.targets[cursor],(pattern.responseStart-activeSince)/4);
    animateBite(item,cursor,pattern.pieces.length,flick);
    sound.effect(flick?'flick':'echo');
    if (!flick) sound.effect('bite',.045);
    playMotion(flick?'flick':'eat');
    score(result,flick);
  }
  if (mode!=='playing') return;
  cursor++;
  if (cursor>=pattern.pieces.length) {
    drawPlate([]);
    resolvePlate(t);
  } else {
    drawPlate(pattern.pieces.map((p,i)=>i<cursor?null:p),false,cursor);
  }
}
function updateSoundButton(ready) {
  $('sound').setAttribute('aria-pressed',String(sound.enabled));
  $('sound').querySelector('span').textContent=!sound.enabled?'SOUND OFF':ready?'SOUND ON':'RETRY SOUND';
}
$('start').onclick=start; $('how').onclick=how;
$('tap').onclick=()=>act();
$('flick-tap').onclick=()=>act(true);
stage.addEventListener('pointerdown',e=>{
  if (mode!=='playing' || e.target.closest('button') || ![0,2].includes(e.button)) return;
  e.preventDefault(); act(e.button===2);
});
stage.addEventListener('contextmenu',e=>{if (mode==='playing') e.preventDefault();});
$('sound').onclick=async()=>{
  if (sound.enabled && sound.ctx?.state==='running') {
    sound.enabled=false;
    sound.stop();
    updateSoundButton(false);
    return;
  }
  sound.enabled=true;
  sound.stop();
  const ready=await sound.init();
  updateSoundButton(ready);
  if (ready && mode==='playing') {
    cancelService();
    for (const event of events) sound.beat(event.index,event.time-elapsed(),event.length);
    schedulePlacements(elapsed());
  }
};
window.addEventListener('keydown',e=>{
  if (e.code==='Space' && mode==='title' && overlay.hidden && document.activeElement===document.body) {
    e.preventDefault(); if (!e.repeat) start(); return;
  }
  if (e.code==='Space' && (mode==='playing' || mode==='paused')) {
    e.preventDefault(); if (!e.repeat && mode==='playing') act();
  }
  if (e.code==='KeyX' && mode==='playing' && !e.repeat) { e.preventDefault(); act(true); }
  if (e.code==='Escape' && !e.repeat) {
    if (mode==='playing' || mode==='paused') pause();
    else if (!overlay.hidden && mode==='title') closeDialog();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden && mode==='playing') pause();});
function fitScene() {
  const svg=$('scene').querySelector('svg');
  svg.setAttribute('viewBox',matchMedia('(max-width: 540px)').matches?'270 0 660 680':'0 0 1200 680');
}
window.addEventListener('resize',fitScene);
fitScene(); resetScene(); requestAnimationFrame(frame);
