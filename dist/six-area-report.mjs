import {journeyCopy} from './journey-copy.mjs';
import {responseState} from './mental-language.mjs';
import {responseGaugeMarkup} from './response-gauge.mjs?v=5';
import {nextStepAction,actionIcon} from './next-step-copy.mjs?v=2';
import {sproutScene,flightFor} from './sprout-scene.mjs';
import {reflectionMapMarkup,mapKey} from './reflection-map-view.mjs?v=3';
import {answerInterpretation} from './answer-interpretations.mjs';
import {reflectionStory,storyLine,storyPair,storyPriority} from './reflection-story.mjs';
import {loadExtendedCopy,localizedGuidance} from './extended-copy.mjs';
import {questionnaireLocale,workbookChoices,workbookQuestionsFor} from './innerly-v1-model.mjs';
import {narrative} from './site-narrative.mjs';
import {reportSnapshot} from './report-concept-view.mjs';
import {siteCopy} from './site-copy.mjs';

const areaColors=['#6284d7','#9a7cd4','#4d9e9a','#cd9450','#cd8298','#548fa7'];
const groups=['support','focus','varies'];
const editorialLanguage=language=>language==='en'||language==='hi';
const esc=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

const views={
 en:['Map','List'],hi:['चार्ट','सूची'],zh:['图表','列表'],es:['Mapa','Lista'],fr:['Carte','Liste'],ar:['خريطة','قائمة'],bn:['মানচিত্র','তালিকা'],pt:['Mapa','Lista'],ru:['Карта','Список'],ur:['نقشہ','فہرست'],id:['Peta','Daftar'],de:['Karte','Liste'],ja:['マップ','一覧'],mr:['आलेख','यादी'],te:['చార్ట్','జాబితా'],tr:['Harita','Liste'],ta:['வரைபடம்','பட்டியல்'],vi:['Biểu đồ','Danh sách'],ko:['지도','목록'],it:['Mappa','Elenco']
};

function areaRows(snapshot,names,labels,number){
 return `<div class="map-rows">${snapshot.areas.map((area,i)=>{
  const counts=[area.supports.length,area.focuses.length,area.varies.length];
  const range=area.items[0].id+'–'+area.items.at(-1).id;
  const description=groups.map((key,index)=>labels[key]+' '+number.format(counts[index])).join(', ');
  return `<button type="button" data-area-row="${i}" aria-pressed="false" aria-controls="report-answer-lab" aria-label="${esc(names[i]+' · '+range+' · '+description)}">
   <span>${esc(names[i])}<small dir="ltr">${esc(range)}</small></span>
   ${groups.map((key,index)=>`<strong>${mapKey(key)}${number.format(counts[index])}</strong>`).join('')}
   <b aria-hidden="true">→</b></button>`;
 }).join('')}</div>`;
}

export function reportAreaNames(version,language){
 const fullNames=questionnaireLocale(language,version).dimensions;
 return language==='en'?['Self-awareness','Thinking patterns','Emotional balance','Decision-making','Relationships','Resilience & growth']:language==='hi'?['खुद की समझ','सोच के तरीके','भावनात्मक संतुलन','निर्णय लेना','रिश्ते','तनाव और विकास']:fullNames;
}

