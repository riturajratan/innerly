import {journeyCopy} from './journey-copy.mjs';
import {responseState} from './mental-language.mjs';
import {consolidatedReportMarkup,fillAreaGuidance} from './six-area-report.mjs?v=reflection-map-5';
import {reportSnapshot} from './report-concept-view.mjs';
import {siteCopy} from './site-copy.mjs';

export function exploreReportAnswer(answers,index,value,language='en'){
 if(!Number.isInteger(index)||index<0||index>=36||!Number.isInteger(value)||value<0||value>4)throw new Error('Invalid question response.');
 const next=answers.slice();next[index]=value;
 const before=reportSnapshot(answers,language,{allowSkips:true}),after=reportSnapshot(next,language,{allowSkips:true});
 const labels=siteCopy(language),names={support:labels.strengths,focus:labels.growth,varies:labels.sometimes,unanswered:language==='en'?'Not answered':language==='hi'?'जवाब नहीं दिया':responseState(language,false)};
 const oldGroup=before.items[index].category,newGroup=after.items[index].category;
 const message=!['en','hi'].includes(language)?`Q${String(index+1).padStart(2,'0')} · ${names[oldGroup]} ${journeyCopy(language).arrow} ${names[newGroup]}`:language==='hi'
  ?`Q${String(index+1).padStart(2,'0')}: ${names[oldGroup]} → ${names[newGroup]}। ${oldGroup===newGroup?'आवृत्ति बदली; सारांश की गिनती समान है।':'सारांश की गिनती और इस पहलू का विवरण फिर से तैयार हुआ।'}`
  :`Q${String(index+1).padStart(2,'0')}: ${names[oldGroup]} → ${names[newGroup]}. ${oldGroup===newGroup?'Frequency updated; summary counts are unchanged.':'Summary counts and this area’s reading were recalculated.'}`;
 return {answers:next,before,after,message};
}

