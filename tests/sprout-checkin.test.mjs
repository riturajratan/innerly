import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkinPanel,companionProgress} from '../dist/sprout-checkin.mjs';
import {languages} from '../dist/languages.mjs';
import {summaryMarkup} from '../dist/report-preview-gate.mjs';

test('the same progress produces the same comic for every response value',()=>{
 for(let index=0;index<36;index++){
  const state=value=>companionProgress(Object.freeze(Array.from({length:36},(_,i)=>i<=index?value:null)),index);
  const progress=state(0);
  assert.equal(progress.step,index===35?6:Math.floor(index/6));
  assert.equal(progress.answered.filter(Boolean).length,index%6+1);
  for(const value of [1,2,3,4])assert.deepEqual(state(value),progress);
 }
});

test('review jumps use the actual six answers and takeoff waits for all 36',()=>{
 const draft=Array(36).fill(3);
 draft[1]=draft[3]=draft[13]=null;
 assert.deepEqual(companionProgress(draft,13),{step:2,answered:[true,false,true,true,true,true]});
 assert.deepEqual(companionProgress(draft,0).answered,[true,false,true,false,true,true]);
 assert.equal(companionProgress(draft,35).step,5);
 assert.equal(companionProgress(Array(36).fill(4),35).step,6);
});

test('every language has six folding scenes, a takeoff cue and a free summary ending',()=>{
 for(const {code} of languages){
  const lines=new Set();
  for(let step=0;step<8;step++){
   const html=checkinPanel(step,code,{questions:true});
   const line=html.match(/class="sprout-bubble">([^<]+)</)[1];
   assert.doesNotMatch(html,/undefined|NaN/);
   assert.match(html,/class="sprout-replay"/);
   assert.equal(html.includes('class="checkin-stars"'),step<6);
   if(code!=='en')assert.ok(!checkinPanel(step,'en').includes('>'+line+'<'),code);
   lines.add(line);
  }
  assert.equal(lines.size,8,code);
  const summary=summaryMarkup({answers:Array(36).fill(2),createdAt:'2026-12-01'},code);
  assert.match(summary,/data-fold="7"/);
  assert.equal((summary.match(/class="map-key /g)||[]).length,3);
  assert.doesNotMatch(summary,/data-report-answers|data-consolidated-report/);
 }
});
