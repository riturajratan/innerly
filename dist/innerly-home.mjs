import {sproutPrompt,sproutInvite,bindSproutPreview,topicQuestions} from './sprout-preview.mjs';
export {topicQuestions};
import {storyLine} from './reflection-story.mjs';
import {sproutScene} from './sprout-scene.mjs';
import {homeGivingMarkup} from './home-giving.mjs?v=3';
import {createHomeReportDemo} from './home-report-demo.mjs?v=1';
import {mindTopicExplorerMarkup,bindMindTopicExplorer} from './mind-topic-explorer.mjs?v=all-languages-1';
import {siteCopy,languageHref} from './site-copy.mjs';
import {homeTopicTranslations} from './home-topic-translations.mjs?v=1';
import {narrative} from './site-narrative.mjs';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {gateCopy} from './report-gate-copy.mjs';
import {accessCopy} from './report-access-copy.mjs';
import {responseGaugeMarkup} from './response-gauge.mjs?v=5';
import {thoughtWavesMarkup} from './thought-waves-view.mjs?v=all-languages-1';
import {sampleProfiles} from './report-concept-view.mjs';
import {sampleReportData} from './sample-report.mjs';
import {questionGuidance} from './innerly-v1-guidance.mjs';
import {questionnaireLocale,workbookQuestions} from './innerly-v1-model.mjs?v=languages-1';
const say=(l,en,hi)=>l==='hi'?hi:en;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arrow='<span aria-hidden="true">→</span>';
const start=l=>`<button class="mh-primary" data-action="begin">${esc(l==='en'||l==='hi'?say(l,'Start My Test','अपना टेस्ट शुरू करें'):siteCopy(l).start)} ${arrow}</button>`;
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
 <div class="in-live-answers" role="group" aria-label="${say(l,'Change the sample answer','उदाहरण का जवाब बदलें')}">${locale.choices.slice(0,5).map((label,value)=>`<button type="button" data-summary-answer="${value}" aria-pressed="${value===item.value}" aria-controls="in-home-gauge in-live-step"><span class="in-demo-choice">${esc(label)}</span></button>`).join('')}</div>
 <div class="in-live-step">${previewReading(item,l)}</div>`;
}
export function homeReportPreview(l='en',{answers=previewAnswers}={}){
 const state=homeReportPreviewState(answers,l);
 return `<div class="in-report-live" data-demo-mode="auto">
  <div class="in-live-inspector"><div class="in-live-inspector-head"><span class="in-live-badge"><i></i><span data-summary-mode>${say(l,'AUTO DEMO','ऑटो उदाहरण')}</span></span><div class="in-live-tools"><button type="button" class="in-live-playback" data-summary-demo aria-pressed="true">Ⅱ ${say(l,'Pause demo','उदाहरण रोकें')}</button><button type="button" class="in-live-reset" data-summary-reset disabled>${say(l,'Reset example','उदाहरण रीसेट करें')} ↺</button></div></div><div class="in-demo-timing"><span data-summary-autonote>${say(l,'Plays automatically · click anywhere in the report to try','अपने आप चलता है · खुद आज़माने के लिए रिपोर्ट पर क्लिक करें')}</span><i aria-hidden="true"></i></div>
   <div id="in-live-inspector">${previewInspector(state,l)}</div>
   <p class="in-live-status" role="status" aria-atomic="true">${say(l,'Sample only. Your choices here aren’t saved.','यह सिर्फ़ उदाहरण है। यहाँ आपके जवाब सेव नहीं होते।')}</p>
  </div>
  <div class="in-live-overview"><p class="in-live-eyebrow">${homeIcon('spark')}${say(l,'SAMPLE SUMMARY','उदाहरण का सार')}</p>
   <div class="in-live-visual"><div class="in-gauge-explore"><button class="in-gauge-hit" type="button" data-summary-gauge aria-label="${say(l,'Explore the answers behind the strengths graph','मजबूतियों के ग्राफ से जुड़े जवाब देखें')}" aria-controls="in-live-inspector"></button><div id="in-home-gauge">${responseGaugeMarkup(state.counts,l,{sample:true})}</div></div>
   <div class="in-summary-groups" role="group" aria-label="${say(l,'Explore the sample summary','उदाहरण का सार देखें')}">${Object.entries(state.groups).map(([key,items])=>`<button type="button" data-summary-group="${key}" aria-pressed="${key===state.item.category}" aria-controls="in-live-inspector"><span class="in-summary-count">${items.length}</span><span>${previewCategories[key][l==='hi'?1:0]}</span></button>`).join('')}</div></div>
   <p class="in-gauge-note">${say(l,'Fictional sample · answer counts, not a health score','काल्पनिक उदाहरण · जवाबों की गिनती, स्वास्थ्य का माप नहीं')}</p>
  </div>
 </div>`;
}

// All languages share the same short path to the test and the optional preview.
export function innerlyHome({language:l='en'}={}){
 const native=l==='en'||l==='hi',t=siteCopy(l),n=narrative(l),hc=homeTopicTranslations[l];
 const text=(en,hi,localized)=>esc(native?say(l,en,hi):localized);
 const title=native?say(l,'How are you<br><span>really doing?</span>','आपका मन<br><span>सच में कैसा है?</span>'):esc(n.headline);
 const lead=text('Explore how you handle stress, decisions and relationships. Find one small step to try.','तनाव, फ़ैसलों और रिश्तों में अपनी आदतें समझें। एक छोटा कदम चुनें।',n.intro);
 const meta=text('36 questions · 8–12 minutes','36 सवाल · 8–12 मिनट',l==='zh'?'36 道题 · 8–12 分钟':hc?.[34]?.split('·').slice(0,2).join('·').trim());
 const sample=languageHref('./report-preview',l);
 const secondary=secondaryCopy(l);
 const guides=[
  ['./how-it-works',t.how],
  ['./faq',t.faq],
  ['./self-reflection-check-in',secondary.reflect],
  ['./journaling-prompts-for-overthinking',secondary.journal]
 ];
 const sampleLink=`<a class="welcome-sample" href="${sample}">${esc(t.sample)} <span aria-hidden="true">↗</span></a>`;
 const startButton=start(l);
 const intro=`<div class="welcome">
   <h1 id="in-hero-title">${title}</h1>
   <p class="welcome-lead">${lead}</p>
   <div class="welcome-actions">${startButton}${sampleLink}</div>
   <p class="welcome-meta">${meta} · ${esc(gateCopy(l).free)}</p>
   ${sproutInvite(l)}
  </div>`;
 const explorer=mindTopicExplorerMarkup(l,{
  intro,
  visual:`<div class="in-hero-thoughts" id="thought-waves">${thoughtWavesMarkup(l,'in-hero-title')}</div>`,
  actions:`${startButton}<button type="button" class="mh-secondary" data-topic-preview aria-haspopup="dialog">${text('Try a related question','इससे जुड़ा सवाल आज़माएँ',sproutPrompt(l))} ${arrow}</button>`
 });
 const preview=native?`<div id="in-report-sample">${homeReportPreview(l)}</div>`:localizedPreview(l,t);
 return `<div class="in-home in-new-home calm-home${native?'':' locale-home'}">
  ${explorer}
  <section class="in-report-section" id="mh-report-preview" aria-labelledby="in-report-heading">
   <div class="in-section-heading">
    <h2 id="in-report-heading">${text('See how one answer changes your report','एक जवाब बदलकर रिपोर्ट में फ़र्क देखें',t.sample)}</h2>
    <p>${esc(accessCopy(l).caption)}</p>
   </div>
   <div class="in-report-workspace">
    ${preview}
    <div class="in-preview-footer">
     ${startButton}
     <a class="in-sample-report-link" href="${sample}">${text('Read Sprout’s sample story and full report','स्प्राउट की कहानी और पूरी उदाहरण रिपोर्ट देखें',t.sample)} ↗</a>
    </div>
   </div>
  </section>
  <div data-home-testimonials></div>
  ${native?homeGivingMarkup(l):`<p class="in-charity-label">${esc(secondary.charity)}</p>`}
  <section class="welcome-guide">
   <div><h2>${text('Taking the test','टेस्ट कैसे होता है?',t.areas)}</h2>
    <p>${text('Choose how often each statement feels true. You can pause and come back.','हर सवाल में चुनें कि आपके साथ ऐसा कितनी बार होता है। आप बीच में रुक सकते हैं और बाद में लौट सकते हैं।',n.compatible)}</p>
    <nav class="welcome-guides" aria-label="${esc(t.guides)}">
     ${guides.map(([path,label])=>`<a href="${esc(languageHref(path,l))}">${esc(label)} <span aria-hidden="true">↗</span></a>`).join('')}
    </nav>
   </div>
   <div>
    <ol class="welcome-areas">${questionnaireLocale(l).dimensions.map((name,index)=>`<li>${homeIcon(['sun','loop','leaf','compass','connection','spark'][index])}${esc(name)}</li>`).join('')}</ol>
    <p>${esc(n.saved)} <a href="${languageHref('/privacy',l)}">${esc(t.privacy)} ↗</a></p>
    <p>${esc(n.limits)}</p>
   </div>
   <div class="guide-start">${startButton}</div>
  </section>
 </div>`;
}

function localizedPreview(language,t){
 const {counts}=homeReportPreviewState(sampleProfiles.everyday.answers,language);
 const f=new Intl.NumberFormat(language);
 const labels={support:t.strengths,focus:t.growth,varies:t.sometimes};
 return `<div class="zh-report-overview">
  <div class="locale-tiles">${Object.entries(labels).map(([key,label])=>`<dl class="locale-tile ${key}"><dt>${esc(label)}</dt><dd>${f.format(counts[key])}</dd></dl>`).join('')}</div>
  <small>${esc(homeTopicTranslations[language]?.[35]||'虚构示例 · 数字表示回答次数，并非健康评分')}</small>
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
   panel.querySelector('[data-summary-autonote]').textContent=mode==='interacting'?say(l,'Your turn · auto demo resumes after 5 seconds','अब आपकी बारी · 5 सेकंड बाद उदाहरण फिर चलेगा'):mode==='paused'?say(l,'Demo paused','उदाहरण रुका है'):mode==='waiting'?say(l,'Auto demo starts when the report is in view','रिपोर्ट दिखने पर उदाहरण अपने आप चलेगा'):say(l,'Plays automatically · click the report to try','अपने आप चलता है · खुद आज़माने के लिए क्लिक करें');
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
