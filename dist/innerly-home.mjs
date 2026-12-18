import {sproutInvite,bindSproutPreview,topicQuestions} from './sprout-preview.mjs';
export {topicQuestions};
import {storyLine} from './reflection-story.mjs';
import {sproutScene} from './sprout-scene.mjs';
import {homeGivingMarkup} from './home-giving.mjs?v=3';
import {createHomeReportDemo} from './home-report-demo.mjs?v=1';
import {mindTopicExplorerMarkup,bindMindTopicExplorer} from './mind-topic-explorer.mjs?v=all-languages-1';
import {communityStatsMarkup} from './community-stats.mjs?v=compact-2';
import {responseGaugeMarkup} from './response-gauge.mjs?v=5';
import {thoughtWavesMarkup} from './thought-waves-view.mjs?v=all-languages-1';
import {sampleReportData} from './sample-report.mjs';
import {questionGuidance} from './innerly-v1-guidance.mjs';
import {questionnaireLocale,workbookQuestions} from './innerly-v1-model.mjs?v=languages-1';
const say=(l,en,hi)=>l==='hi'?hi:en;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<span aria-hidden="true">→</span>';
const start=l=>`<button class="mh-primary" data-action="begin">${say(l,'Start My Test','अपना टेस्ट शुरू करें')} ${arrow}</button>`;
export function homeIcon(kind){const paths={arrow:'M4 12h16m-6-6 6 6-6 6',compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 8l-2.5 5.5L8 16l2.5-5.5Z',loop:'M7 10c-4 0-5 6-1 8 3 2 6-2 9-6 2-3 5-4 7-1 3 5-3 9-6 5M9 5v5H4',sun:'M12 4V2m0 20v-2M4 12H2m20 0h-2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',connection:'M11 7C7 1 0 7 4 12l8 8 8-8c4-5-3-11-7-5M8 12h8',leaf:'M5 20C4 12 7 5 20 3c1 12-5 18-15 17ZM5 20l10-10',shield:'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6ZM8 12l3 3 5-6',clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',chart:'M4 21V11m8 10V4m8 17v-7',book:'M3 3h7l2 2 2-2h7v17h-7l-2 2-2-2H3ZM12 5v17',check:'m5 12 4 4L20 5',spark:'m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z'};return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[kind]||paths.leaf}"/></svg>`;}
export const homeTopics={
 thoughts:{label:['Thoughts','आपके विचार'],title:['When your mind keeps going.','जब विचार चलते ही रहें।'],description:['Notice the thoughts you return to.','उन विचारों पर ध्यान दें जो बार-बार आते हैं।'],question:6,icon:'loop'},
 emotions:{label:['Emotions','भावनाएँ'],title:['A feeling. A pause. A response.','एक भावना। एक विराम। एक प्रतिक्रिया।'],description:['Explore what happens between feeling and reacting.','भावना आने और प्रतिक्रिया देने के बीच क्या होता है, समझें।'],question:12,icon:'sun'},
 relationships:{label:['Relationships','रिश्ते'],title:['Find the words for what you need.','अपनी ज़रूरतों को शब्द दें।'],description:['Reflect on communication and personal boundaries.','बातचीत और अपनी सीमाओं पर सोचें।'],question:26,icon:'connection'},
 pressure:{label:['Life’s pressures','जीवन के दबाव'],title:['When life asks a lot of you.','जब ज़िंदगी बहुत कुछ माँग रही हो।'],description:['Explore how you respond to everyday challenges.','रोज़मर्रा की चुनौतियों पर अपनी प्रतिक्रिया को समझें।'],question:33,icon:'leaf'}
};
export function homeTopicPanel(key='thoughts',l='en'){
 const c=homeTopics[key]||homeTopics.thoughts,i=l==='hi'?1:0,locale=questionnaireLocale(l);
 return `<div class="in-question-intro"><span class="in-topic-symbol">${homeIcon(c.icon)}</span><h3>${c.title[i]}</h3><p>${c.description[i]}</p>${start(l)}</div><div class="in-question-card"><p class="in-overline">${say(l,'A LITTLE LOOK INSIDE THE TEST','टेस्ट के एक सवाल की झलक')}</p><blockquote>“${esc(locale.questions[c.question])}”</blockquote><div class="in-example-scale" aria-hidden="true">${locale.choices.slice(0,5).map((label,j)=>`<div><i class="in-choice-${j}">${j===2?homeIcon('check'):''}</i><span>${esc(label)}</span></div>`).join('')}</div><p class="in-fine">${say(l,'Example only. Answer in your test, at your own pace.','सिर्फ़ उदाहरण। टेस्ट में अपनी गति से जवाब दें।')}</p></div>`;
}
const previewAnswers=sampleReportData().report.answers;
const previewCategories={
 support:['Strengths','मजबूतियाँ'],
 varies:['Sometimes','कभी-कभी'],
 focus:['Room to grow','बेहतरी की गुंजाइश']
};
function previewGroups(answers,l){
 const groups={support:[],varies:[],focus:[]};
 answers.forEach((value,index)=>{
  const item=questionGuidance({index,id:workbookQuestions[index].id,value},l);
  groups[item.category].push(item);
 });
 return groups;
}
export function homeReportPreviewState(answers=previewAnswers,l='en',question){
 const groups=previewGroups(answers,l);
 const item=question===undefined?(groups.support.find(item=>item.index===16)||Object.values(groups).flat()[0]):questionGuidance({index:question,id:workbookQuestions[question].id,value:answers[question]},l);
 return {groups,item,counts:Object.fromEntries(Object.entries(groups).map(([key,items])=>[key,items.length]))};
}
function previewQuestionOptions(state){
 return state.groups[state.item.category].map(item=>`<option value="${item.index}"${item.index===state.item.index?' selected':''}>${esc(item.label)}</option>`).join('');
}
function previewReading(item,l){
 const scene={support:0,focus:1,varies:2}[item.category];
 return `<div class="in-demo-art">${sproutScene(scene)}</div><div><p class="in-summary-label">${say(l,'YOUR NEXT REFLECTION','आपके लिए अगला विचार')}</p><p class="in-demo-meaning">${esc(storyLine(item,l))}</p><p id="in-live-step">${esc(item.step)}</p></div>`;
}
function previewInspector(state,l){
 const {item}=state,locale=questionnaireLocale(l);
 return `<div class="in-live-question-nav"><label for="in-live-question">${say(l,'RELATED QUESTIONS','इससे जुड़े सवाल')}</label><select id="in-live-question" data-summary-question>${previewQuestionOptions(state)}</select></div>
 <blockquote class="in-live-question">“${esc(locale.questions[item.index])}”</blockquote>
 <div class="in-live-answer-label"><span>${say(l,'Change this sample answer','उदाहरण का जवाब बदलें')}</span><strong class="in-live-category" data-result="${item.category}">${previewCategories[item.category][l==='hi'?1:0]}</strong></div>
 <div class="in-live-answers" role="group" aria-label="${say(l,'Change the sample answer','उदाहरण का जवाब बदलें')}">${locale.choices.slice(0,5).map((label,value)=>`<button type="button" data-summary-answer="${value}" aria-pressed="${value===item.value}" aria-controls="in-home-gauge in-live-step"><span class="in-demo-bars" aria-hidden="true">${Array.from({length:4},(_,i)=>`<i class="${i<value?'on':''}"></i>`).join('')}</span><span class="in-demo-key" aria-hidden="true">${value+1}</span><span class="in-demo-choice">${esc(label)}</span></button>`).join('')}</div>
 <div class="in-live-step">${previewReading(item,l)}</div>`;
}
export function homeReportPreview(l='en',{answers=previewAnswers}={}){
 const state=homeReportPreviewState(answers,l);
 return `<div class="in-report-live" data-demo-mode="auto">
  <div class="in-live-overview"><p class="in-live-eyebrow">${homeIcon('spark')}${say(l,'YOUR BIGGER PICTURE','आपकी पूरी तस्वीर')}</p><h3>${say(l,'How the sample<br>answers fit together','एक तस्वीर।<br>हर जवाब मायने रखता है।')}</h3>
   <div class="in-live-visual"><div class="in-gauge-explore"><button class="in-gauge-hit" type="button" data-summary-gauge aria-label="${say(l,'Explore the answers behind the strengths graph','मजबूतियों के ग्राफ से जुड़े जवाब देखें')}" aria-controls="in-live-inspector"></button><div id="in-home-gauge">${responseGaugeMarkup(state.counts,l,{sample:true})}</div></div>
   <div class="in-summary-groups" role="group" aria-label="${say(l,'Explore the sample summary','उदाहरण का सार देखें')}">${Object.entries(state.groups).map(([key,items])=>`<button type="button" data-summary-group="${key}" aria-pressed="${key===state.item.category}" aria-controls="in-live-inspector"><span class="in-summary-count">${items.length}</span><span>${previewCategories[key][l==='hi'?1:0]}</span></button>`).join('')}</div></div>
   <p class="in-gauge-note">${say(l,'Fictional sample · answer counts, not a health score','काल्पनिक उदाहरण · जवाबों की गिनती, स्वास्थ्य का माप नहीं')}</p>
  </div>
  <div class="in-live-inspector"><div class="in-live-inspector-head"><span class="in-live-badge"><i></i><span data-summary-mode>${say(l,'AUTO DEMO','ऑटो उदाहरण')}</span></span><div class="in-live-tools"><button type="button" class="in-live-playback" data-summary-demo aria-pressed="true">Ⅱ ${say(l,'Pause demo','उदाहरण रोकें')}</button><button type="button" class="in-live-reset" data-summary-reset disabled>${say(l,'Reset example','उदाहरण रीसेट करें')} ↺</button></div></div><div class="in-demo-timing"><span data-summary-autonote>${say(l,'Plays automatically · click anywhere in the report to try','अपने आप चलता है · खुद आज़माने के लिए रिपोर्ट पर क्लिक करें')}</span><i aria-hidden="true"></i></div><h3>${say(l,'Behind the picture.','इस तस्वीर के पीछे।')}</h3><p class="in-live-intro">${say(l,'Pick a question and try a different answer.','समूह चुनें। जवाब बदलें। ग्राफ में बदलाव देखें।')}</p>
   <div id="in-live-inspector">${previewInspector(state,l)}</div>
   <p class="in-live-status" role="status" aria-atomic="true">${say(l,'Sample only. Try a change to see how your report works.','सिर्फ़ उदाहरण। जवाब बदलकर देखें कि रिपोर्ट कैसे काम करती है।')}</p>
  </div>
 </div>`;
}

