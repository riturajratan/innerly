import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exploreReportAnswer} from '../dist/report-exploration.mjs';
import {consolidatedReportMarkup} from '../dist/six-area-report.mjs';
import {conceptSampleReport,sampleProfiles} from '../dist/report-concept-view.mjs';
const sampleReportData=()=>({report:conceptSampleReport(sampleProfiles.everyday.answers.slice())});
import {currentProfile} from '../dist/current-profile.mjs';

test('editing one response recalculates counts and its area without mutating the submitted report',()=>{
 const report=sampleReportData().report,original=structuredClone(report);
 const update=exploreReportAnswer(report.answers,6,0);
 assert.deepEqual(report,original);
 assert.equal(update.after.counts.support,update.before.counts.support+1);
 assert.equal(update.after.counts.focus,update.before.counts.focus-1);
 assert.deepEqual(update.after.areas.filter((_,i)=>i!==1),update.before.areas.filter((_,i)=>i!==1));
 assert.equal(update.after.areas[1].next.index,8);
 assert.match(update.message,/Room to grow → Strengths/);
 assert.deepEqual(update.answers.filter((_,i)=>i!==6),report.answers.filter((_,i)=>i!==6));
 const markup=consolidatedReportMarkup({...report,answers:update.answers},'en',{original:report.answers,changeMessage:update.message});
 assert.match(markup,/Exploration preview/);
 assert.match(markup,/Original: Often → Preview: Never/);
 assert.match(markup,/24 → 25/);
 assert.match(markup,/7 → 6/);
});

test('same-group frequency edits keep totals stable and explain why',()=>{
 const report=sampleReportData().report;
 const update=exploreReportAnswer(report.answers,0,4);
 assert.deepEqual(update.after.counts,update.before.counts);
 assert.match(update.message,/summary counts are unchanged/);
 assert.equal(update.after.items[0].value,4);
});

