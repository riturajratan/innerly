import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reflectionMapMarkup} from '../dist/reflection-map-view.mjs';
import {consolidatedReportMarkup} from '../dist/six-area-report.mjs';
import {conceptSampleReport,reportSnapshot,sampleProfiles} from '../dist/report-concept-view.mjs';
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

test('each list row links the question range to the same three counts shown on the map',()=>{
 for(const {answers} of Object.values(sampleProfiles)){
  const html=consolidatedReportMarkup(conceptSampleReport(answers));
  const rows=[...html.matchAll(/<button type="button" data-area-row="(\d+)"(.*?)<\/button>/gs)];
  assert.equal(rows.length,6);
  const marks=dots(html);
  for(const [,index,row] of rows){
   const start=Number(index)*6;
   const id=n=>'Q'+String(n).padStart(2,'0');
   assert.ok(row.includes(id(start+1)+'–'+id(start+6)));
   assert.match(row,/aria-controls="report-answer-lab"/);
   const expected=['support','focus','varies'].map(key=>marks.slice(start,start+6).filter(mark=>mark.category===key).length);
   assert.deepEqual([...row.matchAll(/<\/svg>(\d+)<\/strong>/g)].map(m=>Number(m[1])),expected);
  }
 }
});
