import test from 'node:test';
import assert from 'node:assert/strict';
import { Sound } from '../src/audio.js';
import { bpmAt, rhythmOffsets } from '../src/game.js';

test('rhythm phrases preserve the spacing of the chef cues',()=>{
  assert.deepEqual(rhythmOffsets(3,0),[0,1,2]);
  assert.deepEqual(rhythmOffsets(3,2,()=>.5),[0,.5,1.5]);
  assert.deepEqual(rhythmOffsets(2,2,()=>.9),[0,2]);
});

test('sound defaults on and schedules music and effects when the audio context runs',async()=>{
  const previous=globalThis.window;
  const scheduled=[];
  const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
  const node=()=>({gain:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),
    connect(){},disconnect(){},start(t){scheduled.push(t);},stop(){}});
  class AudioContext {
    state='suspended'; currentTime=5; sampleRate=1000; destination={};
    async resume(){this.state='running';}
    createGain(){return node();}
    createDynamicsCompressor(){return node();}
    createOscillator(){return node();}
    createBufferSource(){return node();}
    createBiquadFilter(){return node();}
    createBuffer(_channels,n){return {getChannelData:()=>new Float32Array(n)};}
  }
  globalThis.window={AudioContext};
  try {
    const sound=new Sound();
    assert.equal(sound.enabled,true);
    assert.equal(await sound.init(),true);
    sound.beat(0,.1,60/88);
    const musicCount=scheduled.length;
    assert.ok(musicCount>=5);
    sound.effect('serve',.5);
    sound.effect('bite');
    sound.effect('flick');
    sound.effect('toss');
    assert.ok(scheduled.length>musicCount);
    assert.ok(scheduled.includes(5.5));
    sound.enabled=false;
    const mutedCount=scheduled.length;
    sound.beat(1,0);
    sound.effect('serve');
    assert.equal(scheduled.length,mutedCount);
    sound.stop();
  } finally { globalThis.window=previous; }
});

