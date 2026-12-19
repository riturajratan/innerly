import {test} from 'node:test';
import {siteFooterMarkup} from '../scripts/site-footer.mjs';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {feedbackMarkup,validateFeedback,saveFeedback,FEEDBACK_STORAGE} from '../dist/feedback.mjs';
test('feedback validates required name, email and message without rejecting international names',()=>{
 for(const l of ['en','hi']){
  assert.deepEqual(Object.keys(validateFeedback({name:' ',email:' ',message:' '},l)),['name','email','message']);
  assert.ok(validateFeedback({name:'Reader',email:'not-an-email',message:'A helpful idea for the website.'},l).email);
  assert.ok(validateFeedback({name:'Reader',email:'reader@example.com',message:'short'},l).message);
  assert.deepEqual(validateFeedback({name:'ऋतुराज',email:'reader+ideas@example.com',message:'एक उपयोगी सुझाव वेबसाइट के लिए।'},l),{});
  assert.ok(validateFeedback({name:'a'.repeat(81),email:'a@b.com',message:'a'.repeat(1501)},l).name);
  assert.ok(validateFeedback({name:'Reader',email:'a@b.com',message:'a'.repeat(1501)},l).message);
 }
});
test('local feedback submission preserves reports and earlier notes and is idempotent',()=>{
 const data=new Map([['reports','keep these reports'],[FEEDBACK_STORAGE,JSON.stringify([{id:'older',message:'Keep this note'}])]]);
 const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
 const entry={id:'new',name:'Example Reader',email:'reader@example.com',message:'Make the buttons clearer.',status:'pending'};
 saveFeedback(storage,entry);saveFeedback(storage,entry);
 assert.deepEqual(JSON.parse(data.get(FEEDBACK_STORAGE)),[{id:'older',message:'Keep this note'},entry]);
 assert.equal(data.get('reports'),'keep these reports');
 data.set(FEEDBACK_STORAGE,'invalid');assert.throws(()=>saveFeedback(storage,{id:'later'}));assert.equal(data.get(FEEDBACK_STORAGE),'invalid');
 assert.throws(()=>saveFeedback({getItem:()=>null,setItem:()=>{throw new Error('Quota');}},entry));
});
test('every public html entry includes the shared feedback widget exactly once',()=>{
 for(const file of readdirSync(new URL('../dist/',import.meta.url)).filter(f=>f.endsWith('.html')&&!['admin.html','checkout.html'].includes(f))){
  const html=readFileSync(new URL(`../dist/${file}`,import.meta.url),'utf8');
  assert.equal((html.match(/src="feedback.mjs\?v=[^\"]+"/g)||[]).length,1,file);
 }
});
test('feedback has a mind trigger, labelled fields and an honest server submission state',()=>{
 for(const l of ['en','hi']){
  const html=feedbackMarkup(l);
  assert.match(html,/aria-haspopup="dialog"/);assert.match(html,/aria-labelledby="ifb-title"/);
  assert.match(html,/class="ifb-mind"/);assert.match(html,/class="ifb-sprout"/);
  for(const name of ['name','email','message'])assert.match(html,new RegExp(`name="${name}"[^>]*required`));
  assert.match(html,/Submit feedback|राय भेजें/);assert.match(html,/has reached our team|टीम तक पहुँच गई/);
  assert.doesNotMatch(html,/mailto:|Open email draft|ifb-fold/);
 }
});

test('the floating launcher is the only feedback control on check-in pages',()=>{
 const html=siteFooterMarkup({app:true})+feedbackMarkup();
 assert.equal((html.match(/aria-controls="innerly-feedback"/g)||[]).length,1);
 assert.doesNotMatch(siteFooterMarkup({app:true}),/data-open-feedback/);
 assert.doesNotMatch(html,/class="ifb-chat"/);
 assert.match(html,/class="ifb-mind"><img src="[^"]*innerly-mark\.svg/);
 assert.match(html,/id="mh-motion"/);
});

import {languages} from '../dist/languages.mjs';
import {feedbackStatus} from '../dist/feedback-status.mjs';
import {challengeLanguage} from '../dist/feedback-verification.mjs';
test('feedback protection has localized messages for all 20 languages and a keyboard-safe honeypot',()=>{
 assert.equal(languages.length,20);
 for(const {code} of languages){
  const text=feedbackStatus(code);
  for(const [key,message] of Object.entries(text)){
   assert.ok(message?.trim(),code+' '+key);
   if(code!=='en')assert.notEqual(message,feedbackStatus('en')[key]);
  }
  assert.equal(challengeLanguage(code),['ur','mr','bn','ta','te'].includes(code)?'auto':code);
  const markup=feedbackMarkup(code);
  assert.doesNotMatch(markup,/ifb-privacy|ifb-note|private Slack|personal health information/);
  assert.match(markup,/name="website"[^>]+tabindex="-1" aria-hidden="true" autocomplete="off"/);
 }
});