export function innerlyHome({language='en'}={}){
 const l=language==='hi'?'hi':'en';
 const tryQuestion=(related=false)=>`<a class="in-try-question" href="#in-live-inspector" data-try-question>${related?say(l,'Try a related question','इससे जुड़ा सवाल आज़माएँ'):say(l,'Change a sample answer','उदाहरण का जवाब बदलें')} ↓</a>`;
 const sampleLink=`<a href="report-preview.html${l==='hi'?'?lang=hi':''}" class="in-hero-sample">${say(l,'Sample report','उदाहरण रिपोर्ट')} <span aria-hidden="true">↗</span></a>`;
 return `<div class="in-home in-new-home">
 ${mindTopicExplorerMarkup(l,{intro:`<div class="in-hero-copy"><p class="in-eyebrow"><span></span>${say(l,'A PRIVATE CHECK-IN FOR ADULTS','खुद से कुछ सवाल। थोड़ी और समझ।')}</p><h1 id="in-hero-title">${say(l,'How are you<br><span>really doing?</span>','आपका मन<br><span>कैसा है, सच में?</span>')}</h1><p class="in-lead">${say(l,'Explore how you handle stress, decisions and relationships. Sprout turns your answers into a short story with one small step to try.','तनाव, फ़ैसलों और रिश्तों में अपनी प्रतिक्रियाएँ समझें। स्प्राउट आपके जवाबों से एक छोटी कहानी बनाएगा और एक छोटा कदम सुझाएगा।')}</p><div class="in-hero-quick-start"><div class="in-hero-cta-row">${start(l)}${sampleLink}</div><p>${say(l,'36 questions · 8–12 minutes · Free summary','36 सवाल · 8–12 मिनट · मुफ़्त सारांश')}</p><p class="in-privacy-note">${say(l,'Test answers save in this browser. Sign in first to sync.','टेस्ट के जवाब इस ब्राउज़र में सेव होते हैं। सिंक करने के लिए पहले साइन इन करें।')} <a href="privacy.html">${say(l,'Privacy','प्राइवेसी')} ↗</a></p></div>${sproutInvite(l)}</div>`,visual:`<div class="in-hero-thoughts" id="thought-waves">${thoughtWavesMarkup(l,'in-hero-title')}</div>`,actions:`<div class="in-hero-actions">${start(l)}${tryQuestion(true)}</div><p class="in-hero-meta"><span>${homeIcon('clock')}${say(l,'8–12 minutes','8–12 मिनट')}</span><span>${homeIcon('shield')}${say(l,'No sign-up needed','बिना खाता बनाए शुरू करें')}</span><span>${homeIcon('check')}${say(l,'Free summary','मुफ़्त सारांश')}</span></p>`})}
 ${communityStatsMarkup(l)}
 <section class="in-report-section" id="mh-report-preview" aria-labelledby="in-report-heading">
  <div class="in-section-heading">
   <h2 id="in-report-heading">${say(l,'Try an answer. <br><span>See what it might mean.</span>','एक जवाब चुनें। <br><span>देखें उससे क्या संकेत मिलता है।</span>')}</h2>
   <p>${say(l,'Change a fictional answer to see a reflection. Your summary is free. The optional paid report connects your answers to small steps you can try.','उदाहरण का जवाब बदलकर उससे जुड़ा विचार देखें। आपका सारांश मुफ़्त है। चाहें तो पूरी रिपोर्ट खरीदकर जवाबों से जुड़े छोटे कदम देख सकते हैं।')}</p>${tryQuestion()}
  </div>
  <div class="in-report-workspace">
   <div class="in-paper-head"><strong>${homeIcon('chart')} ${say(l,'Wellbeing report','वेलबीइंग रिपोर्ट')}</strong><a class="in-sample-badge" href="report-preview.html${l==='hi'?'?lang=hi':''}">${say(l,'SAMPLE REPORT','उदाहरण रिपोर्ट')} <span aria-hidden="true">↗</span></a></div>
   <div id="in-report-sample">${homeReportPreview(l)}</div>
   <div class="in-preview-footer"><a class="in-sample-report-link" href="report-preview.html${l==='hi'?'?lang=hi':''}">${say(l,'Explore the full sample report','पूरी उदाहरण रिपोर्ट देखें')} ↗</a>${start(l)}</div>
  </div>
 </section>
 <div data-home-testimonials></div>
 ${homeGivingMarkup(l)}
 <section class="in-journey"><div><p class="in-eyebrow">${say(l,'JUST A FEW MINUTES FOR YOU','कुछ मिनट, सिर्फ़ आपके लिए')}</p><h2>${say(l,'Small steps. <br><span>Your own pace.</span>','छोटे कदम। <br><span>आपकी अपनी गति।</span>')}</h2><p>${say(l,'Pause when you like and pick up where you left off.','जब चाहें, जवाब सेव करें और विराम लें।')} <a href="how-it-works.html${l==='hi'?'?lang=hi':''}">${say(l,'How the check-in works','चेक-इन कैसे काम करता है')}</a></p></div><ol class="in-journey-steps">${[['Think about everyday life','Choose how often each statement feels true for you.','सच्चे मन से जवाब दें','जो रोज़मर्रा की ज़िंदगी में आप पर लागू हो, चुनें।','book'],['Notice your patterns','See your responses across six areas.','अपने तरीकों को पहचानें','छह पहलुओं में अपने जवाब देखें।','chart'],['Check back later','Come back in a few weeks. What still feels true?','सोचने के लिए एक बात चुनें','जिस बात को समझना चाहें, उससे शुरू करें।','leaf']].map(([en,text,hi,htext,icon],j)=>`<li><span>${homeIcon(icon)}</span><div><small>0${j+1}</small><h3>${say(l,en,hi)}</h3><p>${say(l,text,htext)}</p></div></li>`).join('')}</ol></section>
 <section class="in-invitation"><span class="in-invite-spark" aria-hidden="true">✳</span><div><p class="in-eyebrow">${say(l,'YOU DON’T HAVE TO HAVE IT ALL FIGURED OUT','सब कुछ समझ लेना ज़रूरी नहीं')}</p><h2>${say(l,'A good place to start?<br><span>Right where you are.</span>','शुरुआत कहाँ से करें?<br><span>जहाँ आप अभी हैं।</span>')}</h2></div><div>${start(l)}<p>${say(l,'36 questions · Free summary · For reflection only','36 सवाल। कुछ पल आपके लिए।')}</p></div></section>
</div>`;
}
export function bindHomeInteractions(root,language){
 const l=language;
 bindMindTopicExplorer(root,l);
 bindSproutPreview(root,l);
 const panel=root.querySelector('#in-report-sample');
 if(!panel)return;
 let answers=[...previewAnswers],state=homeReportPreviewState(answers,l);
 const inspector=panel.querySelector('#in-live-inspector'),status=panel.querySelector('.in-live-status');
 const initialStatus=status.textContent;
 const live=panel.querySelector('.in-report-live'),playButton=panel.querySelector('[data-summary-demo]');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,selectOpen=false,demoTurns=0,progressAnimation;
 const canAnimate=()=>!motion.matches&&document.getElementById('mh-motion')?.getAttribute('aria-pressed')!=='true';
 const demo=createHomeReportDemo({
  autoplay:canAnimate(),
  canRun:()=>panel.isConnected&&visible&&!document.hidden&&!selectOpen&&canAnimate(),
  onMode:(mode,delay)=>{
   live.dataset.demoMode=mode;status.setAttribute('aria-live',mode==='auto'||mode==='waiting'?'off':'polite');
   const playing=mode!=='paused';playButton.setAttribute('aria-pressed',String(playing));
   playButton.textContent=playing?say(l,'Ⅱ Pause demo','Ⅱ उदाहरण रोकें'):say(l,'▶ Play demo','▶ उदाहरण चलाएँ');
   panel.querySelector('[data-summary-mode]').textContent=mode==='interacting'?say(l,'YOUR TURN','अब आपकी बारी'):mode==='paused'?say(l,'INTERACTIVE PREVIEW','खुद आज़माएँ'):say(l,'AUTO DEMO','ऑटो उदाहरण');
   panel.querySelector('[data-summary-autonote]').textContent=mode==='interacting'?say(l,'Your turn · auto demo resumes after 5 seconds','अब आपकी बारी · 5 सेकंड बाद उदाहरण फिर चलेगा'):mode==='paused'?say(l,'Auto demo paused · you can still explore everything','ऑटो उदाहरण रुका है · आप खुद सब देख सकते हैं'):mode==='waiting'?say(l,'Auto demo starts when the report is in view','रिपोर्ट दिखने पर उदाहरण अपने आप चलेगा'):say(l,'Plays automatically · click the report to try','अपने आप चलता है · खुद आज़माने के लिए क्लिक करें');
   progressAnimation?.cancel();
   if(delay&&canAnimate())progressAnimation=panel.querySelector('.in-demo-timing>i').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:delay,easing:'linear',fill:'forwards'});
  },
  step:()=>{
   const previousCount=state.counts.support;
   if(demoTurns===3){
    const questions=[16,13,12,33],current=questions.indexOf(state.item.index),question=questions[(current+1)%questions.length];
    answers=[...previewAnswers];state=homeReportPreviewState(answers,l,question);demoTurns=0;
    sync({questionChanged:true,previousCount});status.textContent=say(l,`Now exploring: ${state.item.label}. Watch its answer change.`,`अब देखें: ${state.item.label}। जवाब बदलते देखें।`);
   }else{
    const category=state.item.category==='varies'?'focus':'support';
    const value=state.item.category==='support'?2:[0,4].find(value=>questionGuidance({...state.item,value},l).category===category);
    changeAnswer(value);demoTurns++;
   }
  }
 });
 for(const link of root.querySelectorAll('[data-try-question]')){
  link.addEventListener('click',event=>{
   event.preventDefault();
   demo.pause();
   const key=root.querySelector('[data-mind-explorer]').dataset.activeTopic;
   state=homeReportPreviewState(answers,l,topicQuestions[key]);
   sync({questionChanged:true});
   status.textContent=say(l,'Sample only. Your choice here won’t change your test.','सिर्फ़ उदाहरण। इससे आपके टेस्ट के जवाब नहीं बदलेंगे।');
   inspector.querySelector('[data-summary-question]').focus({preventScroll:true});
   inspector.scrollIntoView({block:'start',behavior:'instant'});
  });
 }
 function userInteracted(){demoTurns=0;demo.interact();}
 function pointerActivity(event){if(event.target.closest('[data-summary-demo]'))return;if(event.target.matches('[data-summary-question]'))selectOpen=true;userInteracted();}
 panel.addEventListener('pointerdown',pointerActivity);
 panel.addEventListener('keydown',event=>{if(!event.target.closest('[data-summary-demo]'))userInteracted();});
 panel.addEventListener('focusin',event=>{if(!event.target.closest('[data-summary-demo]'))userInteracted();});
 panel.addEventListener('focusout',event=>{if(event.target.matches('[data-summary-question]')){selectOpen=false;demo.refresh();}});
 const visibility=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.2;demo.refresh();},{threshold:[0,.2]}):null;
 if(visibility)visibility.observe(live);else visible=true;
 const motionChanged=()=>{if(motion.matches)demo.pause();};motion.addEventListener('change',motionChanged);
 const cleanup=new MutationObserver(()=>{if(panel.isConnected)return;demo.destroy();visibility?.disconnect();progressAnimation?.cancel();motion.removeEventListener('change',motionChanged);cleanup.disconnect();});cleanup.observe(root,{childList:true});
 const label=category=>previewCategories[category][l==='hi'?1:0];
 function sync({questionChanged=false,previousCount=state.counts.support}={}){
  panel.querySelectorAll('[data-summary-group]').forEach(button=>{
   const key=button.dataset.summaryGroup;
   button.setAttribute('aria-pressed',String(key===state.item.category));
   button.querySelector('.in-summary-count').textContent=state.counts[key];
  });
  if(questionChanged)inspector.innerHTML=previewInspector(state,l);
  else{
   panel.querySelector('[data-summary-question]').innerHTML=previewQuestionOptions(state);
   panel.querySelectorAll('[data-summary-answer]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.summaryAnswer)===state.item.value)));
   const category=panel.querySelector('.in-live-category');category.textContent=label(state.item.category);category.dataset.result=state.item.category;
   panel.querySelector('.in-live-step').innerHTML=previewReading(state.item,l);
  }
  panel.querySelector('[data-summary-reset]').disabled=answers.every((value,index)=>value===previewAnswers[index]);
  const gauge=panel.querySelector('#in-home-gauge');
  gauge.innerHTML=responseGaugeMarkup(state.counts,l,{sample:true});
  if(previousCount!==state.counts.support&&canAnimate()){
   const needle=gauge.querySelector('.rg-needle'),start=180+previousCount/36*180,end=180+state.counts.support/36*180;
   needle.animate([{transform:`translate(160px,150px) rotate(${start}deg) translate(-160px,-150px)`},{transform:`translate(160px,150px) rotate(${end}deg) translate(-160px,-150px)`}],{duration:650,easing:'cubic-bezier(.2,.7,.2,1)'});
  }
 }
 function selectGroup(category){
  if(!Object.hasOwn(state.groups,category))return;
  const item=state.groups[category][0];
  if(!item){status.textContent=say(l,'No sample answers in this group. Change an answer to explore it.','इस समूह में अभी कोई जवाब नहीं है। जवाब बदलकर देखें।');return;}
  state=homeReportPreviewState(answers,l,item.index);sync({questionChanged:true});
  status.textContent=say(l,`${state.counts[category]} related answers. Showing one; use the menu to explore more.`,`${state.counts[category]} जुड़े जवाब। बाकी देखने के लिए सूची से चुनें।`);
 }
 function changeAnswer(value){
  if(!Number.isInteger(value)||value<0||value>4||value===state.item.value)return;
  const previous=state,question=state.item.index;answers[question]=value;
  state=homeReportPreviewState(answers,l,question);sync({previousCount:previous.counts.support});
  status.textContent=state.item.category!==previous.item.category?say(l,`This answer moved: ${label(previous.item.category)} → ${label(state.item.category)}.${previous.counts.support!==state.counts.support?` Strengths: ${previous.counts.support} → ${state.counts.support}.`:''}`, `यह जवाब बदला: ${label(previous.item.category)} → ${label(state.item.category)}।`):say(l,'Answer updated. It stays in the same group, so the counts stay the same.','जवाब बदला। समूह वही है, इसलिए गिनती नहीं बदली।');
 }
 panel.addEventListener('change',event=>{
  if(!event.target.matches('[data-summary-question]'))return;
  selectOpen=false;userInteracted();
  const question=Number(event.target.value);
  if(!state.groups[state.item.category].some(item=>item.index===question))return;
  state=homeReportPreviewState(answers,l,question);sync({questionChanged:true});
  panel.querySelector('[data-summary-question]').focus({preventScroll:true});
  status.textContent=initialStatus;
 });
 panel.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button||!panel.contains(button))return;
  if(button.hasAttribute('data-summary-demo')){if(demo.mode==='paused'){if(canAnimate())demo.play();else status.textContent=say(l,'Automatic motion is paused in your motion preferences. You can still change answers yourself.','आपकी सेटिंग में गति रुकी है। आप खुद जवाब बदल सकते हैं।');}else demo.pause();return;}
  userInteracted();
  if(button.hasAttribute('data-summary-group'))selectGroup(button.dataset.summaryGroup);
  else if(button.hasAttribute('data-summary-gauge'))selectGroup('support');
  else if(button.hasAttribute('data-summary-answer')){
   changeAnswer(Number(button.dataset.summaryAnswer));
  }else if(button.hasAttribute('data-summary-reset')){
   const previousCount=state.counts.support;answers=[...previewAnswers];state=homeReportPreviewState(answers,l);sync({questionChanged:true,previousCount});
   status.textContent=say(l,'Example reset. Your own answers have not been changed.','उदाहरण रीसेट हुआ। आपके अपने जवाब नहीं बदले हैं।');
   panel.querySelector('[data-summary-group="support"]').focus({preventScroll:true});
  }
 });
}
