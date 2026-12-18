import {test} from 'node:test';
import assert from 'node:assert/strict';
import {comparisonData,comparisonMarkup} from '../dist/report-history-view.mjs';
import {consolidatedComparisonData} from '../dist/report-comparison-summary.mjs';
import {storyGroups,comparisonPage} from '../dist/comparison-story.mjs';
import {comparisonCopy} from '../dist/comparison-copy.mjs';
import {languages} from '../dist/languages.mjs';
import {CURRENT_WORKBOOK_VERSION,workbookChoices} from '../dist/innerly-v1-model.mjs';

const row=(day,answers,language='en')=>({
 id:'day-'+day,createdAt:`2026-10-0${day}T10:00:00Z`,language,version:CURRENT_WORKBOOK_VERSION,answers
});
const first=row(1,Array(36).fill(2));
const other=(...entries)=>row(2,Object.assign(first.answers.slice(),Object.fromEntries(entries)));

test('individual answers remain visible when totals stay the same',()=>{
 const before=other([0,3],[1,1]),after=row(3,other([0,1],[1,3]).answers);
 const summary=consolidatedComparisonData(before,after);
 assert.deepEqual(summary.before,summary.after);
 const data=comparisonData([after,before]);
 const {groups}=storyGroups(data,'en');
 assert.deepEqual(groups.changed.map(r=>r.id),['Q01','Q02']);
 assert.equal(groups.same.length,34);
 assert.equal(new Set([...groups.changed,...groups.same].map(item=>item.id)).size,36);
});

test('a change within one group still has a scene and a question-specific practice',()=>{
 const before=other([6,4]),after=row(3,other([6,3]).answers);
 const data=comparisonData([after,before],{fromId:after.id,toId:before.id});
 const {groups}=storyGroups(data,'en');
 assert.equal(groups.changed.length,1);
 const item=groups.changed[0];
 assert.equal(item.category,'focus');
 const html=comparisonPage(data,item,'en',false);
 assert.match(html,/Almost Always[\s\S]+Often/);
 assert.match(html,/past mistakes less often/);
 assert.doesNotMatch(html,/improved|deteriorated/);
 assert.match(comparisonPage(data,item,'en',true),/recurring thought/);
});

test('reverse-worded changes describe the frequency, using the later response for guidance',()=>{
 const data=comparisonData([first,other([0,4],[6,4])]);
 const {groups}=storyGroups(data,'en');
 assert.deepEqual(groups.changed.map(item=>item.category),['focus','support']);
 assert.match(comparisonPage(data,groups.changed[0],'en',false),/past mistakes more often/);
 assert.match(comparisonPage(data,groups.changed[1],'en',false),/recognising.*more often/);
});

test('unchanged and fully changed pairs disable only the empty group and keep evidence available',()=>{
 for(const [value,empty] of [[2,'changed'],[4,'same']]){
  const reports=[first,row(2,Array(36).fill(value))];
  const html=comparisonMarkup(reports);
  assert.match(html,new RegExp(`data-difference="${empty}"[^>]* disabled`));
  assert.equal(html.match(/ disabled/g).length,1);
  assert.equal(html.match(/<th scope="row"/g).length,36);
  assert.ok(html.indexOf('compare-story')<html.indexOf('comparison-charts'));
  assert.doesNotMatch(html,/class="compare-pair"/);
 }
 assert.doesNotMatch(comparisonMarkup([first,row(2,first.answers,'hi')]),/compare-story/);
});

test('the selected pair keeps the question language and localized choices',()=>{
 for(const {code,dir} of languages){
  const data=comparisonData([row(1,Array(36).fill(0),code),row(2,Array(36).fill(4),code)]);
  const {groups}=storyGroups(data,code);
  const html=comparisonPage(data,groups.changed[0],code,false);
  assert.ok(html.includes(`lang="${code}" dir="${dir}"`));
  for(const index of [0,4])assert.ok(html.includes(workbookChoices(code)[index]));
  assert.ok(Object.values(comparisonCopy(code)).every(Boolean));
  assert.doesNotMatch(html,/undefined|NaN/);
 }
});