export function sixAreaChartMarkup(snapshot,version,language='en'){
 const t=siteCopy(language),names=reportAreaNames(version,language);
 const labels={support:t.strengths,focus:t.growth,varies:t.sometimes};
 const number=new Intl.NumberFormat(language),hi=language==='hi',localized=!editorialLanguage(language);
 const descriptions=hi
  ? {support:'मददगार आदतें',focus:'जहाँ थोड़ा ध्यान दे सकते हैं',varies:'जो स्थिति के साथ बदल सकता है'}
  : {support:'Patterns to draw on',focus:'Patterns worth a closer look',varies:'Patterns that may depend on the situation'};
 const modes=views[language]||views.en;
 const hint=localized?null:hi?'हर निशान एक जवाब है। छह जवाब देखने के लिए चार्ट में एक पहलू चुनें।':'Each symbol represents one answer. Select an area on the chart to see its six answers.';
 return `<section class="six-area-chart reflection-map-chart" id="six-areas" tabindex="-1" aria-labelledby="six-area-title" data-report-chart data-map-mode="map">
 <div class="major-graph-heading"><h2 id="six-area-title">${esc(localized?t.history+' · '+number.format(6)+' '+t.areas:hi?'छह पहलुओं में आपके जवाब':'Answers across six areas')}</h2>
 <div class="map-views" role="group" aria-labelledby="six-area-title">${['map','list'].map((view,i)=>`<button type="button" data-map-view="${view}" aria-current="${i===0}">${esc(modes[i])}</button>`).join('')}</div></div>
 ${hint?`<p class="report-chart-instructions"><span class="map-instruction">${esc(hint)}</span><span class="list-instruction">${hi?'हर पंक्ति एक पहलू के जवाबों की गिनती दिखाती है। छह जवाब देखने के लिए पंक्ति चुनें।':'Compare the counts in each row. Select an area to open its six answers.'}</span></p>`:''}
 <div class="reflection-map-layout">${reflectionMapMarkup(snapshot,{names,labels,language,answersLabel:localized?t.questions:hi?'जवाब':'answers',mapLabel:localized?t.areas:hi?'छह पहलुओं में आपके जवाब':'Your answers across six areas'})}
 ${areaRows(snapshot,names,labels,number)}
 <div class="reflection-map-overview">
  ${localized?'':`<p class="reflection-map-eyebrow">${hi?'समूह के अनुसार जवाब':'Answers by group'}</p>
  <p class="reflection-map-note">${hi?'सभी पहलुओं के मिलते-जुलते जवाब देखने के लिए एक समूह चुनें।':'Select a group to see matching answers from all six areas.'}</p>`}
  <ul class="reflection-map-legend">${groups.map(group=>`<li class="${group}"><button type="button" data-report-group="${group}" aria-pressed="false" aria-controls="report-answer-lab" ${snapshot.counts[group]?'':'disabled'}>
   ${mapKey(group)}<strong>${number.format(snapshot.counts[group])}</strong>
   <span>${esc(labels[group])}${editorialLanguage(language)?`<small>${esc(descriptions[group])}</small>`:''}</span>
   <b aria-hidden="true">→</b></button></li>`).join('')}</ul>
 </div></div>
 <p class="major-graph-hint">${esc(localized?narrative(language).limits:hi?'आत्मचिंतन के लिए · चिकित्सकीय स्कोर नहीं':'A reflection of your answers · not a health score')}</p>
 </section>`;
}

export function reflectionProfileMarkup(snapshot,version,language='en'){
 const t=siteCopy(language),n=narrative(language);
 const localized=editorialLanguage(language);
 const priority=storyPriority(snapshot);
 const pair=localized&&priority?[...new Set(storyPair(snapshot,priority))]:[];
 const choices=workbookChoices(language);
 const practice=localized&&priority?answerInterpretation(priority,language).practice:n.step;
 const strongest=Math.max(...snapshot.areas.map(area=>area.supports.length));
 const anchorAreas=snapshot.areas.map((area,index)=>area.supports.length===strongest?index:-1).filter(index=>index!==-1);
 const names=questionnaireLocale(language,version).dimensions;
 const strengths=!localized&&strongest>=4&&anchorAreas.length<=2
  ?`<p><strong>${esc(t.strengths)}</strong> · ${anchorAreas.map(index=>esc(names[index])).join(' · ')}</p>`:'';
 return `<section class="six-report-profile" data-report-profile>
 ${priority?`<div class="export-comic" aria-hidden="true">${[0,1,2,3].map(page=>sproutScene(page,flightFor(priority))).join('')}</div>`:''}
 ${pair.length?`<h2>${language==='hi'?'जवाबों से एक झलक':'Your story so far'}</h2>${pair.map(item=>`<p><strong>${item.id} · ${esc(choices[item.value])}</strong> — ${esc(storyLine(item,language))}</p>`).join('')}`:strengths}
 <p class="six-report-step"><strong>${esc(t.nextStep)}</strong><span ${priority?`data-localized-next-step="${priority.index}"`:""}>${esc(practice)}</span></p>
 ${pair.length?`<p>${language==='hi'?'कुछ हफ़्तों बाद फिर देखें। क्या आपका जवाब वही होगा?':'In a few weeks, revisit this answer. What still feels true?'}</p>`:''}
 <p class="six-report-limit">${esc(n.limits)}</p>
 </section>`;
}

