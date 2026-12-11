import {responseGaugeMarkup} from './response-gauge.mjs?v=5';
import {nextStepAction,actionIcon} from './next-step-copy.mjs?v=2';
import {reflectionMapMarkup} from './reflection-map-view.mjs?v=3';
import {answerInterpretation} from './answer-interpretations.mjs';
import {currentProfile,profileReading} from './current-profile.mjs';
import {loadExtendedCopy,localizedGuidance} from './extended-copy.mjs';
import {questionnaireLocale,workbookChoices,workbookQuestionsFor} from './innerly-v1-model.mjs';
import {narrative} from './site-narrative.mjs';
import {reportSnapshot} from './report-concept-view.mjs';
import {siteCopy} from './site-copy.mjs';

const areaColors=['#6284d7','#9a7cd4','#4d9e9a','#cd9450','#cd8298','#548fa7'];
const groups=['support','focus','varies'];
const editorialLanguage=language=>language==='en'||language==='hi';
const esc=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

export function sixAreaChartMarkup(snapshot,version,language='en'){
 const t=siteCopy(language),fullNames=questionnaireLocale(language,version).dimensions;
 const names=language==='en'?['Self-awareness','Thinking patterns','Emotional balance','Decision-making','Relationships','Resilience & growth']:language==='hi'?['खुद की समझ','सोच के तरीके','भावनात्मक संतुलन','निर्णय लेना','रिश्ते','तनाव और विकास']:fullNames;
 const labels={support:t.strengths,focus:t.growth,varies:t.sometimes};
 const number=new Intl.NumberFormat(language),hi=language==='hi';
 return `<section class="six-area-chart reflection-map-chart" id="six-areas" aria-labelledby="six-area-title" data-report-chart>
 <div class="major-graph-heading"><h2 id="six-area-title">${esc(hi?'आपकी पूरी तस्वीर':'Your complete picture')}</h2><span>36 ${esc(hi?'जवाब':'answers')} · 6 ${esc(t.areas)}</span></div>
 <div class="reflection-map-layout">${reflectionMapMarkup(snapshot,{names,labels,language,answersLabel:hi?'जवाब':'answers',mapLabel:hi?'छह पहलुओं में आपके जवाब':'Your answers across six areas'})}
 <div class="reflection-map-overview"><p class="reflection-map-eyebrow">${hi?'आपके जवाब, एक साथ':'YOUR ANSWERS, TOGETHER'}</p><ul class="reflection-map-legend">${groups.map(group=>`<li class="${group}"><button type="button" data-report-group="${group}" ${snapshot.counts[group]?'':'disabled'}><i aria-hidden="true"></i><strong>${number.format(snapshot.counts[group])}</strong><span>${esc(labels[group])}</span><b aria-hidden="true">↗</b></button></li>`).join('')}</ul><p class="reflection-map-note">${hi?'हर बिंदु एक जवाब है। सवाल देखने के लिए किसी पहलू या समूह को चुनें।':'Every dot is one answer. Choose an area or a group to explore.'}</p></div></div>
 <p class="major-graph-hint">${esc(hi?'आत्मचिंतन के लिए · चिकित्सकीय स्कोर नहीं':'A reflection of your answers · not a health score')}</p>
 </section>`;
}

