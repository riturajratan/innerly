import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reflectionMapMarkup} from '../dist/reflection-map-view.mjs';
import {reportSnapshot,sampleProfiles} from '../dist/report-concept-view.mjs';
import {nextStepAction} from '../dist/next-step-copy.mjs';
const options={names:['Self-awareness','Thinking','Emotions','Decisions','Relationships','Resilience'],labels:{support:'Strengths',focus:'Room to grow',varies:'Sometimes'}};
const dots=html=>[...html.matchAll(/data-map-question="(\d+)" data-map-category="([a-z]+)"/g)].map(([,index,category])=>({index:Number(index),category}));

test('the map includes six accessible areas and represents every original response exactly once',()=>{
 for(const profile of Object.values(sampleProfiles)){
  const snapshot=reportSnapshot(profile.answers),html=reflectionMapMarkup(snapshot,options);
  assert.deepEqual(dots(html),snapshot.items.map(({index,category})=>({index,category})));
  assert.equal((html.match(/data-report-area="/g)||[]).length,6);
  assert.equal((html.match(/role="button"/g)||[]).length,6);
  assert.match(html,/>36<\/text>/);
 }
});

test('editing one response changes just its map dot and keeps a missing response distinct',()=>{
 const answers=sampleProfiles.everyday.answers.slice(),before=dots(reflectionMapMarkup(reportSnapshot(answers),options));
 answers[31]=0;
 const after=dots(reflectionMapMarkup(reportSnapshot(answers),options));
 assert.equal(before[31].category,'focus');assert.equal(after[31].category,'support');
 assert.deepEqual(after.filter(i=>i.index!==31),before.filter(i=>i.index!==31));
 answers[0]='skip';
 const skipped=reflectionMapMarkup(reportSnapshot(answers,'en',{allowSkips:true}),options);
 assert.equal(dots(skipped)[0].category,'unanswered');assert.match(skipped,/>35<\/text>/);
});

test('each question has two brief actions and the reader cannot mutate shared copy',()=>{
 for(let i=0;i<36;i++){
  const action=nextStepAction(i);assert.ok(action.title);assert.equal(action.steps.length,2);
  for(const text of action.steps)assert.ok(text.split(/\s+/).length<=9,`${i}: ${text}`);
  action.steps[0]='changed';assert.notEqual(nextStepAction(i).steps[0],'changed');
 }
 assert.equal(nextStepAction(36),null);
});
