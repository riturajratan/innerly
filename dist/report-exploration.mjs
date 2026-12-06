import {consolidatedReportMarkup,fillAreaGuidance} from './six-area-report.mjs?v=reflection-map-3';
import {reportSnapshot} from './report-concept-view.mjs';
import {siteCopy} from './site-copy.mjs';

export function exploreReportAnswer(answers,index,value,language='en'){
 if(!Number.isInteger(index)||index<0||index>=36||!Number.isInteger(value)||value<0||value>4)throw new Error('Invalid question response.');
 const next=answers.slice();next[index]=value;
 const before=reportSnapshot(answers,language,{allowSkips:true}),after=reportSnapshot(next,language,{allowSkips:true});
 const labels=siteCopy(language),names={support:labels.strengths,focus:labels.growth,varies:labels.sometimes,unanswered:language==='hi'?'जवाब नहीं दिया':'Not answered'};
 const oldGroup=before.items[index].category,newGroup=after.items[index].category;
 const message=language==='hi'
  ?`Q${String(index+1).padStart(2,'0')}: ${names[oldGroup]} → ${names[newGroup]}। ${oldGroup===newGroup?'आवृत्ति बदली; सारांश की गिनती समान है।':'सारांश की गिनती और इस पहलू का विवरण फिर से तैयार हुआ।'}`
  :`Q${String(index+1).padStart(2,'0')}: ${names[oldGroup]} → ${names[newGroup]}. ${oldGroup===newGroup?'Frequency updated; summary counts are unchanged.':'Summary counts and this area’s reading were recalculated.'}`;
 return {answers:next,before,after,message};
}

export function bindReportExploration(root){
 const fitInspector=container=>{
  const panel=container.querySelector('.report-side-panel');
  if(!panel||panel.hidden)return;
  if(window.matchMedia('(min-width:701px)').matches){
   const bottom=container.querySelector('.report-workspace').getBoundingClientRect().bottom;
   panel.style.maxHeight=`${Math.max(240,Math.min(window.innerHeight-134,bottom-110))}px`;
  }else panel.style.removeProperty('max-height');
 };
 let fitFrame=0;
 const queueFit=()=>{
  if(fitFrame)return;
  fitFrame=requestAnimationFrame(()=>{fitFrame=0;root.querySelectorAll('[data-consolidated-report]').forEach(fitInspector);});
 };
 window.addEventListener('scroll',queueFit,{passive:true});
 window.addEventListener('resize',queueFit);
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
  for(const mark of container.querySelectorAll('[data-report-segment],[data-report-group],[data-report-area]')){
   const key=mark.dataset.reportSegment??mark.dataset.reportGroup??`area-${mark.dataset.reportArea}`;
   mark.setAttribute('aria-pressed',String(key===selection));
  }
  for(const dot of container.querySelectorAll('[data-map-question]'))dot.classList.toggle('is-current',Number(dot.dataset.mapQuestion)===focusIndex);
  const title=container.querySelector('[data-question-panel-title]');
  title.textContent=container.dataset.reportLanguage==='hi'?`संबंधित सवाल · ${indices.length}`:`Related questions · ${indices.length}`;
  // A next-step link can be near the bottom of the graph. Keep the inspector
  // heading below the site header without moving the user's page position.
  fitInspector(container);
  if(align&&window.matchMedia('(max-width:700px)').matches){
   const top=container.querySelector('.report-workspace').getBoundingClientRect().top+window.scrollY-132;
   window.scrollTo({top:Math.max(0,top),behavior:'instant'});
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
  container.replaceWith(next);
  if(indices)showQuestions(next,indices,{selection,focusIndex,align:false});
  next.querySelector('.report-side-panel').scrollTop=panelScroll;
  if(focusIndex===undefined)next.querySelector('[data-report-group]')?.focus({preventScroll:true});
  window.scrollTo({top:y,behavior:'instant'});
  const row=next.querySelector(`[data-map-question="${focusIndex}"]`);
  if(row&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate([{opacity:.2,transform:'scale(.8)'},{opacity:1,transform:'scale(1)'}],{duration:650});
  fillAreaGuidance(next,reportSnapshot(answers,language,{allowSkips:true}),language);
 };
 root.addEventListener('keydown',event=>{
  if(event.key===' '&&event.target.matches('.reflection-map-area')){event.preventDefault();event.target.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));}
 });
 root.addEventListener('click',event=>{
  const close=event.target.closest('[data-report-close]');
  if(close){const container=close.closest('[data-consolidated-report]');container.querySelector('.report-side-panel').hidden=true;delete container.dataset.reportSelection;delete container.dataset.reportHighlight;for(const mark of container.querySelectorAll('[aria-pressed]'))mark.setAttribute('aria-pressed','false');for(const dot of container.querySelectorAll('.reflection-map-dot.is-current'))dot.classList.remove('is-current');container.querySelector('[data-report-group]')?.focus({preventScroll:true});return;}
  const group=event.target.closest('[data-report-group]');
  if(group){selectGroup(group.closest('[data-consolidated-report]'),group.dataset.reportGroup);return;}
  const segment=event.target.closest('[data-report-segment]');
  if(segment){const [index,group]=segment.dataset.reportSegment.split('-');selectGroup(segment.closest('[data-consolidated-report]'),group,Number(index));return;}
  const area=event.target.closest('[data-report-area]');
  if(area){event.preventDefault();const index=Number(area.dataset.reportArea);showQuestions(area.closest('[data-consolidated-report]'),Array.from({length:6},(_,i)=>index*6+i),{selection:`area-${index}`});return;}
  const source=event.target.closest('[data-source-question]');
  if(source){const container=source.closest('[data-consolidated-report]');if(container){event.preventDefault();const index=Number(source.dataset.sourceQuestion);showQuestions(container,[index],{selection:`area-${Math.floor(index/6)}`,focusIndex:index});}return;}
  const reset=event.target.closest('[data-report-reset]');
  if(reset){const container=reset.closest('[data-consolidated-report]');replace(container,JSON.parse(container.dataset.reportOriginal),container.dataset.reportLanguage==='hi'?'मूल जवाब वापस आ गए।':'Original answers restored.');}
 });
 root.addEventListener('change',event=>{
  const select=event.target.closest('[data-report-answer]');
  if(!select||select.value==='')return;
  const container=select.closest('[data-consolidated-report]'),index=Number(select.dataset.reportAnswer);
  const update=exploreReportAnswer(JSON.parse(container.dataset.reportAnswers),index,Number(select.value),container.dataset.reportLanguage);
  replace(container,update.answers,update.message,index);
 });
}