export function categoryGraphMarkup(area,index,version,language='en'){
 const choices=workbookChoices(language),questions=workbookQuestionsFor(version);
 const mode=`category-graph-${index}`,hi=language==='hi';
 const points=area.items.map((item,j)=>item.category==='unanswered'?null:`${110+j*59},${166-item.value*34}`);
 const path=points.map((point,j)=>point?`${j&&points[j-1]?'L':'M'}${point}`:'').join(' ');
 return `<div class="category-graph" style="--category-color:${areaColors[index]}">
 <div class="category-graph-modes"><input type="radio" name="${mode}" id="${mode}-bars" checked><label for="${mode}-bars">${hi?'बार':'Bars'}</label><input type="radio" name="${mode}" id="${mode}-lines"><label for="${mode}-lines">${hi?'रेखाएँ':'Lines'}</label>
 <svg viewBox="0 0 450 210" role="img" aria-label="${esc(hi?'छह सवालों के जवाब; नीचे पूरा विवरण उपलब्ध है।':'Six question responses; exact answers follow below.')}">
 ${choices.map((label,i)=>`<line x1="90" x2="430" y1="${166-i*34}" y2="${166-i*34}" stroke="#dce8e7"/><text x="80" y="${170-i*34}" text-anchor="end">${esc(label)}</text>`).join('')}
 <path class="category-response-line" d="${path}"/>
 ${area.items.map((item,j)=>`<text x="${110+j*59}" y="192" text-anchor="middle">${esc(item.id)}</text>${item.category==='unanswered'?'':`<a href="#source-question-${item.index}" data-source-question="${item.index}" aria-label="${esc(item.id)}: ${esc(questions[item.index].texts[language])} — ${esc(choices[item.value])}"><g><title>${esc(questions[item.index].texts[language])}: ${esc(choices[item.value])}</title><rect class="category-response-bar" x="${98+j*59}" y="${166-item.value*34}" width="24" height="${Math.max(3,item.value*34)}" rx="5"/><circle cx="${110+j*59}" cy="${166-item.value*34}" r="5"/></g></a>`}`).join('')}</svg></div>
 <p class="category-graph-note">${esc(hi?'आवृत्ति सवाल पर निर्भर है। रेखाएँ अलग सवालों को जोड़ती हैं, समय के साथ प्रगति को नहीं।':'Frequency depends on the question. Lines connect separate questions, not progress over time.')}</p>
 <details class="category-graph-answers"><summary>${esc(hi?'इन 6 जवाबों का आधार देखें':'Explore the 6 source answers')}</summary>${area.items.map(item=>`<details><summary>${esc(item.id)} · ${esc(item.label)} · <strong>${esc(item.category==='unanswered'?(hi?'जवाब नहीं दिया':'Not answered'):choices[item.value])}</strong></summary><p>${esc(questions[item.index].texts[language])}</p><a href="#source-question-${item.index}" data-source-question="${item.index}">${esc(hi?'जवाब बदलकर असर देखें':'Try another answer →')}</a></details>`).join('')}</details></div>`;
}

