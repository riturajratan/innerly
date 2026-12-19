import {communityStatsMarkup} from '../dist/community-stats.mjs';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {languages,resolveQuestionLanguage,languageDirection,displayLanguage,coverageNotice} from '../dist/mental-language.mjs';
import {questionnaireLocales,readWorkbookReports as readReflectionReports,frequencyCounts as responseCounts} from '../dist/innerly-v1-model.mjs';
import {questionBank,questionChoices,makeFlowReport} from '../dist/checkin-flow.mjs';
import {localizedHomeMarkup,localizedPublicMarkup,localizedReportMarkup} from '../dist/localized-views.mjs';
import {siteCopy} from '../dist/site-copy.mjs';
import {loadExtendedCopy,localizedGuidance} from '../dist/extended-copy.mjs';
import {activityCopy} from '../dist/activity-copy.mjs';
import {makeDraft,readDraft} from '../dist/checkin-draft.mjs';
import {quizMarkup,reportMarkup,sampleReport,esc} from '../dist/mental-views.mjs';
const meta={id:'languages-test',createdAt:'2026-11-08T10:00:00Z'},answers=Array.from({length:36},(_,i)=>i%5);
test('localized community cards and extended copy cover every site language',async()=>{
 for(const {code} of languages){
  const home=communityStatsMarkup(code);
  const activity=activityCopy(code);
  const {goal,activityExample,feedbackExample}=activity;
  assert.ok(Object.values(activity).every(text=>typeof text==='string'&&text.trim()),code);
  const numbers=new Intl.NumberFormat(code);
  const compact=new Intl.NumberFormat(code,{notation:'compact',maximumFractionDigits:1});
  assert.ok(home.includes(`>${compact.format(1_000_000)}<small>+</small></strong><span class="stat-caption">${goal}</span>`),code);
  assert.ok(home.includes(`>${numbers.format(25)}</strong><span class="stat-caption">${activityExample}</span>`),code);
  assert.ok(home.includes(`>${compact.format(92_000)}</strong><span class="stat-caption">${feedbackExample}</span>`),code);
  if(code==='en')continue;
  const copy=await loadExtendedCopy(code);
  assert.ok(copy?.ui['Read the English version'],code);
  for(const [page,length] of [['privacy',25],['terms',15]]){
   assert.equal(copy.legal[page].length,length,code);
   assert.equal(copy.legal[page][0][0],'h1',code);
   assert.ok(copy.legal[page].flatMap(block=>block[2]).some(([url])=>url.startsWith('mailto:')),code);
  }
  if(code==='hi')continue;
  assert.equal(copy.guides.length,36,code);
  assert.ok(copy.ui['Submit feedback']&&copy.ui['Sign out'],code);
  for(const i of answers.keys())for(const category of ['support','focus','varies']){
   const guidance=localizedGuidance(code,i,category);
   assert.ok(guidance?.title&&guidance?.meaning&&guidance?.practice,`${code} question ${i+1} ${category}`);
  }
 }
});
test('all 20 languages cover all 36 questions and six response choices',()=>{
 assert.equal(languages.length,20);assert.equal(Object.keys(questionnaireLocales).length,20);
 for(const {code} of languages){assert.equal(questionnaireLocales[code].questions.length,36);assert.equal(new Set(questionnaireLocales[code].questions).size,36);for(const [i,q] of questionBank.entries()){assert.ok(q.texts[code]?.trim(),`${code} Q${i+1}`);assert.equal(q.texts[code],questionnaireLocales[code].questions[i]);const choices=questionChoices(i,code);assert.equal(choices.length,5);assert.equal(new Set(choices).size,5);assert.ok(choices.every(s=>s.trim()));}assert.equal(questionnaireLocales[code].choices.length,6);assert.equal(questionnaireLocales[code].dimensions.length,6);assert.ok(questionnaireLocales[code].notice.trim());if(code!=='en')assert.ok(questionnaireLocales[code].questions.every((q,i)=>q!==questionnaireLocales.en.questions[i]));}
});
test('URL, manual preference and browser languages resolve in order, including regions and RTL',()=>{
 assert.equal(resolveQuestionLanguage({url:'es-MX',saved:'hi',browserLanguages:['ar']}),'es');assert.equal(resolveQuestionLanguage({url:'xx',saved:'pt_BR',browserLanguages:['de']}),'pt');assert.equal(resolveQuestionLanguage({browserLanguages:['xx','ar-SA','en']}),'ar');assert.equal(resolveQuestionLanguage({browserLanguages:['en-US','hi-IN']}),'en');assert.equal(resolveQuestionLanguage({deviceLanguage:'zh-TW'}),'zh');assert.equal(resolveQuestionLanguage({browserLanguages:['xx']}),'en');assert.equal(languageDirection('ar'),'rtl');assert.equal(languageDirection('ur'),'rtl');assert.equal(languageDirection('hi'),'ltr');
});
test('changing the record language never changes descriptive counts or translates old answers into a new version',()=>{
 const reports=languages.map(({code})=>makeFlowReport(answers,{...meta,id:code,language:code}));const restored=readReflectionReports(JSON.stringify(reports));assert.equal(restored.length,20);for(const {code} of languages){const r=restored.find(r=>r.id===code);assert.equal(r.language,code);assert.deepEqual(responseCounts(r.answers),responseCounts(answers));assert.equal(r.scores,undefined);}
});
test('all 20 languages survive partial draft save and restore with all questions required',()=>{
 for(const {code} of languages){const partial=Array(36).fill(null);partial[0]=4;partial[1]=1;partial[35]=3;const d=makeDraft(partial,code,meta.createdAt);assert.deepEqual(readDraft(JSON.stringify(d)),d);}
 const d=makeDraft(answers,'en');assert.equal(readDraft(JSON.stringify({...d,language:'xx'})),null);assert.equal(readDraft(JSON.stringify({...d,language:'es-MX'})),null);
});
test('question UI and EN/HI report fallback render safely for every language',()=>{
 for(const {code,name} of languages){const html=quizMarkup(Array(36).fill(null),code);assert.equal((html.match(/<fieldset/g)||[]).length,36);assert.doesNotMatch(html,/undefined|NaN/);assert.ok(html.includes(esc(coverageNotice(code))));assert.doesNotMatch(html,/reflection-support|mh-support|data-skip=/);
 const report=makeFlowReport(answers,{...meta,language:code});for(const view of ['snapshot','days','journey']){const text=reportMarkup(report,[report],code,view);assert.doesNotMatch(text,/undefined|NaN|PHQ-4|mh-support|Tele MANAS/);if(code!=='en')assert.ok(text.includes(name));}assert.doesNotMatch(sampleReport('days',code),/undefined|NaN/);assert.equal(displayLanguage(code),code==='hi'?'hi':'en');}
});

