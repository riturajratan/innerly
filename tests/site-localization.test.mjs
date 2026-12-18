import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages} from '../dist/languages.mjs';
import {interfaceCopy} from '../dist/interface-copy.mjs';
import {draftCopy} from '../dist/draft-copy.mjs';
import {paymentCopy} from '../dist/payment-copy.mjs';
import {previewPlan} from '../dist/paddle-flow.mjs';
import {testimonialCopy} from '../dist/testimonial-copy.mjs';
import {translatedQuote} from '../dist/testimonials.mjs';
import {loadExtendedCopy,extendedText} from '../dist/extended-copy.mjs';
import {feedbackMarkup} from '../dist/feedback.mjs';

test('all site languages have complete navigation, save, payment and feedback text',async()=>{
 for(const {code} of languages){
  for(const copy of [interfaceCopy,draftCopy,paymentCopy]){
   for(const [key,value] of Object.entries(copy(code))){
    assert.ok(value?.trim(),code+' '+key);
   }
  }
  if(code==='en')continue;
  await loadExtendedCopy(code);
  const markup=feedbackMarkup(code);
  assert.doesNotMatch(markup,/What’s on your mind|Submit feedback|Some love|Write another note|>Done</,code);
  assert.ok(markup.indexOf('id="ifb-message"')<markup.indexOf('id="ifb-name"'));
  assert.match(markup,/class="ifb-testimonial" hidden/);
  assert.match(markup,/class="ifb-testimonial ifb-photo-consent" hidden/);
  for(const key of ['What did you enjoy most?','What went wrong, and where?','Thank you!']){
   assert.notEqual(extendedText(code,key,'हिन्दी'),key,code+' '+key);
  }
  for(const plan of ['report','monthly','yearly']){
   const {name,details}=previewPlan(plan,code);
   assert.ok(name&&details,code);
   assert.doesNotMatch(name+details,/undefined|Sign in to|Monthly|Yearly|One report/,code);
  }
  assert.equal(testimonialCopy[code].filter(Boolean).length,2,code);
 }
});

test('a reviewer sharing a name with a featured author keeps their own words',()=>{
 const review={name:'Sanjay',message:'Another note from a reader.'};
 assert.equal(translatedQuote(review,'de'),review.message);
});
