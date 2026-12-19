import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summaryMarkup} from '../dist/report-preview-gate.mjs';
import {reportSnapshot,sampleProfiles,conceptSampleReport,escapeHTML} from '../dist/report-concept-view.mjs';
import {currentProfile} from '../dist/current-profile.mjs';
import {workbookChoices,workbookQuestionsFor,INNERLY_V1_VERSION} from '../dist/innerly-v1-model.mjs';
import {answerInterpretation} from '../dist/answer-interpretations.mjs';
import {languages} from '../dist/languages.mjs';
import {loadExtendedCopy} from '../dist/extended-copy.mjs';

test('the glimpse uses the same practice as the full report without mounting the answer record',()=>{
 for(const {answers} of Object.values(sampleProfiles)){
  const report=conceptSampleReport(Object.freeze([...answers]));
  const html=summaryMarkup(report,'en');
  const snapshot=reportSnapshot(answers),priority=currentProfile(snapshot).priority;
  assert.equal((html.match(/<blockquote>/g)||[]).length,2);
  assert.match(html,/data-fold="7"/);
  assert.ok(html.includes('data-localized-next-step="'+priority.index+'"'));
  assert.ok(html.includes(escapeHTML(answerInterpretation(priority).practice)));
  assert.ok(html.includes(escapeHTML(workbookQuestionsFor(report.version)[priority.index].texts.en)));
  assert.ok(html.includes('<bdi>'+priority.id+'</bdi> · '+workbookChoices('en')[priority.value]));
  assert.deepEqual([...html.matchAll(/<dd>(\d+)<\/dd>/g)].map(m=>Number(m[1])),[snapshot.counts.support,snapshot.counts.focus,snapshot.counts.varies]);
  assert.doesNotMatch(html,/data-report-answers|data-consolidated-report|data-report-original|data-story-page|data-source-question/);
  assert.ok(!html.includes(JSON.stringify(answers)));
  assert.deepEqual(report.answers,answers);
 }
});

test('the plane follows the selected answers, including reverse wording and a uniform check-in',()=>{
 const busy=summaryMarkup(conceptSampleReport(sampleProfiles.busy.answers));
 const grounded=summaryMarkup(conceptSampleReport(sampleProfiles.grounded.answers));
 assert.match(busy,/data-flight="loop" data-scene="1"/);
 assert.match(busy,/Q07<\/bdi> · Almost Always/);
 assert.match(grounded,/data-flight="cloud" data-scene="1"/);
 assert.match(grounded,/Q07<\/bdi> · Rarely/);
 const sometimes=summaryMarkup(conceptSampleReport(Array(36).fill(2)));
 assert.doesNotMatch(sometimes,/Something to lean on|What might feel harder/);
 assert.match(sometimes,/may come more easily in some situations/);
});

test('older reports with skipped responses show only supported evidence, using the original wording',()=>{
 const report={createdAt:'2026-11-14',version:INNERLY_V1_VERSION,answers:Array(36).fill('skip')};
 const empty=summaryMarkup(report);
 assert.doesNotMatch(empty,/snapshot-page|<blockquote>|data-localized-next-step|undefined/);
 report.answers[6]=4;
 const html=summaryMarkup(report);
 assert.equal((html.match(/<blockquote>/g)||[]).length,1);
 assert.ok(html.includes(escapeHTML(workbookQuestionsFor(report.version)[6].texts.en)));
 assert.match(html,/data-localized-next-step="6"/);
 assert.doesNotMatch(html,/Q01|undefined/);
});

test('the free story quotes each locale’s actual question and answer labels',async()=>{
 const report=conceptSampleReport(sampleProfiles.busy.answers);
 for(const {code} of languages){
  await loadExtendedCopy(code);
  const html=summaryMarkup(report,code);
  assert.ok(html.includes(escapeHTML(workbookQuestionsFor(report.version)[6].texts[code])),code);
  assert.ok(html.includes(escapeHTML(workbookChoices(code)[4])),code);
  assert.doesNotMatch(html,/undefined|NaN/);
  if(code!=='en')assert.doesNotMatch(html,/Follow the plane|Something to lean on|If you revisit this question/);
 }
});

test('the teaser is decorative, never a hidden copy of the paid report',()=>{
 const teaser=answers=>summaryMarkup(conceptSampleReport(answers)).match(/<div class="teaser-paper"[\s\S]*?<\/div>/)[0];
 const art=teaser(sampleProfiles.busy.answers);
 assert.equal(art,teaser(sampleProfiles.grounded.answers));
 assert.match(art,/aria-hidden="true"/);
 assert.match(art,/teaser-soft/);
 assert.doesNotMatch(art,/Q\d\d|data-report|<text|<script|href=|<button/);
 for(const state of ['checking','pending','error']){
  const html=summaryMarkup(conceptSampleReport(sampleProfiles.grounded.answers),'en',undefined,state);
  assert.doesNotMatch(html,/data-action="full-report"|data-action="print"|data-plan|data-consolidated-report/);
  if(state!=='checking')assert.match(html,/retry-report/);
 }
});
