import { initialState, record, judge, makePattern, bpmAt, SETTINGS } from './game.js';
import { Sound } from './audio.js';
import { sceneMarkup, drawPlate, expression, animateBite } from './scene.js';

const $=id=>document.getElementById(id);
const sound=new Sound();
$('scene').innerHTML=sceneMarkup();
const stage=$('stage'), overlay=$('overlay'), dialog=$('dialog');
let mode='title', state=initialState(), pattern=null, strictUntil=0;
let origin=0, frozen=0, nextBeat=0, beatIndex=0, events=[], lastBeat=-1, lastInput=-Infinity, lastBeatTime=0, beatLength=60/88;
let flashTimer, motionTimer, spiceTimer, previousFocus=null;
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
  $('title').hidden=false; $('hud').hidden=true; $('rhythm').hidden=true; $('tap').hidden=true;
  $('feedback').className='feedback';
  drawPlate([{type:0},{type:1}],false); expression(0);
}
function title() {
  mode='title'; frozen=0; events=[]; sound.stop(); closeDialog(); resetScene();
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
  frozen=elapsed(); mode='over'; sound.stop(); sound.effect('anger'); stage.classList.remove('eat','spicy'); stage.classList.add('angry'); expression(3);
  showDialog('<small>END OF SERVICE</small><h2>GAME OVER</h2><p>“The rhythm, please!”</p><div class="results">'+
    [['Total Score',state.score],['Highest Combo',state.best],['Perfect',state.perfect],['Good',state.good],['Miss',state.miss],['Sushi Eaten',state.eaten],['Wasabi Eaten',state.wasabi]].map(([label,value])=>'<div>'+label+' <strong>'+value+'</strong></div>').join('')+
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
  if (state.over) finish();
}
async function start() {
  if (mode==='loading') return;
  closeDialog();
  mode='loading';
  await sound.init();
  state=initialState(); pattern=null; strictUntil=0; frozen=0;
  nextBeat=.15; beatIndex=0; events=[]; lastBeat=-1; lastInput=-Infinity; lastBeatTime=0; beatLength=60/88;
  stage.className='stage playing';
  $('title').hidden=true; $('hud').hidden=false; $('rhythm').hidden=false; $('tap').hidden=false;
  drawPlate([]); updateHud();
  origin=now(); mode='playing';
}
function pause() {
  if (mode==='playing') {
    frozen=elapsed(); mode='paused'; sound.stop();
    showDialog('<small>TAKE A BREATH</small><h2>PAUSED</h2><div class="actions"><button class="primary" id="resume">RESUME</button><button class="secondary" id="quit">TITLE</button></div>');
    $('resume').onclick=resume; $('quit').onclick=title;
  } else if (mode==='paused') resume();
}
function resume() {
  origin=now()-frozen; mode='playing'; closeDialog();
  for (const event of events) sound.beat(event.index,event.time-frozen);
}
function how() {
  showDialog('<small>COUNTER GUIDE</small><h2>HOW TO PLAY</h2><ul><li>Watch the plate. Each sushi needs one SPACE press on a beat, starting on the beat after it arrives.</li><li>Eat in order, one piece per beat. PERFECT and GOOD build your combo.</li><li>Leave empty plates alone. Wasabi briefly tightens your timing window.</li><li>Three misses end the service. ESC pauses the game.</li></ul><button class="primary" id="close">GOT IT</button>');
  $('close').onclick=closeDialog;
}
function process(t) {
  while (events.length && events[0].time<=t && mode==='playing') {
    const event=events.shift();
    lastBeat=event.index; lastBeatTime=event.time; beatLength=event.length;
    [...$('beat-track').children].forEach((el,i)=>el.classList.toggle('active',i===lastBeat%4));
    $('tempo').textContent=Math.round(60/event.length)+' BPM';
    if (event.index%4===0) {
      // Use the actual following beat time even when tempo changes at a boundary.
      pattern=makePattern(event.time);
      pattern.targets=[];
      let target=event.time+event.length;
      for (let i=0;i<pattern.pieces.length;i++) {
        pattern.targets.push(target);
        target+=60/bpmAt(target);
      }
      drawPlate(pattern.pieces,pattern.fake);
      stage.classList.remove('serve'); void stage.offsetWidth; stage.classList.add('serve');
      sound.effect('serve'); updateHud();
    }
  }
  if (!pattern || mode!=='playing') return;
  const windowSize=SETTINGS.good*Math.min(1,beatLength/(60/88))*(t<strictUntil?.78:1);
  while (pattern.pieces.length && t>pattern.targets[0]+windowSize && mode==='playing') {
    pattern.pieces.shift(); pattern.targets.shift(); drawPlate(pattern.pieces);
    score('MISS');
  }
}
function frame() {
  if (mode==='playing') {
    const t=elapsed();
    while (nextBeat<t+.12) {
      const length=60/bpmAt(nextBeat);
      events.push({time:nextBeat,index:beatIndex,length});
      sound.beat(beatIndex,nextBeat-t);
      nextBeat+=length; beatIndex++;
    }
    process(t);
    const phase=Math.max(0,Math.min(1,(t-lastBeatTime)/beatLength));
    $('beat-track').style.setProperty('--phase',phase);
    const target=pattern?.targets[0];
    $('cue').textContent=pattern?.fake?'WAIT · FAKE':target===undefined?'LISTEN':Math.abs(t-target)<.09?'EAT!':'NEXT BEAT';
  }
  requestAnimationFrame(frame);
}
function eat() {
  if (mode!=='playing') return;
  const t=elapsed();
  if (t-lastInput<SETTINGS.inputGap) return;
  lastInput=t; process(t);
  if (mode!=='playing') return;
  if (!pattern || pattern.fake || !pattern.pieces.length) { score('MISS'); return; }
  const result=judge(t-pattern.targets[0],beatLength,t<strictUntil);
  if (result==='MISS') { score('MISS'); return; }
  const count=pattern.pieces.length;
  const piece=pattern.pieces.shift(); pattern.targets.shift(); animateBite(piece,count); sound.effect('bite'); drawPlate(pattern.pieces);
  stage.classList.remove('eat'); void stage.offsetWidth; stage.classList.add('eat');
  if (piece.spicy) {
    strictUntil=t+4; sound.effect('wasabi');
    stage.classList.add('spicy'); clearTimeout(spiceTimer);
    spiceTimer=setTimeout(()=>stage.classList.remove('spicy'),400);
  }
  score(result,piece.spicy);
}
$('start').onclick=start; $('how').onclick=how;
$('tap').onclick=eat;
$('sound').onclick=async()=>{
  sound.enabled=!sound.enabled;
  if (sound.enabled) await sound.init();
  $('sound').setAttribute('aria-pressed',String(sound.enabled));
  $('sound').querySelector('span').textContent='SOUND '+(sound.enabled?'ON':'OFF');
};
window.addEventListener('keydown',e=>{
  if (e.code==='Space' && mode==='title' && overlay.hidden && document.activeElement===document.body) {
    e.preventDefault(); if (!e.repeat) start(); return;
  }
  if (e.code==='Space' && (mode==='playing' || mode==='paused')) {
    e.preventDefault(); if (!e.repeat && mode==='playing') eat();
  }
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
