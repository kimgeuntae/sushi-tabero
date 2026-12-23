import test from 'node:test';
import assert from 'node:assert/strict';
import { SETTINGS, bpmAt, judge, initialState, record, makePattern } from '../src/game.js';

test('judgment windows include early and late inputs and scale with tempo',()=>{
  assert.equal(judge(0,60/88),'PERFECT');
  assert.equal(judge(-.08,60/88),'PERFECT');
  assert.equal(judge(.15,60/88),'GOOD');
  assert.equal(judge(.20,60/88),'MISS');
  assert.equal(judge(.08,60/152),'GOOD');
  assert.equal(judge(.07,60/88,true),'GOOD');
  assert.equal(judge(.16,60/88,true),'MISS');
});

test('successful bites score, build combo and track wasabi',()=>{
  const s=initialState();
  record(s,'PERFECT'); record(s,'GOOD',true);
  assert.equal(s.score,170);
  assert.equal(s.combo,2); assert.equal(s.best,2);
  assert.equal(s.eaten,1); assert.equal(s.wasabi,1);
  record(s,'MISS');
  assert.equal(s.combo,0); assert.equal(s.best,2); assert.equal(s.anger,35);
  record(s,'PERFECT'); assert.equal(s.anger,32);
});

test('full temper ends service and subsequent input cannot score',()=>{
  const s=initialState();
  for(let i=0;i<Math.ceil(SETTINGS.maxAnger/SETTINGS.angerPerMiss);i++) record(s,'MISS');
  assert.equal(s.over,true); assert.equal(s.anger,100);
  record(s,'PERFECT'); assert.equal(s.score,0); assert.equal(s.eaten,0);
  assert.equal(initialState().over,false);
});

test('tempo rises and is capped',()=>{
  assert.equal(bpmAt(0),88); assert.equal(bpmAt(20),96);
  assert.equal(bpmAt(1000),152);
});

test('patterns include early singles, later wasabi and empty plates',()=>{
  assert.equal(makePattern(0,()=>0).pieces.length,1);
  assert.deepEqual(makePattern(25,()=>0),{fake:true,pieces:[]});
  const p=makePattern(50,()=>.5);
  assert.equal(p.fake,false); assert.equal(p.pieces.length,3);
  const spicy=makePattern(25,(()=>{const values=[.9,.1,.1,.2];return ()=>values.shift()??.1;})());
  assert.equal(spicy.pieces[0].kind,'sushi');
  assert.equal(spicy.pieces[1].kind,'wasabi');
  assert.equal(spicy.pieces[2].kind,'sushi');
});
