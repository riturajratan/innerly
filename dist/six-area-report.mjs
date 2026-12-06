import {answerInterpretation} from './answer-interpretations.mjs';
import {currentProfile,profileReading} from './current-profile.mjs';
import {loadExtendedCopy,localizedGuidance} from './extended-copy.mjs';
import {questionnaireLocale,workbookChoices,workbookQuestionsFor} from './innerly-v1-model.mjs';
import {narrative} from './site-narrative.mjs';
import {siteCopy} from './site-copy.mjs';

const areaColors=['#6284d7','#9a7cd4','#4d9e9a','#cd9450','#cd8298','#548fa7'];
const groups=['support','focus','varies'];
const editorialLanguage=language=>language==='en'||language==='hi';
const esc=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

export function sixAreaChartMarkup(snapshot,version,language='en'){
 const t=siteCopy(language),names=questionnaireLocale(language,version).dimensions;
 const labels={support:t.strengths,focus:t.growth,varies:t.sometimes};
 const number=new Intl.NumberFormat(language);
 return `<section class="six-area-chart" id="six-areas" aria-labelledby="six-area-title" data-report-chart>
 <h2 id="six-area-title">${esc(t.areas)}</h2>
 <ul class="six-area-legend">${groups.map(group=>`<li class="${group}">${esc(labels[group])}</li>`).join('')}</ul>
 <ol class="six-area-rows">${snapshot.areas.map((area,index)=>{
  const counts={support:area.supports.length,focus:area.focuses.length,varies:area.varies.length};
  const answered=groups.reduce((total,group)=>total+counts[group],0);
  const size=`${number.format(answered)} / ${number.format(area.items.length)}`;
  const description=groups.map(group=>`${labels[group]}: ${number.format(counts[group])}`).join(', ')+(answered<area.items.length?` · ${size}`:'');
  return `<li><h3>${esc(names[index])}${answered<area.items.length?` <small>(${size})</small>`:""}</h3><div class="six-area-bar" role="img" aria-label="${esc(description)}">${groups.filter(group=>counts[group]).map(group=>`<span class="${group}" style="flex:${counts[group]}" title="${esc(labels[group])}" aria-hidden="true">${number.format(counts[group])}</span>`).join('')}</div></li>`;
 }).join('')}</ol>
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
 ${area.items.map((item,j)=>`<text x="${110+j*59}" y="192" text-anchor="middle">${esc(item.id)}</text>${item.category==='unanswered'?'':`<g><title>${esc(questions[item.index].texts[language])}: ${esc(choices[item.value])}</title><rect class="category-response-bar" x="${98+j*59}" y="${166-item.value*34}" width="24" height="${Math.max(3,item.value*34)}" rx="5"/><circle cx="${110+j*59}" cy="${166-item.value*34}" r="5"/></g>`}`).join('')}</svg></div>
 <p class="category-graph-note">${esc(hi?'आवृत्ति सवाल पर निर्भर है। रेखाएँ अलग सवालों को जोड़ती हैं, समय के साथ प्रगति को नहीं।':'Frequency depends on the question. Lines connect separate questions, not progress over time.')}</p>
 <div class="category-graph-answers">${area.items.map(item=>`<details><summary>${esc(item.id)} · ${esc(item.label)} · <strong>${esc(item.category==='unanswered'?(hi?'जवाब नहीं दिया':'Not answered'):choices[item.value])}</strong></summary><p>${esc(questions[item.index].texts[language])}</p></details>`).join('')}</div></div>`;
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
  <p class="six-report-step"><strong>${esc(t.nextStep)}</strong><span data-area-practice="${item.index}">${esc(guide?.practice||n.step)}</span></p>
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