test('mixed plate supports flick then eat, and throwing sushi reddens the chef',async()=>{
  let time=0, frame, randomIndex=0;
  const effects=[], listeners={}, elements=new Map(), motions=[], timers=new Map();
  let timerId=0;
  const original={window:globalThis.window,document:globalThis.document,performance:globalThis.performance,
    requestAnimationFrame:globalThis.requestAnimationFrame,matchMedia:globalThis.matchMedia,
    setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout,random:Math.random,
    init:Sound.prototype.init,beat:Sound.prototype.beat,effect:Sound.prototype.effect,stop:Sound.prototype.stop};
  class Element {
    constructor(){this.className='';this.style={setProperty(){}};this.children=[];this.hidden=false;this.isConnected=true;}
    get classList(){
      const el=this;
      const read=()=>new Set(el.className.split(/\s+/).filter(Boolean));
      const write=s=>{el.className=[...s].join(' ');};
      return {add(...names){const s=read();names.forEach(n=>s.add(n));write(s);},
        remove(...names){const s=read();names.forEach(n=>s.delete(n));write(s);},
        contains(n){return read().has(n);},toggle(n,on){on?this.add(n):this.remove(n);}};
    }
    set innerHTML(value){this.html=value;if(this.id==='beat-track')this.children=Array.from({length:4},()=>new Element());}
    get innerHTML(){return this.html||'';}
    querySelector(){return get('svg');}
    addEventListener(name,fn){listeners[this.id+':'+name]=fn;}
    append(){}
    setAttribute(){}
    remove(){}
    focus(){}
    animate(frames){motions.push(frames);return {cancel(){}};}
  }
  function get(id){
    if(!elements.has(id)){const el=new Element();el.id=id;elements.set(id,el);}
    return elements.get(id);
  }
  const document={body:get('body'),activeElement:get('body'),getElementById:get,
    querySelector:get,createElementNS:()=>new Element(),addEventListener(){}};
  const window={addEventListener(name,fn){listeners[name]=fn;}};
  globalThis.window=window;globalThis.document=document;
  Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>time*1000}});
  globalThis.requestAnimationFrame=fn=>{frame=fn;};
  globalThis.matchMedia=()=>({matches:false});
  globalThis.setTimeout=(fn,ms)=>{const id=++timerId;timers.set(id,{fn,at:time+ms/1000});return id;};
  globalThis.clearTimeout=id=>timers.delete(id);
  function advance(){
    time+=1/120;
    for(const [id,timer] of [...timers]){
      if(timer.at<=time){timers.delete(id);timer.fn();}
    }
    frame();
  }
  Math.random=()=>time<20?.9:[.9,.9,.1,.1,.2,.9][randomIndex++%6];
  Sound.prototype.init=async()=>true;
  Sound.prototype.beat=()=>{};
  Sound.prototype.effect=(kind,delay=0)=>effects.push({kind,at:time+delay});
  Sound.prototype.stop=()=>{};
  const key=code=>listeners.keydown({code,repeat:false,preventDefault(){}});
  try {
    await import('../src/main.js?session-qa');
    await get('start').onclick();
    let targets=[], index=0, phraseMixed=false, mixed=false, flickThenEat=false, thrown=false, throwThenEat=false;
    let lastEffects=0;
    for(let tick=1;tick<5200 && !(flickThenEat && throwThenEat);tick++){
      time=tick/120;
      frame();
      const fresh=effects.slice(lastEffects).filter(e=>e.kind==='serve');
      lastEffects=effects.length;
      if(fresh.length){
        const beat=60/bpmAt(time);
        targets=fresh.map(e=>e.at+4*beat);
        index=0; phraseMixed=false;
      }
      if(index>=targets.length || time<targets[index] || !get('stage').classList.contains('responding')) continue;
      const hasWasabi=get('#pieces').innerHTML.includes('href="#wasabi"');
      if(index===0) phraseMixed=hasWasabi;
      mixed ||= phraseMixed;
      const stage=get('stage');
      if(phraseMixed && index===1){
        key('KeyX');
        assert.ok(stage.classList.contains('flick'));
        assert.ok(!stage.classList.contains('eat'));
      } else if(phraseMixed && index===2 && !flickThenEat){
        key('Space');
        assert.ok(stage.classList.contains('eat'));
        assert.ok(!stage.classList.contains('flick'));
        flickThenEat=true;
      } else if(flickThenEat && !thrown && index===0){
        key('KeyX');
        assert.ok(stage.classList.contains('toss'));
        assert.ok(!stage.classList.contains('eat'));
        assert.equal(get('.heat-face').style.opacity,'0.55');
        thrown=true;
      } else {
        key('Space');
        if(thrown){assert.ok(stage.classList.contains('eat'));throwThenEat=true;}
      }
      index++;
    }
    assert.ok(mixed && flickThenEat,'wasabi must be followed by a working bite');
    assert.ok(thrown && throwThenEat,'throw must redden the chef and allow the next bite');
    assert.ok(motions.some(frames=>frames.length===3 && String(frames[2].transform).includes('480deg')));
    assert.ok(effects.some(e=>e.kind==='toss'));
    key('Escape');
    assert.ok(get('dialog').innerHTML.includes('PAUSED'));
    const pausedTime=time;
    for(let i=0;i<120;i++) advance();
    await get('resume').onclick();
    assert.ok(time>pausedTime);
    assert.ok(get('stage').classList.contains('playing'));
    let sawStrike=false;
    for(let i=0;i<1100;i++){
      advance();
      if(get('stage').classList.contains('strike')) {sawStrike=true;break;}
    }
    assert.ok(sawStrike,'an unanswered phrase should trigger the chef strike');
    for(let i=0;i<130;i++) advance();
    if(!get('dialog').innerHTML.includes('GAME OVER')){
      for(let i=0;i<3;i++){key('KeyX');for(let j=0;j<15;j++)advance();}
    }
    assert.ok(get('dialog').innerHTML.includes('GAME OVER'));
    await get('retry').onclick();
    assert.equal(get('score').textContent,'000000');
    assert.equal(get('combo').textContent,0);
    assert.ok(get('stage').classList.contains('playing'));

  } finally {
    for(const key of ['window','document','requestAnimationFrame','matchMedia','setTimeout','clearTimeout']){
      if(original[key]===undefined) delete globalThis[key]; else globalThis[key]=original[key];
    }
    Object.defineProperty(globalThis,'performance',{configurable:true,value:original.performance});
    Math.random=original.random;
    Object.assign(Sound.prototype,{init:original.init,beat:original.beat,effect:original.effect,stop:original.stop});
  }
});