test('all supported languages show revised copy in the localized homepage, sample and report',()=>{
 for(const {code} of languages){
  const labels=siteCopy(code);
  const html=localizedHomeMarkup(code);
  const startLabel=code==='en'?'Start My Test':code==='hi'?'अपना टेस्ट शुरू करें':labels.start;
  assert.ok(html.includes(`data-action="begin">${esc(startLabel)}`));
  assert.ok(localizedPublicMarkup('/faq',code).includes(esc(labels.faq)));
  const report=makeFlowReport(answers,{...meta,language:code});
  const body=localizedReportMarkup(report,code);
  assert.ok(body.includes(esc(questionBank[0].texts[code])));
  assert.equal((body.match(/class="reflection-map-area"/g)||[]).length,6);
  assert.equal((body.match(/data-report-area-note/g)||[]).length,6);
  assert.doesNotMatch(body,/undefined|NaN/);
 }
});

test('Chinese homepage uses the current interactive mind scene with localized topic content',async()=>{
 const html=localizedHomeMarkup('zh');
 const {mindTopicPanelMarkup}=await import('../dist/mind-topic-explorer.mjs');
 assert.match(html,/data-mind-explorer/);
 assert.match(html,/data-thought-waves/);
 assert.match(html,/data-wave-select="stress"[^>]*>压力过大/);
 assert.match(html,/data-mind-topic="stress"/);
 assert.match(mindTopicPanelMarkup('stress','zh'),/眼前的事情让我有些喘不过气/);
 assert.doesNotMatch(html,/data-activity-example|92,000/);
});


test('all localized homepages retain the current animated topic explorer',()=>{
 for(const {code} of languages){
  if(['en','hi'].includes(code))continue;
  const html=localizedHomeMarkup(code);
  assert.match(html,/data-mind-explorer/,code);
  assert.match(html,/data-thought-waves/,code);
  assert.equal((html.match(/data-mind-topic="/g)||[]).length,10,code);
  assert.doesNotMatch(html,/undefined|NaN/,code);
 }
});
