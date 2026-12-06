import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sampleProfiles,reportSnapshot,reportConceptPage} from '../dist/report-concept-view.mjs';

test('each fictional profile covers all 36 questions once and its six areas reconcile with the overview',()=>{
 for(const profile of Object.values(sampleProfiles)){
  const snapshot=reportSnapshot(profile.answers);
  assert.equal(snapshot.areas.length,6);
  assert.deepEqual(snapshot.items.map(item=>item.index),Array.from({length:36},(_,i)=>i));
  assert.equal(Object.values(snapshot.counts).reduce((sum,n)=>sum+n,0),36);
  for(const area of snapshot.areas){
   assert.equal(area.items.length,6);
   assert.equal(area.supports.length+area.focuses.length+area.varies.length,6);
   assert.ok(area.items.every(item=>item.step&&item.benefit));
  }
 }
});

test('editing a supportive statement moves exactly one response and preserves the other 35',()=>{
 const answers=[...sampleProfiles.everyday.answers],before=reportSnapshot(answers);
 answers[12]=3;const after=reportSnapshot(answers);
 assert.equal(before.items[12].category,'varies');assert.equal(after.items[12].category,'support');
 assert.equal(after.counts.support,before.counts.support+1);assert.equal(after.counts.varies,before.counts.varies-1);
 assert.deepEqual(before.items.filter(i=>i.index!==12),after.items.filter(i=>i.index!==12));
 assert.equal(sampleProfiles.everyday.answers[12],2);
});

test('challenge wording keeps its meaning when an answer changes, without treating high frequency as better',()=>{
 const answers=[...sampleProfiles.everyday.answers];
 answers[6]=4;assert.equal(reportSnapshot(answers).items[6].category,'focus');
 answers[6]=0;assert.equal(reportSnapshot(answers).items[6].category,'support');
 answers[6]=2;assert.equal(reportSnapshot(answers).items[6].category,'varies');
 assert.throws(()=>reportSnapshot(answers.slice(1)));
 answers[6]='skip';assert.throws(()=>reportSnapshot(answers));
});

test('the sample page has six accessible map areas, text answers, and explicit fictional data',()=>{
 const html=reportConceptPage();
 assert.equal((html.match(/class="reflection-map-area" role="button"/g)||[]).length,6);
 assert.equal((html.match(/data-report-area-note/g)||[]).length,6);
  assert.equal((html.match(/class="category-graph"/g)||[]).length,6);
  assert.equal((html.match(/class="category-response-bar"/g)||[]).length,36);
  assert.equal((html.match(/class="category-response-line"/g)||[]).length,6);
 assert.match(html,/Fictional responses/);
 assert.match(html,/Your 36 answers/);
 assert.doesNotMatch(html,/chart-mark|dialog-graph|qe-row|NaN|undefined|data-action="save"/);
});
