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

test('the initial report leads with one graph and keeps all drill-down panels closed',()=>{
 const html=consolidatedReportMarkup(sampleReportData().report);
 assert.equal((html.match(/data-report-chart/g)||[]).length,1);
 assert.match(html,/<div class="report-workspace">/);
 assert.match(html,/<aside class="report-side-panel"[^>]*hidden>/);
 assert.match(html,/id="report-findings"[^>]*hidden/);
 assert.match(html,/class="six-report-notes" hidden/);
 assert.match(html,/id="report-answer-lab" hidden/);
 assert.doesNotMatch(html,/report-summary-nav|Start with the overview/);
 assert.equal((html.match(/data-report-group="/g)||[]).length,3);
 assert.equal((html.match(/data-report-area="/g)||[]).length,6);
 assert.equal((html.match(/data-map-question="/g)||[]).length,36);
});