export function areaNotesMarkup(snapshot,version,language='en'){
 const t=siteCopy(language),n=narrative(language),names=questionnaireLocale(language,version).dimensions;
 const questions=workbookQuestionsFor(version);
 return `<section class="six-report-notes" id="report-details" aria-labelledby="six-notes-title">
 <h2 id="six-notes-title">${esc(language==='en'?'What your six areas suggest':language==='hi'?'आपके छह पहलू क्या बताते हैं':t.areas)}</h2>
 <div class="six-report-note-grid">${snapshot.areas.map((area,index)=>{
  const item=area.next;
  if(!item)return `<article class="six-report-note" data-report-area-note id="area-${index}"><h3>${esc(names[index])}</h3>${categoryGraphMarkup(area,index,version,language)}<p>0 / ${area.items.length}</p></article>`;
  const guide=editorialLanguage(language)?answerInterpretation(item,language):null;
  return `<article class="six-report-note" data-report-area-note id="area-${index}">
  <h3>${esc(names[index])}</h3>${categoryGraphMarkup(area,index,version,language)}<p data-area-meaning="${item.index}">${esc(guide?.meaning||questions[item.index].texts[language])}</p>
  <a class="area-source-link" href="#source-question-${item.index}" data-source-question="${item.index}">${esc(item.id)} · ${esc(language==='hi'?'इस निष्कर्ष का आधार देखें':'See the answer behind this next step')}</a><p class="six-report-step"><strong>${esc(t.nextStep)}</strong><span data-area-practice="${item.index}">${esc(guide?.practice||n.step)}</span></p>
  </article>`;
 }).join('')}</div></section>`;
}

export function answerRecordMarkup(report,language='en'){
 const t=siteCopy(language),questions=workbookQuestionsFor(report.version),choices=workbookChoices(language);
 const names=questionnaireLocale(language,report.version).dimensions;
 return `<details class="six-answer-record"><summary>${esc(language==='en'?'Your 36 answers':language==='hi'?'आपके 36 जवाब':t.history)}</summary>
 ${names.map((name,index)=>`<section><h3>${esc(name)}</h3><ol start="${index*6+1}">${questions.slice(index*6,index*6+6).map((question,offset)=>`<li>${esc(question.texts[language])}<strong>${esc(choices[report.answers[index*6+offset]]??'–')}</strong></li>`).join('')}</ol></section>`).join('')}
 </details>`;
}

export async function fillAreaGuidance(root,snapshot,language){
 if(!root||editorialLanguage(language)||!await loadExtendedCopy(language)||!root.isConnected)return;
 const guide=index=>localizedGuidance(language,index,snapshot.items[index].category);
 for(const [attribute,key] of [['data-area-title','title'],['data-area-meaning','meaning'],['data-area-practice','practice'],['data-localized-next-step','practice']]){
  for(const element of root.querySelectorAll(`[${attribute}]`)){
   const text=guide(Number(element.getAttribute(attribute)))?.[key];
   if(text)element.textContent=text;
  }
 }
}

