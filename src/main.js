import { initialState, record, SETTINGS } from './game.js';
import { Sound } from './audio.js';
import { sceneMarkup, drawPlate, expression, heatFace } from './scene.js';
import { railPlateMarkup, railHand, railFlight, railBurst, shrinkGiant, railCombo } from './rail-scene.js';
import { RAIL, makeRailPhrase, railX, nearestNote, railBpm, giantWindow } from './rail.js';

const $=id=>document.getElementById(id);
const sound=new Sound();
$('scene').innerHTML=sceneMarkup();
const stage=$('stage'), overlay=$('overlay'), dialog=$('dialog');
const ns='http://www.w3.org/2000/svg';
let mode='title', state=initialState(), plates=[], events=[];
let origin=0, frozen=0, nextBeat=0, beatIndex=0, nextPhrase=0;
let lastInput=-Infinity, reactionUntil=-Infinity, motionTimer, previousFocus=null;
const now=()=>performance.now()/1000;
const elapsed=()=>mode==='playing'?now()-origin:frozen;

function fitScene() {
  const svg=$('scene').querySelector('svg');
  const mobile=matchMedia('(max-width: 540px)').matches;
  svg.setAttribute('viewBox',mode==='title' && mobile?'270 0 660 680':'0 0 1200 680');
}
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
function clearRail() {
  $('rail-plates').innerHTML='';
  $('rail-flight').innerHTML='';
  $('rail-effects').innerHTML='';
  plates=[];
}
function title() {
  mode='title'; sound.stop(); clearRail(); events=[];
  stage.className='stage';
  $('title').hidden=false; $('hud').hidden=true;
  $('feedback').className='feedback';
  heatFace(0); expression(0); drawPlate([{type:0},{type:1}]);
  closeDialog(); fitScene(); $('start').focus();
}
function hud() {
  $('score').textContent=String(state.score).padStart(6,'0');
  $('eaten').textContent=state.eaten;
  $('anger-fill').style.width=state.anger+'%';
  $('temper-meter').setAttribute('aria-valuenow',String(state.anger));
  $('temper-meter').classList.toggle('full',state.anger>=SETTINGS.maxAnger);
}
function flash(result) {
  const el=$('feedback');
  el.textContent=result; el.className='feedback'+(result==='MISS'?' miss':'');
  void el.offsetWidth; el.classList.add('show');
}
function finish() {
  frozen=elapsed(); mode='over'; sound.stop(); sound.effect('anger'); heatFace(1);
  showDialog('<small>END OF SERVICE</small><h2>GAME OVER</h2><p>“The chef’s temper is full!”</p><div class="results">'+
    [['Total Score',state.score],['Highest Combo',state.best],['Perfect',state.perfect],['Good',state.good],['Miss',state.miss],['Sushi Eaten',state.eaten],['Wasabi Avoided',state.avoided]].map(([label,value])=>'<div>'+label+' <strong>'+value+'</strong></div>').join('')+
    '</div><div class="actions"><button class="primary" id="retry">RETRY</button><button class="secondary" id="back">TITLE</button></div>');
  $('retry').onclick=start; $('back').onclick=title;
}
function score(result,wasabi=false) {
  if (mode!=='playing') return;
  record(state,result,wasabi);
  flash(result); sound.effect(result); hud();
  if (result!=='MISS') railCombo(state.combo);
  if (result==='MISS') {
    reactionUntil=elapsed()+1.5;
    stage.classList.add('angry');
    clearTimeout(motionTimer);
    motionTimer=setTimeout(()=>stage.classList.remove('angry'),280);
  }
  if (state.over) finish();
}
function updateSoundButton(ready) {
  $('sound').setAttribute('aria-pressed',String(sound.enabled));
  $('sound').querySelector('span').textContent=!sound.enabled?'SOUND OFF':ready?'SOUND ON':'RETRY SOUND';
}
async function start() {
  if (mode==='loading') return;
  closeDialog(); mode='loading';
  const ready=await sound.init();
  updateSoundButton(ready);
  sound.stop(); clearRail(); events=[];
  state=initialState(); frozen=0; nextBeat=.15; beatIndex=0; nextPhrase=nextBeat;
  lastInput=-Infinity; reactionUntil=-Infinity;
  stage.className='stage playing';
  $('title').hidden=true; $('hud').hidden=false;
  $('feedback').className='feedback';
  heatFace(0); hud(); fitScene();
  origin=now(); mode='playing';
}
function schedulePlates(t) {
  for (const plate of plates) if (plate.spawn>=t) sound.effect('serve',plate.spawn-t);
}
async function resume() {
  const ready=await sound.init();
  updateSoundButton(ready);
  if (mode!=='paused') return;
  origin=now()-frozen; mode='playing'; closeDialog();
  for (const event of events) sound.beat(event.index,event.time-frozen,event.length);
  schedulePlates(frozen);
}
function pause() {
  if (mode==='playing') {
    frozen=elapsed(); mode='paused'; sound.stop();
    showDialog('<small>TAKE A BREATH</small><h2>PAUSED</h2><div class="actions"><button class="primary" id="resume">RESUME</button><button class="secondary" id="quit">TITLE</button></div>');
    $('resume').onclick=resume; $('quit').onclick=title;
  } else if (mode==='paused') resume();
}
function how() {
  showDialog('<small>COUNTER GUIDE</small><h2>HOW TO PLAY</h2><ul><li>Watch the plates travel from the chef on the right toward the gold circle.</li><li>As each sushi crosses the circle, press SPACE or left click to eat it.</li><li>Let wasabi pass through the circle without pressing anything.</li><li>For giant sushi, tap repeatedly as it crosses the circle until the × count reaches zero.</li><li>When the chef’s temper reaches 100%, the game ends. Accurate hits reduce it. ESC pauses the game.</li></ul><button class="primary" id="close">GOT IT</button>');
  $('close').onclick=closeDialog;
}
function addPlate(plate) {
  const group=document.createElementNS(ns,'g');
  group.innerHTML=railPlateMarkup(plate);
  $('rail-plates').append(group);
  plate.element=group; plate.visible=true;
  stage.classList.remove('rail-place');
  void stage.offsetWidth;
  stage.classList.add('rail-place');
  group.firstElementChild?.animate([
    {transform:'translate(0,-30px)',opacity:.45},
    {transform:'translate(0,0)',opacity:1}
  ],{duration:180,easing:'ease-in'});
}
function process(t) {
  while (events.length && events[0].time<=t && mode==='playing') {
    const event=events.shift();
    if (event.time+1e-7>=nextPhrase) {
      const phrase=makeRailPhrase(event.time,event.length,event.time,state.eaten);
      plates.push(...phrase.plates);
      nextPhrase=phrase.next;
      // Schedule the first tap now and the remaining plate taps in advance.
      for (const plate of phrase.plates) sound.effect('serve',Math.max(0,plate.spawn-t));
    }
  }
  for (const plate of plates) {
    if (mode!=='playing' || t<plate.spawn) continue;
    if (!plate.visible) addPlate(plate);
    plate.element.setAttribute('transform','translate('+railX(plate,t)+' '+RAIL.y+')');
    for (let i=0;i<plate.notes.length;i++) {
      const note=plate.notes[i];
      if (note.status==='pending' && t-note.target>goodWindow(plate)) {
        if (note.kind==='wasabi') {
          note.status='passed';
          state.avoided++;
        } else {
          note.status='missed';
          if (!plate.missed) { plate.missed=true; score('MISS'); }
        }
      }
    }
  }
  plates=plates.filter(plate=>{
    if (plate.visible && railX(plate,t)<-200) { plate.element.remove(); return false; }
    return true;
  });
  if (mode==='playing') heatFace(Math.max(0,Math.min(1,(reactionUntil-t)/.5)));
}
function goodWindow(plate) {
  if (plate.notes[0].kind==='giant') return giantWindow(plate.beat);
  return SETTINGS.good*Math.min(1,plate.beat/(60/88));
}
function frame() {
  if (mode==='playing') {
    const t=elapsed();
    while (nextBeat<t+.12) {
      const length=60/railBpm(state.eaten);
      events.push({time:nextBeat,index:beatIndex,length});
      sound.beat(beatIndex,nextBeat-t,length);
      nextBeat+=length; beatIndex++;
    }
    process(t);
    $('rail-tread').setAttribute('patternTransform','translate('+(-t*90%36)+' 0)');
  }
  requestAnimationFrame(frame);
}
function act() {
  if (mode!=='playing') return;
  const t=elapsed();
  const candidate=nearestNote(plates,t);
  const giantTap=candidate?.note.kind==='giant' && Math.abs(candidate.delta)<=goodWindow(candidate.plate);
  if (t-lastInput<(giantTap ? .065 : SETTINGS.inputGap)) return;
  lastInput=t; process(t);
  if (mode!=='playing') return;
  railHand();
  const hit=nearestNote(plates,t);
  if (!hit || Math.abs(hit.delta)>goodWindow(hit.plate)) {
    sound.effect('bite'); score('MISS'); return;
  }
  const {plate,note,index,delta}=hit;
  if (note.kind==='wasabi') {
    // The wasabi remains visible on the moving plate.
    note.status='failed';
    sound.effect('bite'); plate.missed=true; score('MISS'); return;
  }
  const element=plate.element?.querySelector('[data-note="'+index+'"]');
  if (note.kind==='giant') {
    note.hits++;
    if (note.hits>=note.required) {
      note.status='taken';
      element?.setAttribute('visibility','hidden');
    } else if (element) shrinkGiant(element,note);
  } else {
    note.status='taken';
    element?.setAttribute('visibility','hidden');
  }
  stage.classList.remove('rail-hit'); void stage.offsetWidth; stage.classList.add('rail-hit');
  railFlight(note);
  const centered=Math.abs(delta)<=Math.min(.045,plate.beat*.07);
  if (centered) railBurst();
  else if (note.kind==='giant') railBurst(true);
  sound.effect('echo'); sound.effect('bite',.045);
  score(centered?'PERFECT':'GOOD');
}
$('start').onclick=start; $('how').onclick=how;
stage.addEventListener('pointerdown',e=>{
  if (mode!=='playing' || e.target.closest('button') || e.button!==0) return;
  e.preventDefault(); act();
});
$('sound').onclick=async()=>{
  if (sound.enabled && sound.ctx?.state==='running') {
    sound.enabled=false; sound.stop(); updateSoundButton(false); return;
  }
  sound.enabled=true; sound.stop();
  const ready=await sound.init(); updateSoundButton(ready);
  if (ready && mode==='playing') {
    const t=elapsed();
    for (const event of events) sound.beat(event.index,event.time-t,event.length);
    schedulePlates(t);
  }
};
window.addEventListener('keydown',e=>{
  if (e.code==='Space' && mode==='title' && overlay.hidden && document.activeElement===document.body) {
    e.preventDefault(); if (!e.repeat) start(); return;
  }
  if (e.code==='Space' && mode==='playing') {
    e.preventDefault(); if (!e.repeat) act();
  }
  if (e.code==='Escape' && !e.repeat) {
    if (mode==='playing' || mode==='paused') pause();
    else if (!overlay.hidden && mode==='title') closeDialog();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden && mode==='playing') pause();});
window.addEventListener('resize',fitScene);
drawPlate([{type:0},{type:1}]); fitScene(); requestAnimationFrame(frame);
