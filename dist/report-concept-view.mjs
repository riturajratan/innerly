import {responseGaugeMarkup} from './response-gauge.mjs?v=5';
import {currentProfileMarkup} from './current-profile.mjs?v=4';
import {answerInterpretation} from './answer-interpretations.mjs?v=1';
import {reportHighlightsMarkup,consolidatedDetailsMarkup} from './consolidated-insights.mjs?v=8';
import {siteHeaderMarkup} from './site-header-view.mjs?v=brand-1';
import {consolidatedReportMarkup,areaNotesMarkup,answerRecordMarkup,reflectionProfileMarkup,sixAreaChartMarkup} from './six-area-report.mjs?v=reflection-map-5';
import {workbookDimensions, workbookQuestions, workbookChoices, completeStoredWorkbook, completeWorkbook, makeWorkbookReport} from './innerly-v1-model.mjs?v=languages-1';
import {workbookAreaGuidance} from './innerly-v1-guidance.mjs?v=report-5';

export const sampleProfiles = {
 everyday: {name:'Everyday mix', description:'Some things come naturally. Others deserve a little more space.', answers:[3,3,1,2,4,3, 3,3,3,4,3,3, 2,1,2,3,3,3, 4,1,3,3,1,3, 3,1,2,1,4,2, 3,4,3,3,3,4]},
 busy: {name:'A demanding week', description:'A busier inner world, with familiar strengths to lean on.', answers:[2,2,3,2,3,2, 4,2,3,3,4,2, 1,3,1,4,2,2, 3,3,4,2,2,3, 3,3,1,3,3,1, 2,4,2,4,2,3]},
 grounded: {name:'A steadier week', description:'More supportive responses, with room to keep learning.', answers:[4,3,1,3,4,3, 1,4,1,4,2,4, 3,1,3,1,4,3, 4,1,2,4,1,4, 4,1,3,1,4,3, 4,2,4,1,3,4]}
};
export const areaDesign = [
 {name:'Self-awareness', caption:'Understanding what is happening within.', color:'#6284d7', light:'#edf2fd', icon:'sun'},
 {name:'Thinking patterns', caption:'The stories your mind returns to.', color:'#9a7cd4', light:'#f3eefb', icon:'orbit'},
 {name:'Emotional balance', caption:'Making room between feeling and reacting.', color:'#4d9e9a', light:'#eaf6f3', icon:'wave'},
 {name:'Decision-making', caption:'Moving forward with intention.', color:'#cd9450', light:'#fcf3e5', icon:'branch'},
 {name:'Relationships', caption:'Connecting while staying true to yourself.', color:'#cd8298', light:'#fcf0f4', icon:'link'},
 {name:'Resilience & growth', caption:'Finding your footing when life shifts.', color:'#548fa7', light:'#eaf4f8', icon:'leaf'}
];
export const categories = {
 support:{name:'Strengths to lean on', short:'Strength', color:'#6b9e83', light:'#edf7ef'},
 focus:{name:'Room for improvement', short:'Growth opportunity', color:'#cb827d', light:'#fff0ed'},
 varies:{name:'Patterns to explore', short:'Sometimes', color:'#bfa24f', light:'#fff8df'}
};
const keys = Object.keys(categories);
export function reportAreas(language='en'){
 const hi=[['खुद की समझ','अपने भीतर के अनुभव को समझना।'],['सोच के तरीके','मन किन विचारों पर लौटता है।'],['भावनाओं का संतुलन','भावना और प्रतिक्रिया के बीच जगह बनाना।'],['निर्णय लेना','सोच-समझकर आगे बढ़ना।'],['रिश्ते','खुद को समझते हुए दूसरों से जुड़ना।'],['तनाव से उबरना और सीखना','बदलाव के बीच अपना रास्ता खोजना।']];
 return areaDesign.map((area,i)=>({...area,...(language==='hi'?{name:hi[i][0],caption:hi[i][1]}:{})}));
}
export function reportCategories(language='en'){
 const hi={support:['आपकी मददगार आदतें','मजबूती'],focus:['बेहतरी की गुंजाइश','काम करने का अवसर'],varies:['समझने योग्य पैटर्न','कभी-कभी']};
 return Object.fromEntries(keys.map(k=>[k,{...categories[k],...(language==='hi'?{name:hi[k][0],short:hi[k][1]}:{})}]));
}
export const escapeHTML = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function reportSnapshot(answers,language='en',{allowSkips=false}={}){
 if(!(allowSkips?completeStoredWorkbook(answers):completeWorkbook(answers)))throw new Error('The sample needs all 36 frequency responses.');
 const areas=workbookDimensions.map(d=>workbookAreaGuidance(answers,d.id,language));
 const items=areas.flatMap(a=>a.items);
 return {areas,items,counts:Object.fromEntries(keys.map(k=>[k,items.filter(i=>i.category===k).length]))};
}
export function icon(name){
 const paths={search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',loop:'<path d="M20 7a8 8 0 0 0-14-2L3 8m0-5v5h5M4 17a8 8 0 0 0 14 2l3-3m0 5v-5h-5"/>',cloud:'<path d="M7 16a5 5 0 1 1 1-10 6 6 0 0 1 11 3 3.5 3.5 0 0 1 0 7M9 19l-1 3m6-3-1 3"/>',home:'<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',steps:'<path d="M3 20h6v-6h6V8h6V2"/>',ear:'<path d="M7 8a6 6 0 1 1 11 3c-1 2-4 3-4 5s-1 5-4 5-4-2-4-4M10 8a3 3 0 0 1 6 0c0 2-3 2-3 4"/>',handshake:'<path d="m2 9 4-5 5 2 3-1 4 1 4 5-4 7-4 3-8-6-4-6ZM11 6l-4 5 2 2 4-3 5 5M6 15l-2 2m5 0-2 2m5 0-2 2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18m-13 5 2 2 5-4"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',chat:'<path d="M21 11a8 8 0 0 1-8 8H7l-5 3 1.5-6A8 8 0 1 1 21 11Z"/><path d="M7 9h10M7 13h6"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',shield:'<path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5l8-3Z"/><path d="m8 11 3 3 5-5"/>',pause:'<circle cx="12" cy="12" r="9"/><path d="M9 8v8m6-8v8"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-35 12 12)"/><path d="M8 3c5-1 11 13 8 18"/>',wave:'<path d="M2 8c4-8 6 8 10 0s6 8 10 0M2 16c4-8 6 8 10 0s6 8 10 0"/>',branch:'<path d="M5 21v-7c0-4 12-4 12-8V2M5 3v3c0 4 12 4 12 8v7m-3-3 3 3 3-3M14 5l3-3 3 3"/>',link:'<path d="m9 15 6-6M8 17l-1 1a4.2 4.2 0 0 1-6-6l5-5a4.2 4.2 0 0 1 6 0m0 10a4.2 4.2 0 0 0 6 0l5-5a4.2 4.2 0 0 0-6-6l-1 1"/>',leaf:'<path d="M20 3C9 2 3 7 5 14c2 8 15 5 15-11ZM3 22 15 9"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z"/><path d="M17 11h1"/>',spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',check:'<path d="m5 12 4 4L19 6"/>'};
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.spark}</svg>`;
}
export function insightMarkup(area){
 const s=area.supports.find(item=>item.value>=3)||area.supports[0], f=area.focuses[0]||area.varies[0];
 return `<div class="insight support"><span>${icon('spark')} Strength to lean on</span><p>${s?escapeHTML(s.value<=1?`${s.response}: ${s.label.toLowerCase()}`:s.label):'Explore the responses that feel most supportive.'}</p></div><div class="insight ${f?.category||'varies'}"><span>${icon('branch')} ${area.focuses.length?'Room for improvement':'Worth exploring'}</span><p>${f?escapeHTML(f.label):'Keep noticing what helps in different situations.'}</p></div>`;
}
export function graphPath(area){return area.items.map((item,j)=>`${j?'L':'M'}${110+j*59},${166-item.value*34}`).join(' ');}
export function areaGraph(area,index,language='en'){
 const labels=reportCategories(language),design=reportAreas(language);
 return `<div class="response-chart-scroll" tabindex="0" role="region" aria-label="${escapeHTML(design[index].name)}"><svg class="response-chart" viewBox="0 0 450 202" aria-label="${escapeHTML(design[index].name)}: ${language==='hi'?'छह सवालों के जवाब। विवरण के लिए चुनें।':'six question responses. Select a bar or point for its exact question.'}">
 <g class="chart-grid">${workbookChoices(language).map((label,i)=>`<line x1="83" x2="429" y1="${166-i*34}" y2="${166-i*34}"/><text x="73" y="${170-i*34}" text-anchor="end">${label.split(' ').map((word,j)=>`<tspan x="73" dy="${j?13:0}">${escapeHTML(word)}</tspan>`).join('')}</text>`).join('')}</g>
 <path class="response-line" data-line="${index}" d="${graphPath(area)}"/>
 ${area.items.map((item,j)=>`<g class="chart-mark" data-question="${item.index}" role="button" tabindex="0" aria-label="${item.id}: ${escapeHTML(item.label)}. ${item.response}. ${labels[item.category].short}. ${language==='hi'?'सवाल देखें।':'View question.'}"><title>${escapeHTML(workbookQuestions[item.index].texts[language])} — ${item.response}</title><rect class="mark-target" x="${88+j*59}" y="15" width="44" height="184" fill="transparent"/><rect class="response-bar" data-bar="${item.index}" x="${98+j*59}" y="${166-item.value*34}" width="24" height="${Math.max(3,item.value*34)}" rx="7"/><circle class="response-point" data-point="${item.index}" cx="${110+j*59}" cy="${166-item.value*34}" r="5"/><text x="${110+j*59}" y="188" text-anchor="middle">${item.id}</text><circle data-status-dot="${item.index}" cx="${110+j*59}" cy="199" r="2.5" fill="${categories[item.category].color}"/></g>`).join('')}
 </svg></div>`;
}
export function questionReading(item){
 return `<span class="category-pill ${item.category}">${categories[item.category].short}</span><h3>${escapeHTML(answerInterpretation(item).title)}</h3><p>${escapeHTML(answerInterpretation(item).meaning)}</p><p class="reading-note">Based on “${escapeHTML(item.response)}” for this statement.</p><div class="reading-step"><span>ONE SMALL STEP</span><p>${escapeHTML(item.step)}</p></div><div class="reading-benefit"><span>WHAT THIS COULD HELP WITH</span><p>${escapeHTML(item.benefit)}</p></div>`;
}
export function planMarkup(snapshot){
 const choices=snapshot.areas.map(a=>a.next);
 return choices.map((item,i)=>`<article class="plan-item" style="--area:${areaDesign[i].color};--area-light:${areaDesign[i].light}"><div class="plan-icon">${icon(areaDesign[i].icon)}</div><div class="plan-copy"><span class="small-label">${escapeHTML(areaDesign[i].name)} · ${item.id}</span><h3>${escapeHTML(item.label)}</h3><p>${escapeHTML(item.step)}</p><div class="plan-benefit">${icon('arrow')}<span>${escapeHTML(item.benefit)}</span></div></div><label class="try-check"><input type="checkbox" data-tried="${item.id}"><span>${icon('check')}</span><b>Try this</b></label></article>`).join('');
}
export function responseTable(snapshot){return snapshot.items.map(i=>`<tr><td>${i.id}</td><td>${escapeHTML(workbookQuestions[i.index].texts.en)}</td><td>${i.response}</td><td>${categories[i.category].short}</td></tr>`).join('');}
export function focusItems(snapshot,category='support'){
 const items=snapshot.items.filter(i=>i.category===category);
 return items.length?items.map(i=>`<button data-question="${i.index}"><span>${i.id} · ${i.response}</span>${escapeHTML(i.label)} ${icon('arrow')}</button>`).join(''):'<p>No responses in this group for this sample. Try another profile.</p>';
}
export function conceptSampleReport(answers){return {...makeWorkbookReport(answers,{id:'innerly-concept-sample',createdAt:'2026-11-14T09:00:00Z',language:'en'}),illustrative:true};}
export function consolidatedSummaryMarkup(snapshot,language='en',{sample=false}={}){
 const t=(en,hi)=>language==='hi'?hi:en,labels=reportCategories(language);
 const metricLabels={support:t('Strengths','मजबूतियाँ'),focus:t('Room to grow','बेहतरी की गुंजाइश'),varies:t('Sometimes','कभी-कभी')};
 const dataMarkup=`<div class="cs-response-mix cs-gauge-mix">${responseGaugeMarkup(snapshot.counts,language,{sample})}<div class="cs-metrics" aria-label="${t('Your answer breakdown','आपके जवाबों का ब्योरा')}">${keys.map(k=>{const count=snapshot.counts[k],percent=Math.round(count/36*100);return `<button class="cs-metric ${k}" ${sample?'data-filter':'data-personal-group'}="${k}" aria-label="${escapeHTML(`${metricLabels[k]}: ${count} / 36 · ${percent}%. ${t('Explore answers','जवाब देखें')}`)}"><span class="cs-metric-label">${icon(k==='support'?'spark':k==='focus'?'leaf':'wave')}${metricLabels[k]}</span><span class="cs-metric-value"><strong>${count}<small>/ 36</small></strong><b>${percent}%</b></span><span class="cs-metric-track" aria-hidden="true"><i style="width:${count/36*100}%"></i></span></button>`;}).join('')}</div></div>
 <p class="cs-metric-note">${t('Share of your answers · not a health score or world rank','आपके जवाबों का अनुपात · health score या world rank नहीं')}</p>`;
 return `<section class="consolidated-summary" id="report-summary" aria-labelledby="cs-title">
 <div class="cs-overall"><div class="cs-overall-heading"><span class="cs-overall-icon">${icon('spark')}</span><div><p class="small-label">${t('YOUR ANSWERS, TOGETHER','आपके जवाब, एक साथ')}</p><h2 id="cs-title">${t('The person behind the answers.','इन जवाबों के पीछे आप।')}</h2></div><span class="cs-complete">${icon('check')}36 / 36</span></div>
 ${reportHighlightsMarkup(snapshot,{language,escapeHTML})}
 ${currentProfileMarkup(snapshot,{language,areas:reportAreas(language),icon,escapeHTML,dataMarkup})}
</div>
 ${consolidatedDetailsMarkup(snapshot,{language,areas:reportAreas(language),categories:labels,icon,escapeHTML})}</section>`;
}

export function sampleConceptContent(answers){
 const report=conceptSampleReport(answers),snapshot=reportSnapshot(answers);
 return consolidatedReportMarkup(report);
}

export function reportConceptPage(){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,follow"><meta name="description" content="Explore a fictional Know Your Mind report with a six-area chart and practical next steps.">
 <title>Sample reflection report | Know Your Mind</title><link rel="icon" type="image/svg+xml" href="assets/innerly-tab-icon.svg?v=2">
 <link rel="stylesheet" href="mental.css"><link rel="stylesheet" href="site-header.css?v=layout-3"><link rel="stylesheet" href="six-area-report.css?v=2"><link rel="stylesheet" href="report-export.css?v=six-areas-1"><link rel="stylesheet" href="response-gauge.css?v=2"></head><body>
 <a class="mh-skip-link" href="#report">Skip to report</a>${siteHeaderMarkup()}
 <main id="report" class="six-report">
 <header class="six-report-header" data-report-intro><h1>Sample reflection report</h1><p>Fictional responses shape Sprout’s flight. <span class="sample-screen-hint">Follow the paper plane or switch samples to change its path.</span></p></header>
 <div class="six-report-actions six-preview-controls"><label>Sample responses <select id="sample-profile">${Object.entries(sampleProfiles).map(([id,p])=>`<option value="${id}">${p.name}</option>`).join('')}</select></label>
 <a class="mh-primary" href="/?start=1">Start your check-in</a><button class="mh-secondary" data-print>Print / PDF</button></div>
 <div data-sample-content>${sampleConceptContent(sampleProfiles.everyday.answers)}</div></main>
 <footer class="public-footer"></footer>
 <script type="module" src="report-concept.mjs?v=six-areas-1"></script><script type="module" src="feedback.mjs?v=flow-1"></script><script type="module" src="site-header.mjs?v=six-areas-1"></script></body></html>`;
}