const restartScene=art=>{
 if(!art||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 // Restart via CSS so switching to reduced motion or print cancels even a replay.
 art.classList.add('sprout-restarting');
 void art.offsetWidth;
 art.classList.remove('sprout-restarting');
};

export function showStoryPage(container,page,focus=true){
 const story=container.querySelector('[data-story]');
 if(!story)return;
 const visible=story.querySelector('#story-page-'+page);
 if(!visible)return;
 for(const section of story.querySelectorAll('.story-page'))section.hidden=section!==visible;
 for(const button of story.querySelectorAll('.story-chapters button')){
  if(button.dataset.storyPage===page)button.setAttribute('aria-current','step');
  else button.removeAttribute('aria-current');
 }
 if(focus){
  // Also replay when coming back to a scene that was off screen during edits.
  restartScene(visible.querySelector('.story-art'));
  visible.querySelector('h2').focus({preventScroll:true});
  story.scrollIntoView({block:'start',behavior:'instant'});
 }
}

export function bindReportExploration(root){
 const setView=(container,mode)=>{
  const chart=container.querySelector('[data-report-chart]');
  chart.dataset.mapMode=mode;
  for(const button of chart.querySelectorAll('[data-map-view]'))button.setAttribute('aria-current',String(button.dataset.mapView===mode));
 };
 const showChart=container=>{
  const selected=[...container.querySelectorAll('[aria-pressed="true"]:not(:disabled)')].find(mark=>mark.getClientRects().length);
  const target=selected||container.querySelector('[data-report-group]:not(:disabled)');
  container.querySelector('.report-side-panel').hidden=true;
  delete container.dataset.reportSelection;
  delete container.dataset.reportHighlight;
  for(const mark of container.querySelectorAll('[aria-pressed="true"]'))mark.setAttribute('aria-pressed','false');
  for(const dot of container.querySelectorAll('[data-map-question]'))dot.classList.remove('is-current','is-muted');
  target?.focus({preventScroll:true});
  container.querySelector('[data-report-chart]').scrollIntoView({block:'start',behavior:'instant'});
 };
 const showQuestions=(container,indices,{selection='',focusIndex,align=true}={})=>{
  container.dataset.reportSelection=JSON.stringify(indices);
  container.dataset.reportHighlight=selection;
  container.querySelector('.report-side-panel').hidden=false;
  for(const panel of container.querySelectorAll('#report-details,#report-answer-lab,#report-findings'))panel.hidden=panel.id!=='report-answer-lab';
  for(const article of container.querySelectorAll('[data-source-index]'))article.hidden=!indices.includes(Number(article.dataset.sourceIndex));
  for(const area of container.querySelectorAll('[data-source-area]')){
   area.hidden=![...area.querySelectorAll('[data-source-index]')].some(article=>!article.hidden);
   area.open=!area.hidden;
   const count=area.querySelector("[data-source-count]");
   if(count)count.textContent=String([...area.querySelectorAll("[data-source-index]")].filter(article=>!article.hidden).length);
  }
  for(const mark of container.querySelectorAll('[data-report-segment],[data-report-group],[data-report-area],[data-area-row]')){
   const key=mark.dataset.reportSegment??mark.dataset.reportGroup??`area-${mark.dataset.reportArea??mark.dataset.areaRow}`;
   mark.setAttribute('aria-pressed',String(key===selection));
  }
  const panel=container.querySelector('.report-side-panel');
  const language=container.dataset.reportLanguage,hi=language==='hi';
  const labels=siteCopy(language);
  const groups={support:labels.strengths,focus:labels.growth,varies:labels.sometimes};
  const areaName=container.querySelector('[data-report-area][aria-pressed="true"]')?.dataset.areaName;
  const title=container.querySelector('[data-question-panel-title]');
  const count=new Intl.NumberFormat(language).format(indices.length);
  const label=areaName||groups[selection]||(language==='en'?'Related questions':hi?'संबंधित सवाल':labels.questions);
  title.textContent=indices.length===1&&areaName
   ? label+' · '+container.querySelector('[data-source-index]:not([hidden]) .report-question-number').textContent
   : label+' · '+count;
  // Keep the original selection editable even when an answer changes category.
  // The chart always reflects the latest group, including after a reset.
  let moved=false;
  for(const dot of container.querySelectorAll('[data-map-question]')){
   const index=Number(dot.dataset.mapQuestion);
   const match=groups[selection]?dot.dataset.mapCategory===selection:indices.includes(index);
   if(!match&&indices.includes(index))moved=true;
   dot.classList.toggle('is-muted',!match);
   dot.classList.toggle('is-current',index===focusIndex);
  }
  const notice=panel.querySelector('.report-lab-notice');
  notice.dataset.initialText??=notice.textContent;
  notice.textContent=notice.dataset.initialText;
  if(moved){
   title.textContent=label;
   notice.textContent=!['en','hi'].includes(language)?journeyCopy(language).refresh:hi
    ? 'मूल चयन में बदलाव दिख रहे हैं। नई सूची के लिए समूह फिर चुनें।'
    : 'You’re editing the original selection. Select the group again to see its updated list.';
  }
  if(align){
   panel.scrollTop=0;
   const compact=window.matchMedia('(max-width:900px)').matches;
   const target=compact?panel:container.querySelector('.report-workspace');
   target.scrollIntoView({block:'start',behavior:'instant'});
   title.focus({preventScroll:true});
  }
  if(focusIndex!==undefined)container.querySelector(`[data-report-answer="${focusIndex}"]`)?.focus({preventScroll:true});
 };
 const selectGroup=(container,group,area)=>{
  const snapshot=reportSnapshot(JSON.parse(container.dataset.reportAnswers),container.dataset.reportLanguage,{allowSkips:true});
  const indices=snapshot.items.filter(item=>item.category===group&&(area===undefined||Math.floor(item.index/6)===area)).map(item=>item.index);
  showQuestions(container,indices,{selection:area===undefined?group:`${area}-${group}`});
 };
 const replace=(container,answers,message,focusIndex)=>{
  const language=container.dataset.reportLanguage,version=container.dataset.reportVersion;
  const original=JSON.parse(container.dataset.reportOriginal);
  const indices=container.dataset.reportSelection?JSON.parse(container.dataset.reportSelection):null;
  const selection=container.dataset.reportHighlight||'';
  const panelScroll=container.querySelector('.report-side-panel').scrollTop;
  const y=window.scrollY;
  const template=document.createElement('template');
  template.innerHTML=consolidatedReportMarkup({answers,version},language,{original,changeMessage:message});
  const next=template.content.firstElementChild;
  const chapter=container.querySelector('[aria-current="step"]')?.dataset.storyPage;
  const offset=container.querySelector('.report-workspace').getBoundingClientRect().top;
  setView(next,container.querySelector('[data-report-chart]').dataset.mapMode);
  container.replaceWith(next);
  if(chapter)showStoryPage(next,chapter,false);
  if(indices){
   const group=next.querySelector('[data-report-group="'+selection+'"]');
   // A reset restores group membership as well as its original total.
   const restored=focusIndex===undefined&&group
    ? [...next.querySelectorAll('[data-map-category="'+selection+'"]')].map(dot=>Number(dot.dataset.mapQuestion))
    : indices;
   if(restored.length)showQuestions(next,restored,{selection,focusIndex,align:false});
  }
  next.querySelector('.report-side-panel').scrollTop=panelScroll;
  if(focusIndex===undefined){
   const panel=next.querySelector('.report-side-panel');
   if(panel.hidden)showChart(next);
   else{
    panel.scrollTop=0;
    next.querySelector('[data-question-panel-title]').focus({preventScroll:true});
    panel.scrollIntoView({block:'start',behavior:'instant'});
   }
  }else window.scrollTo({top:y+next.querySelector('.report-workspace').getBoundingClientRect().top-offset,behavior:'instant'});
  const row=next.querySelector(`[data-map-question="${focusIndex}"]`);
  if(row&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate([{opacity:.2,transform:'scale(.8)'},{opacity:1,transform:'scale(1)'}],{duration:650});
  fillAreaGuidance(next,reportSnapshot(answers,language,{allowSkips:true}),language);
 };
 root.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&event.target.closest('.report-side-panel')){showChart(event.target.closest('[data-consolidated-report]'));return;}
  if(event.key===' '&&event.target.matches('.reflection-map-area')){event.preventDefault();event.target.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));}
 });
 root.addEventListener('click',event=>{
  const replay=event.target.closest('.sprout-replay,.checkin-comic .checkin-frame');
  if(replay){
   restartScene(replay.closest('.story-art'));
   return;
  }
  const page=event.target.closest('[data-story-page],[data-story-return]');
  if(page){
   const container=page.closest('[data-consolidated-report]');
   if(page.hasAttribute('data-story-return'))showChart(container);
   showStoryPage(container,page.dataset.storyPage??container.querySelector('[aria-current="step"]')?.dataset.storyPage);
   return;
  }
  const close=event.target.closest('[data-report-close]');
  if(close){showChart(close.closest('[data-consolidated-report]'));return;}
  const group=event.target.closest('[data-report-group]');
  if(group){selectGroup(group.closest('[data-consolidated-report]'),group.dataset.reportGroup);return;}
  const segment=event.target.closest('[data-report-segment]');
  if(segment){const [index,group]=segment.dataset.reportSegment.split('-');selectGroup(segment.closest('[data-consolidated-report]'),group,Number(index));return;}
  const view=event.target.closest('[data-map-view]');
  if(view){setView(view.closest('[data-consolidated-report]'),view.dataset.mapView);return;}
  const area=event.target.closest('[data-report-area],[data-area-row]');
  if(area){event.preventDefault();const index=Number(area.dataset.reportArea??area.dataset.areaRow);showQuestions(area.closest('[data-consolidated-report]'),Array.from({length:6},(_,i)=>index*6+i),{selection:`area-${index}`});return;}
  const source=event.target.closest('[data-source-question]');
  if(source){const container=source.closest('[data-consolidated-report]');if(container){event.preventDefault();const index=Number(source.dataset.sourceQuestion);showQuestions(container,[index],{selection:`area-${Math.floor(index/6)}`,focusIndex:index});}return;}
  const reset=event.target.closest('[data-report-reset]');
  if(reset){const container=reset.closest('[data-consolidated-report]');replace(container,JSON.parse(container.dataset.reportOriginal),container.dataset.reportLanguage==='hi'?'मूल जवाब वापस आ गए।':container.dataset.reportLanguage==='en'?'Original answers restored.':journeyCopy(container.dataset.reportLanguage).original);}
 });
 root.addEventListener('change',event=>{
  if(event.target.matches('.story-practice input')){
   const story=event.target.closest('[data-story]');
   const picks=story.querySelectorAll('.story-practice input');
   const reminder=story.querySelector('.story-reminder');
   reminder.hidden=![...picks].some(input=>input.checked);
   story.querySelector('.story-choose').hidden=!reminder.hidden;
   reminder.querySelectorAll('li').forEach((line,i)=>line.hidden=!picks[i].checked);
   return;
  }
  const select=event.target.closest('[data-report-answer]');
  if(!select||select.value==='')return;
  const container=select.closest('[data-consolidated-report]'),index=Number(select.dataset.reportAnswer);
  const update=exploreReportAnswer(JSON.parse(container.dataset.reportAnswers),index,Number(select.value),container.dataset.reportLanguage);
  replace(container,update.answers,update.message,index);
 });
}