test('all evidence links have an editor, and all 36 questions contribute once to profile signals',()=>{
 const report=sampleReportData().report,html=consolidatedReportMarkup(report);
 assert.equal((html.match(/data-report-answer="/g)||[]).length,36);
 for(const [,index] of html.matchAll(/data-source-question="(\d+)"/g))assert.ok(html.includes(`id="source-question-${index}"`));
 const {after}=exploreReportAnswer(report.answers,0,4);
 assert.deepEqual(currentProfile(after).signals.flatMap(signal=>signal.items.map(item=>item.index)).sort((a,b)=>a-b),Array.from({length:36},(_,i)=>i));
});

test('the visible next step follows the priority answer and changes after that answer is improved',()=>{
 const report=sampleReportData().report,original=structuredClone(report);
 const nextStep=html=>html.match(/<section class="report-next-step[^"]*"[\s\S]*?<\/section>/)?.[0];
 const before=nextStep(consolidatedReportMarkup(report));
 assert.ok(before);
 assert.match(before,/data-next-step-source="31"/);
 assert.match(before,/data-source-question="31"/);
 assert.match(before,/Separate what you can control/);
 const update=exploreReportAnswer(report.answers,31,0);
 const after=nextStep(consolidatedReportMarkup({...report,answers:update.answers},'en',{original:report.answers}));
 assert.notEqual(after,before);
 assert.doesNotMatch(after,/data-source-question="31"/);
 assert.match(after,/Write down the repeating thought/);
 assert.deepEqual(report,original);
});

test('missing responses remain separate, can be explored, and original answers remain recoverable',()=>{
 const report=sampleReportData().report;report.answers[0]='skip';
 const update=exploreReportAnswer(report.answers,0,0);
 assert.equal(update.before.items[0].category,'unanswered');
 assert.equal(update.after.items[0].category,'focus');
 assert.equal(report.answers[0],'skip');
 assert.match(update.message,/Not answered → Room to grow/);
 assert.doesNotMatch(consolidatedReportMarkup({...report,answers:update.answers},'en',{original:report.answers}),/undefined|NaN/);
});

test('invalid edits are rejected before recalculation',()=>{
 const answers=sampleReportData().report.answers;
 for(const [index,value] of [[-1,1],[36,1],[1,5],[1,null],[1,'3']])assert.throws(()=>exploreReportAnswer(answers,index,value));
});

test('the initial report places a single graph after the story and keeps all drill-down panels closed',()=>{
 const html=consolidatedReportMarkup(sampleReportData().report);
 assert.equal((html.match(/data-report-chart/g)||[]).length,1);
 assert.match(html,/<div class="report-workspace">/);
 assert.ok(html.indexOf('data-story>')>=0&&html.indexOf('data-story>')<html.indexOf('data-report-chart'));
 assert.match(html,/<aside class="report-side-panel"[^>]*hidden>/);
 assert.match(html,/id="report-findings"[^>]*hidden/);
 assert.match(html,/class="six-report-notes" hidden/);
 assert.match(html,/id="report-answer-lab" hidden/);
 assert.doesNotMatch(html,/report-summary-nav|Start with the overview/);
 assert.equal((html.match(/data-report-group="/g)||[]).length,3);
 assert.equal((html.match(/data-report-area="/g)||[]).length,6);
 assert.equal((html.match(/data-map-question="/g)||[]).length,36);
});

test('area and group controls identify the answer panel and carry the matching names',()=>{
 const report=sampleReportData().report;
 for(const lang of ['en','hi','es','ar']){
  const html=consolidatedReportMarkup(report,lang);
  const areas=[...html.matchAll(/data-report-area="(\d+)" data-area-name="([^"]+)" aria-controls="report-answer-lab" aria-pressed="false"/g)];
  assert.equal(areas.length,6);
  assert.equal(new Set(areas.map(match=>match[2])).size,6);
  assert.equal((html.match(/data-report-group="\w+" aria-pressed="false" aria-controls="report-answer-lab"/g)||[]).length,3);
  assert.match(html,/data-question-panel-title tabindex="-1" aria-live="polite"/);
  assert.match(html,/data-source-question="31" aria-controls="report-answer-lab"/);
  assert.doesNotMatch(html,/undefined|NaN/);
 }
});

test('chart and group instructions explain the sample without assigning a health score',()=>{
 const html=consolidatedReportMarkup(sampleReportData().report);
 assert.match(html,/Each symbol represents one answer/);
 assert.match(html,/Select a group to see matching answers/);
 assert.match(html,/not a health score/);
 assert.match(html,/Changes are temporary/);
 assert.match(html,/Back to chart/);
 assert.doesNotMatch(html,/Each row contains six answers/);
});

test('a changed answer shows both affected totals next to the editor',()=>{
 const report=sampleReportData().report;
 const update=exploreReportAnswer(report.answers,6,0);
 const html=consolidatedReportMarkup({...report,answers:update.answers},'en',{original:report.answers});
 const card=html.split('id="source-question-6"')[1].split('</article>')[0];
 assert.match(card,/report-count-change/);
 assert.match(card,/Room to grow <b>7 → 6/);
 assert.match(card,/Strengths <b>24 → 25/);
 assert.equal((html.match(/class="report-count-change"/g)||[]).length,1);
 assert.doesNotMatch(consolidatedReportMarkup(report),/report-count-change/);
});

test('the story cites real frequencies, follows priority changes and never treats a skip as evidence',()=>{
 const report=sampleReportData().report;
 const story=answers=>consolidatedReportMarkup({...report,answers}).split('<div class="report-workspace">')[0];
 const original=story(report.answers);
 assert.match(original,/Q31 · Often/);
 assert.match(original,/Q32 · Almost Always/);
 assert.match(original,/letting go of a worry/i);
 assert.equal((original.match(/class="sprout-scene"/g)||[]).length,4);
 const updated=story(exploreReportAnswer(report.answers,31,0).answers);
 assert.match(updated,/Q07 · Often/);
 assert.doesNotMatch(updated,/Q32 · Almost Always/);
 assert.doesNotMatch(story(Array(36).fill('skip')),/data-story|data-source-question/);
 const sparse=Array(36).fill('skip');sparse[6]=0;
 assert.match(story(sparse),/Q07 · Never/);
 assert.doesNotMatch(story(sparse),/data-source-question="(?!6")|undefined|NaN/);
 assert.doesNotMatch(story(Array(36).fill(2)),/a strength you can draw on|a little more effort/);
});

test('Sprout follows a different flight when the priority answer changes',()=>{
 const report=sampleReportData().report;
 const route=answers=>[...consolidatedReportMarkup({...report,answers}).matchAll(/data-flight="(\w+)" data-scene="(\d)"/g)].map(m=>m[1]+m[2]);
 const scenes=name=>[0,1,2,3].map(i=>name+i);
 assert.deepEqual(route(report.answers),scenes('wind'));
 assert.deepEqual(route(exploreReportAnswer(report.answers,31,0).answers),scenes('loop'));
 assert.deepEqual(route(sampleProfiles.grounded.answers),scenes('cloud'));
 assert.deepEqual(route(Array(36).fill('skip')),[]);
});

test('the two story questions follow the answers and the note offers only the proposed steps',()=>{
 for(const lang of ['en','hi']){
  const story=profile=>consolidatedReportMarkup(conceptSampleReport(profile.answers),lang).split('<div class="report-workspace">')[0];
  const sample=story(sampleProfiles.everyday);
  const busy=story(sampleProfiles.busy);
  assert.match(sample,lang==='en'?/out of your hands/:/आपके बस में/);
  assert.match(busy,lang==='en'?/old mistake/:/पुरानी गलती/);
  assert.doesNotMatch(busy,/out of your hands|आपके बस में/);
  const steps=[...sample.matchAll(/<input type="checkbox"><span>(.*?)<\/span><\/label>/g)].map(m=>m[1]);
  assert.equal(steps.length,lang==='en'?2:1);
  assert.deepEqual([...sample.matchAll(/<li hidden>(.*?)<\/li>/g)].map(m=>m[1]),steps);
  assert.match(sample,/story-choose" type="button" data-story-page="2"/);
 }
});
