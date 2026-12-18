import test from 'node:test';
import assert from 'node:assert/strict';
import {accountHistoryMarkup,comparisonData} from '../dist/report-history-view.mjs';
import {memoryPage} from '../dist/sprout-history.mjs';
import {languages} from '../dist/languages.mjs';
import {CURRENT_WORKBOOK_VERSION,workbookChoices} from '../dist/innerly-v1-model.mjs';

const entry=(day,value,language='en')=>({
 id:'sample-'+day,createdAt:`2026-10-0${day}T10:00:00Z`,language,
 version:CURRENT_WORKBOOK_VERSION,answers:Array(36).fill(value)
});
const first=entry(1,1),middle=entry(2,3),last=entry(3,2);

test('the cover invites a check-in without exposing a guest or incomplete answer',()=>{
 const localReports=[first,middle];
 for(const cloud of [{reports:localReports},{userId:'me',reports:[]},{userId:'me',reports:[entry(1,null)]}]){
  const html=accountHistoryMarkup({cloud,localReports});
  assert.match(html,/memory-art/);
  assert.match(html,/data-action="new-test"/);
  assert.doesNotMatch(html,/data-memory="open"|memory-page|id="report-comparison"/);
 }
 const html=accountHistoryMarkup({cloud:{userId:'me',reports:[first]}});
 assert.match(html,/data-memory="open"/);
 assert.doesNotMatch(html,/Rarely|id="report-comparison"/);
});

test('a single page uses one stored answer when language or wording differs',()=>{
 for(const other of [entry(2,3,'hi'),{...middle,version:'innerly-workbook-v1'},first]){
  const data=comparisonData([first,other]);
  const page=memoryPage(data,'en',0);
  assert.equal(page.match(/<dd /g).length,1);
  assert.match(page,/>Rarely<\/dd>/);
  assert.doesNotMatch(page,/Often|Same answer|Two different/);
 }
});

test('the story uses the selected dates and a fixed question per area even when answers match',()=>{
 const latest={...last,answers:last.answers.slice()};
 latest.answers[6]=3;
 const data=comparisonData([first,middle,latest],{fromId:latest.id,toId:middle.id});
 for(let i=0;i<6;i++){
  const page=memoryPage(data,'en',i);
  assert.ok(page.includes('Q'+String(i*6+1).padStart(2,'0')));
  assert.ok(page.includes(middle.createdAt)&&page.includes(last.createdAt));
  assert.doesNotMatch(page,/Rarely/);
  assert.match(page,i===1?/Same answer both times/:/Two different answers/);
 }
});

test('each supported language shows the saved choices and localised controls',()=>{
 for(const {code,dir} of languages){
  const reports=[entry(1,0,code),entry(2,4,code)];
  const html=accountHistoryMarkup({locale:code,cloud:{userId:'me',reports}});
  assert.match(html,/data-memory="next"/);
  assert.doesNotMatch(html,/undefined|NaN/);
  const data=comparisonData(reports);
  for(let i=0;i<6;i++){
   const page=memoryPage(data,code,i);
   assert.ok(page.includes(`lang="${code}" dir="${dir}"`));
   assert.doesNotMatch(page,/undefined|NaN/);
   for(const index of [0,4])assert.ok(page.includes(workbookChoices(code)[index]));
  }
 }
});
