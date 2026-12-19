import {verifyVisitor} from './feedback-verification.mjs';
import {feedbackStatus} from './feedback-status.mjs';
import {siteCopy} from './site-copy.mjs';
import {interactions} from './locale-interaction.mjs';
import {icon,sproutMail} from './feedback-art.mjs';
import {createFeedbackMotion,feedbackMark} from './feedback-motion.mjs?v=8';
import {extendedText as say,loadExtendedCopy} from './extended-copy.mjs';
const attribute=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const FEEDBACK_STORAGE='innerly.feedback.pending.v1';
export function validateFeedback({name='',email='',message=''}={},l='en'){
 const errors={};
 if(!name.trim())errors.name=say(l,'Please enter your name.','कृपया अपना नाम लिखें।');
 else if(name.trim().length>80)errors.name=say(l,'Use 80 characters or fewer.','80 अक्षरों तक लिखें।');
 if(!email.trim())errors.email=say(l,'Please enter your email.','कृपया अपना ईमेल लिखें।');
 else if(email.trim().length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))errors.email=say(l,'Enter a valid email, like name@example.com.','सही ईमेल लिखें, जैसे name@example.com।');
 if(message.trim().length<10)errors.message=say(l,'Please write at least 10 characters.','कृपया कम से कम 10 अक्षर लिखें।');
 else if(message.trim().length>1500)errors.message=say(l,'Keep your message within 1,500 characters.','संदेश 1,500 अक्षरों तक रखें।');
 return errors;
}
export function saveFeedback(storage,entry){
 const raw=storage.getItem(FEEDBACK_STORAGE),rows=raw===null?[]:JSON.parse(raw);
 if(!Array.isArray(rows))throw new Error('Feedback storage is unavailable.');
 if(rows.some(row=>row?.id===entry.id))return;
 storage.setItem(FEEDBACK_STORAGE,JSON.stringify([...rows,entry]));
}
export function feedbackMarkup(l='en'){
 const t=siteCopy(l),c=interactions(l);
 return `<button class="ifb-launcher" type="button" aria-label="${t.feedback}" title="${t.feedback}" aria-haspopup="dialog" aria-controls="innerly-feedback" aria-expanded="false"><span class="ifb-mind"><img src="${feedbackMark}" width="38" height="38" alt=""><svg class="ifb-idle-waves" viewBox="0 0 64 48" fill="none" aria-hidden="true"><path d="M31 18C43 22 46 6 61 9M31 18C43 27 50 12 63 18M31 18C21 10 13 14 2 7M31 18C20 17 15 27 2 22"/></svg></span><span class="ifb-label">${t.feedback}</span></button>
 <dialog autofocus class="ifb-dialog" id="innerly-feedback" lang="${l}" dir="${l==='ar'||l==='ur'?'rtl':'ltr'}" aria-labelledby="ifb-title" aria-describedby="ifb-description">
  <div class="ifb-surface">
   <div class="ifb-heading">
    <div><span>${t.feedback}</span><h2 id="ifb-title">${say(l,'What’s on your mind?','क्या कहना चाहेंगे?')}</h2></div>
    ${sproutMail}
    <button type="button" class="ifb-close" aria-label="${t.close}">${icon('close')}</button>
   </div>
   <form class="ifb-form" novalidate>
    <fieldset><legend id="ifb-description" class="ifb-sr">${say(l,'I’d like to share…','मैं साझा करना चाहता हूँ…')}</legend>
     <div class="ifb-types">${[['idea','An idea','सुझाव'],['problem','An issue','समस्या'],['love','Some love','तारीफ़']].map(([value,en,hi])=>`<label><input type="radio" name="feedback-kind" value="${value}"${value==='idea'?' checked':''}><span>${icon(value)}${say(l,en,hi)}</span></label>`).join('')}</div>
    </fieldset>
    <label class="ifb-field" for="ifb-message"><span class="ifb-message-label"><span id="ifb-message-label">${c.message}</span><small id="ifb-hint">${l==='en'?'At least 10 characters':say(l,'Please write at least 10 characters.','कम से कम 10 अक्षर लिखें।')}</small></span><textarea aria-labelledby="ifb-message-label" id="ifb-message" name="message" required minlength="10" maxlength="1500" rows="3" aria-describedby="ifb-hint ifb-message-error ifb-limit"></textarea><span class="ifb-message-meta"><span class="ifb-error" id="ifb-message-error"></span><small id="ifb-limit" class="ifb-character-count" dir="ltr">0 / 1500</small></span></label>
    <label class="ifb-photo-field" for="ifb-photo"><span>${icon('clip')}${say(l,'Add a photo (optional)','फ़ोटो जोड़ें (वैकल्पिक)')}</span><small id="ifb-photo-hint">${say(l,'JPG, PNG or WebP · up to 3 MB','JPG, PNG या WebP · 3 MB तक')}</small><input id="ifb-photo" name="photo" aria-describedby="ifb-photo-hint" type="file" accept="image/jpeg,image/png,image/webp"></label><div class="ifb-photo-preview" hidden><img alt=""><span></span><button type="button" data-remove-photo>${say(l,'Remove photo','फ़ोटो हटाएँ')}</button></div>
    <div class="ifb-contact-fields"><label class="ifb-field" for="ifb-name"><span id="ifb-name-label">${c.name}</span><input aria-labelledby="ifb-name-label" id="ifb-name" name="name" required maxlength="80" autocomplete="name" placeholder="${attribute(say(l,'Your name','आपका नाम'))}" aria-describedby="ifb-name-error"><span class="ifb-error" id="ifb-name-error"></span></label>
    <label class="ifb-field" for="ifb-email"><span id="ifb-email-label">${c.email}</span><input aria-labelledby="ifb-email-label" id="ifb-email" name="email" type="email" required maxlength="254" autocomplete="email" placeholder="a@example.com" aria-describedby="ifb-email-error"><span class="ifb-error" id="ifb-email-error"></span></label></div>
    <label class="ifb-testimonial" hidden><input type="checkbox" name="testimonialConsent"> <span>${say(l,"You may feature my message and name as a testimonial on Know Your Mind. My email stays private. (Optional)","आप मेरे संदेश और नाम को Know Your Mind पर प्रशंसापत्र के रूप में दिखा सकते हैं। ईमेल निजी रहेगा। (वैकल्पिक)")}</span></label>
    <label class="ifb-testimonial ifb-photo-consent" hidden><input type="checkbox" name="testimonialPhotoConsent"> <span>${say(l,'You may also display my uploaded photo with the testimonial. (Optional)','आप प्रशंसापत्र के साथ मेरी अपलोड की हुई फ़ोटो भी दिखा सकते हैं। (वैकल्पिक)')}</span></label>
    <input name="website" class="ifb-sr" type="text" tabindex="-1" aria-hidden="true" autocomplete="off">
    <div class="ifb-verification"></div>
    <p class="ifb-status" role="status"></p>
    <button class="ifb-submit" type="submit">${say(l,'Submit feedback','राय भेजें')}${icon('send')}</button>
   </form>
   <div class="ifb-success" hidden tabindex="-1">
    <p>${say(l,'Your feedback has reached our team. Thank you for sharing.','आपकी राय हमारी टीम तक पहुँच गई है। धन्यवाद।')}</p>
    <button class="ifb-submit" type="button" data-feedback-done>${say(l,'Done','ठीक है')}${icon('done')}</button>
    <button type="button" class="ifb-another" data-feedback-another>${say(l,'Write another note','एक और राय लिखें')}</button>
   </div>
  </div>
 </dialog>`;
}
export async function mountFeedback(){
 if(document.querySelector('#innerly-feedback-widget'))return;
 const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./feedback.css?v=13',import.meta.url).href;document.head.append(css);
 const root=document.createElement('div');root.id='innerly-feedback-widget';document.body.append(root);
 let locale,launcher,dialog,form,motion,returnFocus,submitted=false,pendingSubmission=null,sending=false;
 function render(l=document.documentElement.lang||'en'){
  if(locale===l)return;
  const previous=form&&!submitted?{kind:form.elements['feedback-kind'].value,name:form.elements.name.value,email:form.elements.email.value,message:form.elements.message.value}:null;
  if(root.dataset.photoPreview){URL.revokeObjectURL(root.dataset.photoPreview);delete root.dataset.photoPreview;}locale=l;submitted=false;root.innerHTML=feedbackMarkup(l);launcher=root.querySelector('.ifb-launcher');dialog=root.querySelector('dialog');form=root.querySelector('form');
  motion=createFeedbackMotion({dialog,launcher});
  const title=dialog.querySelector('#ifb-title'),question=title.textContent;
  const prompts={
   idea:l==='en'?'What would make this better for you?':say(l,'What would make Know Your Mind better for you?','Know Your Mind को और बेहतर कैसे बनाएँ?'),
   problem:say(l,'What went wrong, and where?','कहाँ और क्या परेशानी हुई?'),
   love:say(l,'What did you enjoy most?','आपको सबसे अच्छा क्या लगा?')
  };
  if(previous){form.elements['feedback-kind'].value=previous.kind;for(const key of ['name','email','message'])form.elements[key].value=previous[key];}
  launcher.onclick=()=>{returnFocus=launcher;motion.open();};
  let verification;
  dialog.addEventListener('close',()=>{verification?.abort();returnFocus?.focus({preventScroll:true});returnFocus=null;refreshLanguage();});
  root.querySelector('.ifb-close').onclick=()=>motion.close();
  root.querySelector('[data-feedback-done]').onclick=()=>motion.close();
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)motion.close();}});
  function values(){return Object.fromEntries(['name','email','message'].map(key=>[key,form.elements[key].value.trim()]));}
  function fieldError(key,error){form.elements[key].setAttribute('aria-invalid',String(!!error));root.querySelector(`#ifb-${key}-error`).textContent=error||'';if(key==='message')counter();}
  function counter(){
   const message=form.elements.message;
   const count=new Intl.NumberFormat(l,{useGrouping:false});
   root.querySelector('.ifb-character-count').textContent=`${count.format(message.value.length)} / ${count.format(1500)}`;
   root.querySelector('#ifb-hint').hidden=message.value.trim().length>=10||message.getAttribute('aria-invalid')==='true';
  }
  counter();
  for(const key of ['name','email','message']){
   form.elements[key].addEventListener('blur',()=>{if(form.elements[key].value||form.elements[key].getAttribute('aria-invalid')==='true')fieldError(key,validateFeedback(values(),locale)[key]);});
   form.elements[key].addEventListener('input',()=>{if(form.elements[key].getAttribute('aria-invalid')==='true')fieldError(key,validateFeedback(values(),locale)[key]);counter();});
  }
  const status=form.querySelector('.ifb-status'),preview=form.querySelector('.ifb-photo-preview');
  function updateTopic(){
   const kind=form.elements['feedback-kind'].value,love=kind==='love';
   dialog.dataset.kind=kind;
   form.elements.message.placeholder=prompts[kind];
   form.querySelector('.ifb-testimonial').hidden=!love;
   const offerPhoto=love&&form.elements.testimonialConsent.checked&&!!form.elements.photo.files[0];
   form.querySelector('.ifb-photo-consent').hidden=!offerPhoto;
   if(!love)form.elements.testimonialConsent.checked=false;
   if(!offerPhoto)form.elements.testimonialPhotoConsent.checked=false;
  }
  function updatePhoto(){
   if(root.dataset.photoPreview){URL.revokeObjectURL(root.dataset.photoPreview);delete root.dataset.photoPreview;}
   form.elements.testimonialPhotoConsent.checked=false;
   preview.hidden=true;
   preview.querySelector('img').removeAttribute('src');
   const file=form.elements.photo.files[0];
   status.textContent='';
   if(!file)return;
   if(file.size>3*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){
    form.elements.photo.value='';
    status.textContent=say(locale,'Choose a JPG, PNG or WebP photo up to 3 MB.','3 MB तक की JPG, PNG या WebP फ़ोटो चुनें।');
    return;
   }
   root.dataset.photoPreview=URL.createObjectURL(file);
   preview.querySelector('img').src=root.dataset.photoPreview;
   preview.querySelector('span').textContent=file.name;
   preview.hidden=false;
  }
  updateTopic();
  form.addEventListener('change',event=>{
   if(event.target===form.elements.photo)updatePhoto();
   updateTopic();
  });
  root.querySelector('[data-remove-photo]').onclick=()=>{
   form.elements.photo.value='';updatePhoto();updateTopic();form.elements.photo.focus();
  };
  form.addEventListener('submit',async event=>{
   event.preventDefault();if(submitted||sending)return;
   const data=values(),errors=validateFeedback(data,locale);
   for(const key of ['name','email','message'])fieldError(key,errors[key]);
   const first=['message','name','email'].find(key=>errors[key]);
   if(first){root.querySelector('.ifb-status').textContent=say(locale,'Please check the highlighted fields.','कृपया चिह्नित फ़ील्ड ठीक करें।');form.elements[first].focus();return;}
   const copy=feedbackStatus(locale);
   status.textContent=copy.checking;
   status.dataset.checking='true';
   sending=true;
   const photo=form.elements.photo.files[0],love=form.elements['feedback-kind'].value==='love',payload={kind:form.elements['feedback-kind'].value,...data,testimonialConsent:love&&form.elements.testimonialConsent.checked,testimonialPhotoConsent:love&&!!photo&&form.elements.testimonialPhotoConsent.checked};
   const signature=JSON.stringify([payload,photo&&[photo.name,photo.size,photo.lastModified]]);if(pendingSubmission?.signature!==signature)pendingSubmission={signature,id:crypto.randomUUID()};
   const body=new FormData();for(const [key,value] of Object.entries({id:pendingSubmission.id,...payload}))body.set(key,String(value));if(photo)body.set('photo',photo);
   body.set('website',form.elements.website.value);
   const controls=Array.from(form.elements).filter(el=>!el.disabled);
   for(const el of controls)el.disabled=true;
   const controller=new AbortController();
   verification=controller;
   let problem=copy.failed;
   try{
    const token=await verifyVisitor(form.querySelector('.ifb-verification'),locale,controller.signal);
    if(!dialog.open||controller.signal.aborted)return;
    verification=null;
    body.set('turnstileToken',token);
    problem=say(locale,'Your feedback could not be saved. Your message is still here; please try again.','राय सेव नहीं हो सकी। आपका संदेश यहीं है; कृपया फिर कोशिश करें।');
    const response=await fetch('/api/feedback',{method:'POST',body,signal:AbortSignal.timeout(30000)});
    const result=await response.json();
    if(!response.ok||!result.saved){
     if(['verification_failed','verification_unavailable'].includes(result.error))problem=copy.failed;
     if(result.error==='feedback_duplicate')problem=copy.duplicate;
     if(response.status===429)problem=result.error==='feedback_daily_limit'?copy.daily:copy.limited;
     throw new Error('not_saved');
    }
   }catch{
    status.textContent=controller.signal.aborted?'':problem;
    if(dialog.open)status.scrollIntoView({block:'nearest'});
    return;
   }finally{
    verification=null;
    sending=false;
    delete status.dataset.checking;
    for(const el of controls)el.disabled=false;
    if(!dialog.open)refreshLanguage();
   }
   pendingSubmission=null;submitted=true;form.hidden=true;
   dialog.dataset.kind='done';
   dialog.removeAttribute('aria-describedby');
   title.textContent=say(l,'Thank you!','धन्यवाद!');
   dialog.querySelector('.ifb-surface').scrollTop=0;
   root.querySelector('.ifb-success').hidden=false;if(dialog.open)root.querySelector('.ifb-success').focus({preventScroll:true});else refreshLanguage();
  });
  root.querySelector('[data-feedback-another]').onclick=()=>{
   submitted=false;pendingSubmission=null;form.reset();updatePhoto();updateTopic();
   title.textContent=question;dialog.setAttribute('aria-describedby','ifb-description');
   form.hidden=false;form.querySelector('[type="submit"]').disabled=false;root.querySelector('.ifb-success').hidden=true;
   for(const key of ['name','email','message'])fieldError(key,'');root.querySelector('.ifb-status').textContent='';counter();form.elements.message.focus();
  };
 }
 async function refreshLanguage(){
  const next=document.documentElement.lang||'en';
  if(next===locale)return;
  await loadExtendedCopy(next);
  if(!sending&&!dialog?.open&&(document.documentElement.lang||'en')===next)render(next);
 }
 await refreshLanguage();
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-open-feedback]');
  if(!trigger||!dialog||dialog.open)return;
  returnFocus=trigger;
  motion.open(trigger);
 });
 new MutationObserver(refreshLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
if(typeof document!=='undefined')mountFeedback();
