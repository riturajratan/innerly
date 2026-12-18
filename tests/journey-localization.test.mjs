import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../dist/languages.mjs';
import {journeyCopy} from '../dist/journey-copy.mjs';
import {siteCopy} from '../dist/site-copy.mjs';
import {conceptSampleReport,sampleProfiles} from '../dist/report-concept-view.mjs';
import {consolidatedReportMarkup} from '../dist/six-area-report.mjs';
import {exploreReportAnswer} from '../dist/report-exploration.mjs';
import {responseGaugeMarkup} from '../dist/response-gauge.mjs';

test('save and answer controls have copy in every supported language',()=>{
 for(const {code} of languages){
  const copy=journeyCopy(code);
  for(const [key,value] of Object.entries(copy))assert.ok(value?.trim(),code+' '+key);
  if(code!=='en'){
   for(const key of ['answer','notice','reset','signIn','saving','saved']){
    assert.notEqual(copy[key],journeyCopy('en')[key],code+' '+key);
   }
  }
 }
});

test('report edits and the accessible strengths count use the selected language',()=>{
 const report=conceptSampleReport(sampleProfiles.everyday.answers.slice());
 for(const {code} of languages){
  const copy=journeyCopy(code);
  const edit=exploreReportAnswer(report.answers,6,0,code);
  const html=consolidatedReportMarkup({...report,answers:edit.answers},code,{original:report.answers,changeMessage:edit.message});
  assert.equal((html.match(/data-report-answer="/g)||[]).length,36,code);
  for(const key of ['answer','original','preview','notice','reset']){
   assert.ok(html.includes(copy[key]),code+' '+key);
  }
  const arrow=['ar','ur'].includes(code)?'←':'→';
  assert.ok(html.includes('24 '+arrow+' 25'),code);
  assert.ok(edit.message.includes(arrow),code);
  const gauge=responseGaugeMarkup(edit.after.counts,code,{sample:true});
  assert.match(gauge,/data-strength-count="25"/);
  if(code!=='en'){
   assert.doesNotMatch(gauge,/Fictional sample|answers show strengths|STRENGTHS IN YOUR ANSWERS/);
   assert.doesNotMatch(html,/Your answer<|Restore original answers|How this graph works|Try a different answer/);
  }
  if(!['en','hi'].includes(code)){
   assert.ok(gauge.includes(siteCopy(code).strengths),code);
   assert.ok(html.includes(copy.method),code);
   const skipped=report.answers.slice();
   skipped[6]='skip';
   assert.doesNotMatch(exploreReportAnswer(skipped,6,0,code).message,/Not answered/);
  }
 }
});
