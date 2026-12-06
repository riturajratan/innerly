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
 const showPanel=(container,id)=>{
  for(const panel of container.querySelectorAll('#report-details,#report-answer-lab,#report-findings'))panel.hidden=panel.id!==id;
 };
 const showGroup=(container,group,area)=>{
  showPanel(container,'report-findings');
  const panel=container.querySelector('#report-findings');panel.dataset.selectedGroup=group;panel.dataset.selectedArea=area??'';
  for(const detail of panel.querySelectorAll('[data-finding-group]')){
   detail.hidden=detail.dataset.findingGroup!==group;detail.open=!detail.hidden;
   let count=0;
   for(const link of detail.querySelectorAll('[data-source-question]')){link.hidden=area!==undefined&&Math.floor(Number(link.dataset.sourceQuestion)/6)!==area;if(!link.hidden)count++;}
   detail.querySelector('summary>strong').textContent=count;
  }
  panel.scrollIntoView({behavior:'instant',block:'nearest'});
 };
 const showArea=(container,index)=>{
  showPanel(container,'report-details');
  for(const article of container.querySelectorAll('[data-report-area-note]'))article.hidden=article.id!==`area-${index}`;
  container.querySelector(`#area-${index}`)?.scrollIntoView({behavior:'instant',block:'nearest'});
 };
 const openQuestion=(container,index)=>{
  const target=container.querySelector(`[data-source-index="${index}"]`);
  if(!target)return;
  showPanel(container,'report-answer-lab');
  for(const article of container.querySelectorAll('[data-source-index]'))article.hidden=article!==target;
  for(const area of container.querySelectorAll('[data-source-area]')){area.hidden=!area.contains(target);area.open=area.contains(target);}
  target.scrollIntoView({behavior:'instant',block:'nearest'});
  target.querySelector('select').focus({preventScroll:true});
 };
 const replace=(container,answers,message,focusIndex)=>{
  const language=container.dataset.reportLanguage,version=container.dataset.reportVersion;
  const original=JSON.parse(container.dataset.reportOriginal);
  const openAreas=[...container.querySelectorAll('[data-source-area][open]')].map(el=>el.dataset.sourceArea);
  const openSummary=[...container.querySelectorAll('.summary-findings>details')].map(el=>el.open);
  const modeStates=[...container.querySelectorAll('.category-graph-modes input:checked')].map(el=>el.id);
  const visiblePanel=[...container.querySelectorAll('#report-details,#report-answer-lab,#report-findings')].find(el=>!el.hidden)?.id;
  const selectedArea=container.querySelector('[data-report-area-note]:not([hidden])')?.id;
  const finding=container.querySelector('#report-findings')?.dataset;
  const y=window.scrollY;
  const template=document.createElement('template');
  template.innerHTML=consolidatedReportMarkup({answers,version},language,{original,changeMessage:message});
  const next=template.content.firstElementChild;
  container.replaceWith(next);
  for(const id of openAreas)next.querySelector(`[data-source-area="${id}"]`).open=true;
  next.querySelectorAll('.summary-findings>details').forEach((el,i)=>el.open=openSummary[i]);
  for(const id of modeStates){const input=next.querySelector(`[id="${id}"]`);if(input)input.checked=true;}
  if(visiblePanel==='report-answer-lab'&&focusIndex!==undefined)openQuestion(next,focusIndex);
  else if(visiblePanel==='report-findings')showGroup(next,finding.selectedGroup,finding.selectedArea===''?undefined:Number(finding.selectedArea));
  else if(visiblePanel==='report-details'&&selectedArea)showArea(next,Number(selectedArea.replace('area-','')));
  const focus=focusIndex===undefined?next.querySelector('[data-report-group]'):next.querySelector(`[data-report-answer="${focusIndex}"]`);
  focus?.focus({preventScroll:true});
  if(focusIndex===undefined)next.querySelector('.major-report-graph').scrollIntoView({behavior:'instant',block:'start'});
  else window.scrollTo({top:y,behavior:'instant'});
  fillAreaGuidance(next,reportSnapshot(answers,language,{allowSkips:true}),language);
 };
 root.addEventListener('click',event=>{
  const close=event.target.closest('[data-report-close]');
  if(close){const container=close.closest('[data-consolidated-report]');close.closest('section').hidden=true;container.querySelector('.major-report-graph').scrollIntoView({behavior:'instant',block:'start'});container.querySelector('[data-report-group]')?.focus({preventScroll:true});return;}
  const group=event.target.closest('[data-report-group]');
  if(group){showGroup(group.closest('[data-consolidated-report]'),group.dataset.reportGroup);return;}
  const segment=event.target.closest('[data-report-segment]');
  if(segment){const [index,group]=segment.dataset.reportSegment.split('-');showGroup(segment.closest('[data-consolidated-report]'),group,Number(index));return;}
  const area=event.target.closest('[data-report-area]');
  if(area){event.preventDefault();showArea(area.closest('[data-consolidated-report]'),Number(area.dataset.reportArea));return;}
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
