import {consolidatedReportMarkup,fillAreaGuidance} from './six-area-report.mjs';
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
 const openQuestion=(container,index)=>{
  const target=container.querySelector(`[data-source-index="${index}"]`);
  if(!target)return;
  target.closest('details').open=true;
  target.scrollIntoView({behavior:'instant',block:'center'});
  target.querySelector('select').focus({preventScroll:true});
 };
 const replace=(container,answers,message,focusIndex)=>{
  const language=container.dataset.reportLanguage,version=container.dataset.reportVersion;
  const original=JSON.parse(container.dataset.reportOriginal);
  const openAreas=[...container.querySelectorAll('[data-source-area][open]')].map(el=>el.dataset.sourceArea);
  const openSummary=[...container.querySelectorAll('.summary-findings>details')].map(el=>el.open);
  const modeStates=[...container.querySelectorAll('.category-graph-modes input:checked')].map(el=>el.id);
  const y=window.scrollY;
  const template=document.createElement('template');
  template.innerHTML=consolidatedReportMarkup({answers,version},language,{original,changeMessage:message});
  const next=template.content.firstElementChild;
  container.replaceWith(next);
  for(const id of openAreas)next.querySelector(`[data-source-area="${id}"]`).open=true;
  next.querySelectorAll('.summary-findings>details').forEach((el,i)=>el.open=openSummary[i]);
  for(const id of modeStates){const input=next.querySelector(`[id="${id}"]`);if(input)input.checked=true;}
  const focus=focusIndex===undefined?next.querySelector('[data-report-reset]'):next.querySelector(`[data-report-answer="${focusIndex}"]`);
  focus?.focus({preventScroll:true});
  window.scrollTo({top:y,behavior:'instant'});
  fillAreaGuidance(next,reportSnapshot(answers,language,{allowSkips:true}),language);
 };
 root.addEventListener('click',event=>{
  const area=event.target.closest('[data-report-area]');
  if(area){event.preventDefault();root.querySelector(`#area-${Number(area.dataset.reportArea)}`)?.scrollIntoView({behavior:'instant',block:'start'});return;}
  const source=event.target.closest('[data-source-question]');
  if(source){const container=source.closest('[data-consolidated-report]');if(container){event.preventDefault();openQuestion(container,Number(source.dataset.sourceQuestion));}return;}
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
