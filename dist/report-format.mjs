import {answerInterpretation} from './answer-interpretations.mjs';
import {questionnaireLocale,workbookQuestionsFor} from './innerly-v1-model.mjs';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Pick actual answers, preferring distinct areas. Sometimes is an invitation to
// explore context, not evidence of a problem or a clinical ranking.
export function reportPracticeItems(snapshot){
 const answered=snapshot.items.filter(item=>item.category!=='unanswered');
 const ordered=['focus','varies','support'].flatMap(group=>answered.filter(item=>item.category===group));
 const chosen=[],areas=new Set();
 for(const item of ordered){const area=Math.floor(item.index/6);if(!areas.has(area)){chosen.push(item);areas.add(area);}if(chosen.length===4)return chosen;}
 for(const item of ordered){if(!chosen.includes(item))chosen.push(item);if(chosen.length===4)break;}
 return chosen;
}
export function practicePlanMarkup(snapshot,language='en'){
 const hi=language==='hi',items=reportPracticeItems(snapshot);
 if(!items.length)return '';
 return `<section class="export-practice-plan"><header class="export-paper-brand"><strong>Know Your Mind</strong><span>${hi?'अभ्यास योजना':'PRACTICE PLAN'}</span></header><div class="export-section-kicker">${hi?'अभ्यास और विचार':'YOUR PRACTICE JOURNEY'}</div><h2>${hi?'चार सप्ताह की अभ्यास योजना':'Your four-week action plan'}</h2><p>${hi?'हर सप्ताह एक छोटा अभ्यास चुनें। अपनी गति से आगे बढ़ें।':'One small focus each week. Keep using earlier practices that help. Practice targets track attempts, not improvement.'}</p><div class="export-plan-grid">${items.map((item,i)=>{const guide=answerInterpretation(item,language);return `<article><span>${hi?'सप्ताह':'WEEK'} 0${i+1} · ${hi?'दिन':'DAYS'} ${i*7+1}–${i*7+7}</span><h3>${esc(guide.title)}</h3><p>${esc(guide.practice)}</p><small>${hi?'इस जवाब पर आधारित':'Based on'} ${esc(item.id)} · ${esc(item.response)}</small><p>${hi?'मेरा नोट':'My note'}: __________________________</p></article>`}).join('')}</div><div class="export-plan-review"><div class="export-followup-badge"><strong>29</strong><span>${hi?'दिन':'DAY'}</span></div><div class="export-followup-content"><span class="export-followup-kicker">${hi?'आपका अगला चेक-इन':'YOUR NEXT CHECK-IN'}</span><h3>${hi?'दिन 29 पर अपना चेक-इन दोहराएँ':'Come back on day 29'}</h3><p>${hi?'चार सप्ताह के बाद वही चेक-इन फिर करें। अपने जवाब और नोट्स देखें और तय करें कि आगे क्या जारी रखना है।':'Repeat the same check-in after four weeks. Compare your answers and notes, then choose what to continue.'}</p><p class="export-followup-dates"><span>${hi?'योजना शुरू':'Plan starts'}: ____________</span><span>${hi?'दोबारा चेक-इन (28 दिन बाद)':'Repeat date (start + 28 days)'}: ____________</span></p></div></div></section>`;
}
export function detailedAreasMarkup(snapshot,version,language='en'){
 const hi=language==='hi',names=questionnaireLocale(language,version).dimensions,questions=workbookQuestionsFor(version);
 return snapshot.areas.map((area,i)=>{const item=area.next,guide=item&&item.category!=='unanswered'?answerInterpretation(item,language):null;return `<section class="export-area-page"><header class="export-paper-brand"><strong>Know Your Mind</strong><span>${hi?'पहलू':'AREA'} ${i+1} / 6</span></header><h2>${esc(names[i])}</h2><div class="export-area-counts"><span class="is-support"><b>${area.supports.length}</b> ${hi?'मजबूतियाँ':'Strengths'}</span><span class="is-varies"><b>${area.varies.length}</b> ${hi?'कभी-कभी':'Sometimes'}</span><span class="is-focus"><b>${area.focuses.length}</b> ${hi?'आगे बढ़ने की गुंजाइश':'Room to grow'}</span></div><h3>${hi?'आपके छह जवाब':'Your six recorded answers'}</h3><ol class="export-answer-list">${area.items.map(answer=>`<li><span><b>${esc(answer.id)}</b> ${esc(questions[answer.index].texts[language]||questions[answer.index].texts.en)}</span><strong>${esc(answer.response)}</strong></li>`).join('')}</ol><p class="export-plan-note">${hi?'अधिक बार होना हमेशा बेहतर नहीं होता।':'Higher frequency is not always a strength; each answer depends on the question.'}</p>${guide?`<div class="export-area-insight"><h3>${hi?'यह जवाब क्या सुझाता है':'What this answer suggests'}</h3><p>${esc(guide.meaning)}</p><h3>${hi?'एक छोटा अगला कदम':'One practical next step'}</h3><p>${esc(guide.practice)}</p><small>${hi?'इस जवाब पर आधारित':'Based on'} ${esc(item.id)} · ${esc(item.response)}</small></div>`:''}</section>`}).join('');
}