export function reflectionProfileMarkup(snapshot,version,language='en'){
 const t=siteCopy(language),n=narrative(language);
 const localized=editorialLanguage(language);
 const complete=snapshot.items.every(item=>item.category!=='unanswered');
 const profile=complete?currentProfile(snapshot):null;
 const priority=profile?.priority||snapshot.areas.find(area=>area.next)?.next;
 const copy=localized&&profile?profileReading(profile,language):null;
 const practice=localized&&priority?answerInterpretation(priority,language).practice:n.step;
 const strongest=Math.max(...snapshot.areas.map(area=>area.supports.length));
 const anchorAreas=snapshot.areas.map((area,index)=>area.supports.length===strongest?index:-1).filter(index=>index!==-1);
 const names=questionnaireLocale(language,version).dimensions;
 const strengths=!localized&&strongest>=4&&anchorAreas.length<=2
  ?`<p><strong>${esc(t.strengths)}</strong> · ${anchorAreas.map(index=>esc(names[index])).join(' · ')}</p>`:'';
 return `<section class="six-report-profile" data-report-profile>
 ${copy?`<h2>${esc(copy.title)}</h2><p>${esc(copy.reading)}</p>`:strengths}
 <p class="six-report-step"><strong>${esc(t.nextStep)}</strong><span ${priority?`data-localized-next-step="${priority.index}"`:""}>${esc(practice)}</span></p>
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
 for(const [attribute,key] of [['data-area-meaning','meaning'],['data-area-practice','practice'],['data-localized-next-step','practice']]){
  for(const element of root.querySelectorAll(`[${attribute}]`)){
   const text=guide(Number(element.getAttribute(attribute)))?.[key];
   if(text)element.textContent=text;
  }
 }
}

export function consolidatedReportMarkup(report,language='en',{original=report.answers,changeMessage=''}={}){
 const snapshot=reportSnapshot(report.answers,language,{allowSkips:true});
 const hi=language==='hi',t=(en,hindi)=>hi?hindi:en,labels={support:siteCopy(language).strengths,focus:siteCopy(language).growth,varies:siteCopy(language).sometimes};
 const questions=workbookQuestionsFor(report.version),choices=workbookChoices(language);
 const originalSnapshot=reportSnapshot(original,language,{allowSkips:true});
 const changed=report.answers.filter((value,index)=>value!==original[index]).length;
 const evidence=items=>items.length?items.map(item=>`<a href="#source-question-${item.index}" data-source-question="${item.index}"><b>${esc(item.id)}</b> ${esc(questions[item.index].texts[language])}<strong>${esc(choices[item.value]??'–')}</strong></a>`).join(''):`<p>${t('No answers in this group.','इस समूह में कोई जवाब नहीं।')}</p>`;
 const profile=snapshot.items.every(item=>item.category!=='unanswered')?currentProfile(snapshot):null;
 const nextStep=profile?.priority||snapshot.areas.find(area=>area.next)?.next;
 const nextPractice=nextStep?(editorialLanguage(language)?answerInterpretation(nextStep,language).practice:narrative(language).step):'';
 const nextAction=nextStep?nextStepAction(nextStep.index,language):null;
 return `<div data-consolidated-report data-report-answers="${esc(JSON.stringify(report.answers))}" data-report-original="${esc(JSON.stringify(original))}" data-report-version="${esc(report.version)}" data-report-language="${esc(language)}">
 <div class="report-workspace"><div id="consolidated-summary" class="major-report-graph">${sixAreaChartMarkup(snapshot,report.version,language)}
 ${snapshot.items.every(item=>item.category!=='unanswered')?`<section class="report-strength-gauge" aria-labelledby="report-strength-gauge-title"><div class="report-strength-gauge-copy"><p>${t('YOUR ANSWERS AT A GLANCE','आपके जवाब एक नज़र में')}</p><h2 id="report-strength-gauge-title">${t('Strengths in your answers','आपके जवाबों में मजबूतियाँ')}</h2><span>${t('A count of answers in the strengths group, alongside your complete picture above.','ऊपर दी गई पूरी तस्वीर के साथ, मजबूतियों के समूह में आपके जवाबों की गिनती।')}</span><small>${t('A reflection of your answers · not a health score','आपके जवाबों की झलक · स्वास्थ्य स्कोर नहीं')}</small></div>${responseGaugeMarkup(snapshot.counts,language)}</section>`:''}
 ${nextStep?`<section class="report-next-step report-action-card" data-next-step-source="${nextStep.index}" aria-labelledby="report-next-step-title"><header><span class="report-next-step-icon">${actionIcon('leaf')}</span><div><p class="report-next-step-eyebrow">${t('YOUR NEXT SMALL STEP','आपका छोटा अगला कदम')}</p><h2 id="report-next-step-title">${esc(nextAction?.title||siteCopy(language).nextStep)}</h2></div></header>${nextAction?`<ol class="report-action-steps">${nextAction.steps.map((step,i)=>`<li><span>${actionIcon(i?'step':'note')}</span><p>${esc(step)}</p></li>`).join('')}</ol>`:`<p data-localized-next-step="${nextStep.index}">${esc(nextPractice)}</p>`}<button type="button" data-source-question="${nextStep.index}" aria-label="${t('See the answer behind this step','इस कदम का आधार देखें')}">${t('Why this step?','यह कदम क्यों?')} <span aria-hidden="true">↗</span></button></section>`:''}
 ${changed?`<div class="major-preview-status"><span>${t('Exploration preview','प्रयोग का प्रीव्यू')} · ${changed} ${t('changed','बदले')}</span><button type="button" data-report-reset>${t('Reset','रीसेट')}</button></div>`:''}</div>
 <aside class="report-side-panel" aria-label="${t('Related questions','संबंधित सवाल')}" hidden><section id="report-findings" class="major-report-panel" hidden><button type="button" class="report-panel-close" data-report-close>${t('Close ×','बंद करें ×')}</button><div class="summary-findings">${groups.map(group=>`<details class="summary-finding ${group}" data-finding-group="${group}"><summary><strong>${snapshot.counts[group]}</strong><span>${esc(labels[group])}</span></summary><div class="summary-evidence">${evidence(snapshot.items.filter(item=>item.category===group))}</div></details>`).join('')}</div></section>
 ${areaNotesMarkup(snapshot,report.version,language).replace('class="six-report-notes"','class="six-report-notes" hidden').replace('<h2 id="six-notes-title">','<button type="button" class="report-panel-close" data-report-close>'+t('Close ×','बंद करें ×')+'</button><h2 id="six-notes-title">')}

 <section class="report-answer-lab" id="report-answer-lab" hidden>
 <header class="report-inspector-heading"><div><p class="report-inspector-eyebrow">${t('INTERACTIVE PREVIEW','इंटरैक्टिव प्रीव्यू')}</p><h2 data-question-panel-title>${t('Related questions','संबंधित सवाल')}</h2></div><button type="button" class="report-panel-close" data-report-close>${t('Close ×','बंद करें ×')}</button></header>
 <p class="report-lab-notice">${t('Change an answer. Watch your summary update.','जवाब बदलें। अपना सारांश बदलते देखें।')}</p>
 <div class="report-live-totals">${groups.map(group=>`<span><b>${esc(labels[group])}</b><strong>${changed?`${originalSnapshot.counts[group]} → `:''}${snapshot.counts[group]}</strong></span>`).join('')}<a href="#consolidated-summary">${t('View updated summary ↑','अपडेट सारांश देखें ↑')}</a></div>
 <div class="report-inspector-questions">${snapshot.areas.map((area,index)=>{
  const name=language==='en'?['Self-awareness','Thinking patterns','Emotional balance','Decision-making','Relationships','Resilience & growth'][index]:questionnaireLocale(language,report.version).dimensions[index];
  return `<details class="report-source-area" data-source-area="${index}"><summary><span>${esc(name)}</span><span data-source-count>6</span></summary>${area.items.map(item=>{
   const guide=item.category==='unanswered'?null:answerInterpretation(item,hi?'hi':'en'),action=nextStepAction(item.index,language);
   return `<article class="report-source-question" id="source-question-${item.index}" data-source-index="${item.index}">
    <div class="report-question-meta"><span class="report-question-number">${esc(item.id)}</span><span class="report-answer-category ${item.category}">${esc(labels[item.category]??t('Not answered','जवाब नहीं दिया'))}</span></div>
    <label id="report-question-label-${item.index}" for="report-answer-${item.index}">${esc(questions[item.index].texts[language])}</label>
    <div class="report-response-field"><span id="report-answer-label-${item.index}" class="report-field-label">${t('Your answer','आपका जवाब')}</span><select id="report-answer-${item.index}" data-report-answer="${item.index}" aria-labelledby="report-question-label-${item.index} report-answer-label-${item.index}">${item.value===null?`<option value="" selected>${t('Not answered','जवाब नहीं दिया')}</option>`:''}${choices.map((choice,value)=>`<option value="${value}" ${value===item.value?'selected':''}>${esc(choice)}</option>`).join('')}</select></div>
    <p class="question-change-note">${report.answers[item.index]!==original[item.index]?esc(t(`Original: ${choices[original[item.index]]??'Not answered'} → Preview: ${choices[item.value]}`,`मूल: ${choices[original[item.index]]??'जवाब नहीं दिया'} → प्रीव्यू: ${choices[item.value]}`)):""}</p>
    ${guide&&['en','hi'].includes(language)?`<details class="report-answer-reading report-reading-fold"><summary>${t('What this answer suggests','इस जवाब से क्या समझ आता है')}</summary><p>${esc(guide.meaning)}</p></details><div class="report-question-step report-action-mini"><div class="report-action-mini-heading">${actionIcon('leaf')}<strong>${t('ONE SMALL NEXT STEP','एक छोटा अगला कदम')}</strong></div><p class="report-action-mini-title">${esc(action?.title||siteCopy(language).nextStep)}</p>${action?`<ol>${action.steps.map((step,i)=>`<li>${actionIcon(i?'step':'note')}<span>${esc(step)}</span></li>`).join('')}</ol>`:`<p>${esc(guide.practice)}</p>`}</div>`:''}
   </article>`;
  }).join('')}</details>`;
 }).join('')}</div>
 <div class="report-inspector-footer"><p role="status" class="report-change-status">${esc(changeMessage.split(/[।.]/)[0])}</p><button type="button" data-report-reset ${changed?'':'disabled'}>${t('Reset to original answers','मूल जवाब वापस लाएँ')}</button><p class="report-preview-note">${t('Preview only. Your saved answers stay unchanged.','केवल प्रीव्यू। सेव किए जवाब नहीं बदलेंगे।')}</p></div></section>
 </aside></div><details class="major-report-method"><summary>${t('How this graph works','यह ग्राफ कैसे बनता है')}</summary><p>${t('Each row contains six answers. Colours show supportive responses, room to grow and changing patterns. Tap a segment for its exact questions; change a response to explore the updated graph. These are reflection categories, not clinical scores.','हर पंक्ति में छह जवाब हैं। रंग मददगार आदतें, बेहतरी की जगह और बदलते पैटर्न बताते हैं। सवाल देखने के लिए रंग चुनें; जवाब बदलकर नया ग्राफ देखें। ये चिंतन के समूह हैं, चिकित्सकीय स्कोर नहीं।')}</p>${reflectionProfileMarkup(snapshot,report.version,language)}${answerRecordMarkup(report,language)}</details></div>`;
}
