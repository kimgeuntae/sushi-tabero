import test from 'node:test';
import assert from 'node:assert/strict';
import { Sound } from '../src/audio.js';
import { rhythmOffsets } from '../src/game.js';
import { RAIL, makeRailPhrase, railX, noteOffset, nearestNote } from '../src/rail.js';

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

test('rail pieces cross the target in order and consumed pieces are skipped',()=>{
  const phrase=makeRailPhrase(10,60/88,25,8,()=>.1);
  const plate=phrase.plates[0];
  assert.deepEqual(plate.notes.map(n=>n.kind),['sushi','wasabi','sushi']);
  for (let i=0;i<plate.notes.length;i++) {
    const note=plate.notes[i];
    assert.ok(Math.abs(railX(plate,note.target)+noteOffset(i,plate.notes.length)-RAIL.target)<1e-8);
    assert.equal(nearestNote(phrase.plates,note.target).note,note);
    note.status='taken';
  }
  assert.equal(nearestNote([plate],plate.first),null);
});
