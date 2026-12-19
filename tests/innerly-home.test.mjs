import {test} from 'node:test';
import assert from 'node:assert/strict';
import {innerlyHome,homeTopics,homeTopicPanel,homeReportPreview,homeReportPreviewState} from '../dist/innerly-home.mjs';
import {questionGuidance} from '../dist/innerly-v1-guidance.mjs';
import {workbookQuestions,questionnaireLocale} from '../dist/innerly-v1-model.mjs';
import {sampleReportData} from '../dist/sample-report.mjs';
import {esc,mentalHomeMarkup} from '../dist/mental-views.mjs';
import {languages} from '../dist/languages.mjs';
import {topicQuestions} from '../dist/sprout-preview.mjs';
test('homepage connects every everyday topic to an exact active workbook question',()=>{
 for(const l of ['en','hi'])for(const key of Object.keys(homeTopics)){
  const html=homeTopicPanel(key,l),q=questionnaireLocale(l).questions[homeTopics[key].question];
  assert.ok(html.includes(esc(q)));assert.match(html,/Example only|सिर्फ़ उदाहरण/);
  assert.doesNotMatch(html,/data-answer=|type="radio"|data-skip=/);
 }
});
test('home report consolidates all answers into a live summary connected to exact source answers',()=>{
 for(const l of ['en','hi']){
  const answers=sampleReportData(l).report.answers;
  for(const sample of [answers,Array(36).fill(2),Array(36).fill(4)]){
   const html=homeReportPreview(l,{answers:sample});
   const groups={support:[],varies:[],focus:[]};
   sample.forEach((value,index)=>{const item=questionGuidance({index,id:workbookQuestions[index].id,value},l);groups[item.category].push(item);});
   for(const [category,items] of Object.entries(groups)){
    assert.match(html,new RegExp(`data-summary-group="${category}"[^>]*><span class="in-summary-count">${items.length}</span>`));
   }
   const state=homeReportPreviewState(sample,l),selected=state.item.category;
   const example=state.item;
   assert.match(html,new RegExp(`data-summary-group="${selected}" aria-pressed="true"`));
   assert.match(html,new RegExp(`data-strength-count="${groups.support.length}"`));
   assert.ok(html.includes(esc(questionnaireLocale(l).questions[example.index])));
   assert.ok(html.includes(esc(example.step)));
   assert.match(html,/YOUR NEXT REFLECTION|आपके लिए अगला विचार/);
   assert.match(html,/Fictional sample|काल्पनिक उदाहरण/);
   assert.doesNotMatch(html,/undefined|NaN|data-preview-answer|data-preview-replay|in-report-book/);
   assert.equal((html.match(/data-summary-answer=/g)||[]).length,5);
   assert.equal((html.match(/<option /g)||[]).length,groups[selected].length);
   assert.match(html,new RegExp(`data-summary-answer="${example.value}" aria-pressed="true"`));
  }
 }
});
test('sample answer changes reconcile the graph and groups for every question in both scoring directions',()=>{
 for(const l of ['en','hi'])for(let question=0;question<36;question++){
  const original=sampleReportData(l).report.answers;
  const before=homeReportPreviewState(original,l,question);
  for(let value=0;value<5;value++){
   const answers=[...original];answers[question]=value;
   const after=homeReportPreviewState(answers,l,question);
   assert.equal(Object.values(after.counts).reduce((sum,n)=>sum+n,0),36);
   assert.equal(after.item.value,value);
   assert.ok(after.groups[after.item.category].some(item=>item.index===question));
   for(const category of ['support','varies','focus']){
    assert.equal(after.counts[category],before.counts[category]-Number(before.item.category===category)+Number(after.item.category===category));
   }
   assert.deepEqual(original,sampleReportData(l).report.answers,'preview edits must never mutate saved or source answers');
  }
 }
});
test('the interactive mind waves, test and Sprout lead every homepage, with topics and sample still visible',()=>{
 for(const {code:language} of languages){
  const html=mentalHomeMarkup({language});
  const hero=html.slice(0,html.indexOf('id="mind-topic-chips"'));
  const starts=[...html.matchAll(/data-action="begin">([^<]+)/g)];
  assert.equal(starts.length,4);
  assert.equal(new Set(starts.map(match=>match[1])).size,1);
  assert.match(html,/class="mind-wave-actions mind-content-actions"><button class="mh-primary" data-action="begin"/);
  assert.match(html,/class="in-preview-footer">\s*<button class="mh-primary" data-action="begin"/);
  assert.match(html,/class="guide-start"><button class="mh-primary" data-action="begin"/);
  assert.match(hero,/data-action="begin"/);
  assert.match(hero,/data-meet-sprout/);
  assert.match(hero,/report-preview/);
  assert.match(hero,/36/);
  assert.doesNotMatch(hero,/<details|data-mind-topic|data-summary-group/);
  assert.equal((hero.match(/data-thought-waves/g)||[]).length,1);
  assert.equal((hero.match(/data-wave-select=/g)||[]).length,10);
  assert.match(hero,/aria-labelledby="in-hero-title"/);
  assert.match(html,/id="mind-topic-panel"[\s\S]+id="mh-report-preview"/);
  assert.match(html,/class="welcome-areas"/);
  assert.match(html,/data-topic-preview/);
  assert.match(html,/data-home-testimonials/);
  assert.doesNotMatch(html,/data-community-stats|data-activity-example|undefined|NaN/);
 }
});

test('the inline report demo still gives answer-specific readings',()=>{
 for(const language of ['en','hi']){
  const html=innerlyHome({language});
  assert.equal((html.match(/data-summary-group=/g)||[]).length,3);
  assert.match(html,/id="mh-report-preview"[\s\S]*id="in-live-inspector"/);
  const reading=value=>homeReportPreview(language,{answers:Array(36).fill(value)}).match(/class="in-demo-meaning">([^<]+)/)[1];
  assert.notEqual(reading(4),reading(2));
  assert.match(html,/class="in-demo-art"/);
 }
});

test('Sprout offers an actual localized question for every topic on every homepage',()=>{
 for(const {code:language} of languages){
  const html=mentalHomeMarkup({language});
  assert.equal((html.match(/data-meet-sprout/g)||[]).length,1,language);
  const topics=[...html.matchAll(/data-mind-topic="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(topics.sort(),Object.keys(topicQuestions).sort(),language);
  for(const topic of topics){
   const index=topicQuestions[topic];
   assert.equal(workbookQuestions[index].id,'Q'+String(index+1).padStart(2,'0'));
   assert.ok(questionnaireLocale(language).questions[index]?.trim());
  }
 }
});

test('all ten topics are visible without expanding a menu and the answer comes before the chart',()=>{
 for(const {code} of languages){
  const html=innerlyHome({language:code});
  const topics=html.slice(html.indexOf('id="mind-topic-chips"'),html.indexOf('id="mind-topic-panel"'));
  assert.doesNotMatch(topics,/<details|<summary|topic-picker/);
  assert.match(topics,/role="group" aria-labelledby="mind-topic-heading"/);
  assert.deepEqual([...topics.matchAll(/data-mind-topic="([^"]+)"/g)].map(m=>m[1]),
   [...html.matchAll(/data-wave-select="([^"]+)"/g)].map(m=>m[1]));
  assert.equal((topics.match(/aria-pressed="true"/g)||[]).length,1);
  if(['en','hi'].includes(code))assert.match(html,/data-summary-answer="0"[\s\S]+data-summary-gauge/);
 }
});