export function consolidatedReportMarkup(report,language='en',{original=report.answers,changeMessage=''}={}){
 const snapshot=reportSnapshot(report.answers,language,{allowSkips:true});
 const hi=language==='hi',local=!editorialLanguage(language);
 const copy=journeyCopy(language),ui=siteCopy(language),n=narrative(language);
 const t=(en,hindi,translated=en)=>local?translated:hi?hindi:en;
 const labels={support:ui.strengths,focus:ui.growth,varies:ui.sometimes};
 const missing=responseState(language,false);
 const questions=workbookQuestionsFor(report.version),choices=workbookChoices(language);
 const originalSnapshot=reportSnapshot(original,language,{allowSkips:true});
 const changed=report.answers.filter((value,index)=>value!==original[index]).length;
 const evidence=items=>items.length?items.map(item=>`<a href="#source-question-${item.index}" data-source-question="${item.index}"><b>${esc(item.id)}</b> ${esc(questions[item.index].texts[language])}<strong>${esc(choices[item.value]??'–')}</strong></a>`).join(''):`<p>${t('No answers in this group.','इस समूह में कोई जवाब नहीं।')}</p>`;
 const nextStep=storyPriority(snapshot);
 return `<div data-consolidated-report data-report-answers="${esc(JSON.stringify(report.answers))}" data-report-original="${esc(JSON.stringify(original))}" data-report-version="${esc(report.version)}" data-report-language="${esc(language)}">
 ${reflectionStory(snapshot,report.version,language,nextStep,changed)}
 <div class="report-workspace"><div id="consolidated-summary" class="major-report-graph">${sixAreaChartMarkup(snapshot,report.version,language)}
 ${snapshot.items.every(item=>item.category!=='unanswered')?`<section class="report-strength-gauge" aria-labelledby="report-strength-gauge-title"><div class="report-strength-gauge-copy"><p>${t('YOUR ANSWERS AT A GLANCE','आपके जवाब एक नज़र में',ui.history)}</p><h2 id="report-strength-gauge-title">${t('Strengths in your answers','आपके जवाबों में मजबूतियाँ',ui.strengths)}</h2><span>${t('A count of answers in the strengths group, alongside your complete picture above.','ऊपर दी गई पूरी तस्वीर के साथ, मजबूतियों के समूह में आपके जवाबों की गिनती।',copy.explain)}</span><small>${t('A reflection of your answers · not a health score','आपके जवाबों की झलक · स्वास्थ्य स्कोर नहीं',n.limits)}</small></div>${responseGaugeMarkup(snapshot.counts,language)}</section>`:''}
 ${changed?`<div class="major-preview-status"><span>${t('Exploration preview','प्रयोग का प्रीव्यू',copy.preview)} · ${new Intl.NumberFormat(language).format(changed)} ${t('changed','बदले','')}</span><button type="button" data-report-reset>${t('Reset','रीसेट',copy.reset)}</button></div>`:''}</div>
 <aside class="report-side-panel" aria-label="${t('Related questions','संबंधित सवाल',ui.questions)}" hidden><section id="report-findings" class="major-report-panel" hidden><button type="button" class="report-panel-close" data-report-close>${t('Close ×','बंद करें ×',ui.close+' ×')}</button><div class="summary-findings">${groups.map(group=>`<details class="summary-finding ${group}" data-finding-group="${group}"><summary><strong>${snapshot.counts[group]}</strong><span>${esc(labels[group])}</span></summary><div class="summary-evidence">${evidence(snapshot.items.filter(item=>item.category===group))}</div></details>`).join('')}</div></section>
 ${areaNotesMarkup(snapshot,report.version,language).replace('class="six-report-notes"','class="six-report-notes" hidden').replace('<h2 id="six-notes-title">','<button type="button" class="report-panel-close" data-report-close>'+t('Close ×','बंद करें ×',ui.close+' ×')+'</button><h2 id="six-notes-title">')}

 <section class="report-answer-lab" id="report-answer-lab" hidden>
 <header class="report-inspector-heading"><div><p class="report-inspector-eyebrow">${editorialLanguage(language)?t('ANSWER DETAILS','जवाबों का विवरण'):esc(siteCopy(language).history)}</p><h2 data-question-panel-title tabindex="-1" aria-live="polite">${t('Related questions','संबंधित सवाल',ui.questions)}</h2></div><button type="button" class="report-panel-close" data-report-close>${editorialLanguage(language)?t('Back to chart','चार्ट पर लौटें'):esc(siteCopy(language).close)} <span aria-hidden="true">↑</span></button></header>
 ${nextStep?`<button type="button" class="story-return" data-story-return>↑ ${esc(copy.backToStory)}</button>`:''}
 <p class="report-lab-notice">${esc(copy.notice)}</p>
 <div class="report-live-totals">${groups.map(group=>`<span><b>${esc(labels[group])}</b><strong>${changed?`${originalSnapshot.counts[group]} ${copy.arrow} `:''}${snapshot.counts[group]}</strong></span>`).join('')}<a href="#consolidated-summary">${t('View updated summary ↑','अपडेट सारांश देखें ↑',ui.history+' ↑')}</a></div>
 <div class="report-inspector-questions">${snapshot.areas.map((area,index)=>{
  const name=language==='en'?['Self-awareness','Thinking patterns','Emotional balance','Decision-making','Relationships','Resilience & growth'][index]:questionnaireLocale(language,report.version).dimensions[index];
  return `<details class="report-source-area" data-source-area="${index}"><summary><span>${esc(name)}</span><span data-source-count>6</span></summary>${area.items.map(item=>{
   const guide=item.category==='unanswered'?null:answerInterpretation(item,hi?'hi':'en'),action=nextStepAction(item.index,language);
   const previous=originalSnapshot.items[item.index].category;
   const groupChange=previous!==item.category
    ? [previous,item.category].filter(group=>labels[group]).map(group=>`<span>${esc(labels[group])} <b>${originalSnapshot.counts[group]} ${copy.arrow} ${snapshot.counts[group]}</b></span>`).join('')
    : '';
   return `<article class="report-source-question" id="source-question-${item.index}" data-source-index="${item.index}">
    <div class="report-question-meta"><span class="report-question-number">${esc(item.id)}</span><span class="report-answer-category ${item.category}">${esc(labels[item.category]??t('Not answered','जवाब नहीं दिया',missing))}</span></div>
    <label id="report-question-label-${item.index}" for="report-answer-${item.index}">${esc(questions[item.index].texts[language])}</label>
    <div class="report-response-field"><span id="report-answer-label-${item.index}" class="report-field-label">${esc(copy.answer)}</span><select id="report-answer-${item.index}" data-report-answer="${item.index}" aria-labelledby="report-question-label-${item.index} report-answer-label-${item.index}">${item.value===null?`<option value="" selected>${t('Not answered','जवाब नहीं दिया',missing)}</option>`:''}${choices.map((choice,value)=>`<option value="${value}" ${value===item.value?'selected':''}>${esc(choice)}</option>`).join('')}</select></div>
    <p class="question-change-note">${report.answers[item.index]!==original[item.index]?esc(`${copy.original}: ${choices[original[item.index]]??missing} ${copy.arrow} ${copy.preview}: ${choices[item.value]}`):""}</p>
    ${groupChange?`<div class="report-count-change" role="status">${groupChange}</div>`:''}
    ${guide&&local?`<details class="report-answer-reading report-reading-fold"><summary>${esc(copy.meaning)}</summary><p data-area-meaning="${item.index}">${esc(labels[item.category])}</p></details><div class="report-question-step report-action-mini"><strong>${esc(ui.nextStep)}</strong><p data-area-practice="${item.index}">${esc(n.step)}</p></div>`:''}
    ${guide&&['en','hi'].includes(language)?`<details class="report-answer-reading report-reading-fold"><summary>${esc(copy.meaning)}</summary><p>${esc(guide.meaning)}</p></details><div class="report-question-step report-action-mini"><div class="report-action-mini-heading">${actionIcon('leaf')}<strong>${t('ONE SMALL NEXT STEP','एक छोटा अगला कदम')}</strong></div><p class="report-action-mini-title">${esc(action?.title||siteCopy(language).nextStep)}</p>${action?`<ol>${action.steps.map((step,i)=>`<li>${actionIcon(i?'step':'note')}<span>${esc(step)}</span></li>`).join('')}</ol>`:`<p>${esc(guide.practice)}</p>`}</div>`:''}
   </article>`;
  }).join('')}</details>`;
 }).join('')}</div>
 <div class="report-inspector-footer"><p role="status" class="report-change-status">${esc(changeMessage.split(/[।.]/)[0])}</p><button type="button" data-report-reset ${changed?'':'disabled'}>${esc(copy.reset)}</button><p class="report-preview-note">${t('Preview only. Your saved answers stay unchanged.','केवल प्रीव्यू। सेव किए जवाब नहीं बदलेंगे।',copy.notice)}</p></div></section>
 </aside></div><details class="major-report-method"><summary>${t('How this graph works','यह ग्राफ कैसे बनता है',copy.method)}</summary><p>${t('Each section of the circle contains six answers. The shapes match the three groups beside the chart. How often you do something means different things for different questions. These groups are for reflection and have no clinical score.','गोले के हर हिस्से में छह जवाब हैं। निशान तीन समूहों से मेल खाते हैं। जवाब का अर्थ सवाल पर निर्भर करता है। ये चिंतन के समूह हैं, चिकित्सकीय स्कोर नहीं।',copy.explain+' '+n.limits)}</p>${reflectionProfileMarkup(snapshot,report.version,language)}${answerRecordMarkup(report,language)}</details></div>`;
}
