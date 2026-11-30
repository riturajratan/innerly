import {secondaryCopy} from './site-secondary-copy.mjs';
import {siteCopy,languageHref} from './site-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {questionnaireLocale,workbookChoices,workbookQuestionsFor,workbookDimensions} from './innerly-v1-model.mjs';
import {reportSnapshot,escapeHTML as esc,sampleProfiles} from './report-concept-view.mjs';
import {communityStatsMarkup} from './community-stats.mjs?v=activity-4';
import {loadExtendedCopy,localizedGuidance} from './extended-copy.mjs';

export const usesLocalizedView=language=>language!=='en'&&language!=='hi';
const numbers=language=>new Intl.NumberFormat(language);
const categories=t=>({support:t.strengths,focus:t.growth,varies:t.sometimes});

export function localizedHomeMarkup(language){
 const t=siteCopy(language),n=narrative(language),f=numbers(language),locale=questionnaireLocale(language);
 const start=`<button type="button" class="mh-primary" data-action="begin">${esc(t.start)}</button>`;
 return `<div class="in-home in-new-home locale-home"><section class="in-hero">
 <div class="in-hero-copy"><h1>${esc(n.headline)}</h1><p class="in-lead">${esc(n.intro)}</p>
 <div class="in-hero-actions">${start}<a class="in-secondary" href="${languageHref('/report-preview',language)}">${esc(t.sample)}</a></div>
 <p class="in-hero-meta">${esc(n.guest)}</p></div>
 <div class="in-hero-scene"><img src="/assets/innerly-everyday-v2.webp" srcset="/assets/innerly-everyday-v2-800.webp 800w, /assets/innerly-everyday-v2.webp 1600w" sizes="(max-width:760px) 100vw, 1100px" width="1600" height="640" alt=""></div>
 <div class="in-hero-facts">${[[36,t.questions],[6,t.areas],[20,t.languages]].map(([value,label])=>`<div><b>${f.format(value)}</b><span>${esc(label)}</span></div>`).join('')}</div>
 </section>${communityStatsMarkup(language)}
 <section class="locale-section" id="mh-report-preview"><h2>${esc(t.sample)}</h2>
 <div class="locale-tiles">${summaryTiles(reportSnapshot(sampleProfiles.everyday.answers).counts,t,f)}</div>
 <a class="mh-secondary" href="${languageHref('/report-preview',language)}">${esc(t.view)}</a></section>
 <div data-home-testimonials></div><p class="in-charity-label">${esc(secondaryCopy(language).charity)}</p>
 <section class="locale-section"><h2>${esc(t.areas)}</h2><ol class="locale-dimensions">${locale.dimensions.map(name=>`<li>${esc(name)}</li>`).join('')}</ol></section>
 <section class="locale-section"><h2>${esc(t.how)}</h2><p>${esc(n.saved)}</p><p>${esc(n.compatible)}</p><p>${esc(n.limits)}</p>${start}</section></div>`;
}

function summaryTiles(values,t,f){
 return Object.entries(categories(t)).map(([key,label])=>`<dl class="locale-tile ${key}"><dt>${esc(label)}</dt><dd>${f.format(values[key])}</dd></dl>`).join('');
}

export function localizedReportMarkup(report,language,{sample=false,saved=false}={}){
 const t=siteCopy(language),n=narrative(language),f=numbers(language);
 const reportLocale=questionnaireLocale(language,report.version),choices=workbookChoices(language);
 const questions=workbookQuestionsFor(report.version);
 const snapshot=reportSnapshot(report.answers);
 const focused=snapshot.items.find(item=>item.category==='focus')||snapshot.items.find(item=>item.category==='varies')||snapshot.items[0];
 const strength=snapshot.items.find(item=>item.category==='support');
 const heading=sample?t.sample:t.reports;
 const date=report.createdAt?new Intl.DateTimeFormat(language,{dateStyle:'long'}).format(new Date(report.createdAt)):null;
 const tip=sample?n.step:undefined;
 const controls=sample?`<a class="mh-primary" href="${languageHref('/?start=1',language)}">${esc(t.start)}</a>`:`
 <button type="button" class="mh-secondary" data-action="history">${esc(t.reports)}</button>
 <button type="button" class="mh-secondary" data-action="share-report">${esc(t.share)}</button>`;
 return `<section class="locale-report">
 <header><h1>${esc(heading)}</h1>${date?`<time datetime="${esc(report.createdAt)}">${esc(date)}</time>`:''}<p>${esc(n.limits)}</p></header>
 <p id="mh-report-status" role="status"></p><div class="locale-actions">${controls}<button type="button" class="mh-secondary" ${sample?'data-locale-print':'data-action="print"'}>${esc(t.print)}</button>
 ${!sample&&saved?`<button type="button" class="mh-secondary" ${report.cloudId?'data-cloud-delete':'data-delete'}="${esc(report.id)}">${esc(t.remove)}</button>`:''}</div>
 <section class="locale-section"><h2>${esc(t.history)}</h2><div class="locale-tiles">${summaryTiles(snapshot.counts,t,f)}</div>
 <dl class="cs-highlights"><div><dt>${esc(t.strengths)}</dt><dd>${strength?esc(questions[strength.index].texts[language]):f.format(0)}</dd></div>
 <div><dt>${esc(t.areas)}</dt><dd>${esc(reportLocale.dimensions[Math.floor(focused.index/6)])}</dd></div>
 <div><dt>${esc(t.nextStep)}</dt><dd data-localized-next-step="${focused.index}">${esc(n.step)}</dd></div></dl>
 ${tip?`<p>${esc(tip)}</p>`:''}</section>
 ${workbookDimensions.map((area,index)=>`<details class="locale-answer-area"><summary>${esc(reportLocale.dimensions[index])}</summary>
 <ol start="${area.items[0]+1}">${area.items.map(i=>`<li><span>${esc(questions[i].texts[language])}</span> <strong>${esc(choices[report.answers[i]])}</strong><div class="locale-answer-guidance" data-localized-guidance="${i}"></div></li>`).join('')}</ol></details>`).join('')}
 </section>`;
}

export async function fillLocalizedGuidance(root,report,language){
 if(!await loadExtendedCopy(language)||!root.isConnected)return;
 const items=reportSnapshot(report.answers).items;
 const guide=index=>localizedGuidance(language,index,items[index].category);
 const next=root.querySelector('[data-localized-next-step]');
 if(next){
  const guidance=guide(Number(next.dataset.localizedNextStep));
  if(guidance)next.textContent=guidance.practice;
 }
 const label=siteCopy(language).nextStep;
 for(const element of root.querySelectorAll('[data-localized-guidance]')){
  const guidance=guide(Number(element.dataset.localizedGuidance));
  if(!guidance)continue;
  element.innerHTML=`<h3>${esc(guidance.title)}</h3><p>${esc(guidance.meaning)}</p><p><b>${esc(label)}</b><br>${esc(guidance.practice)}</p>`;
 }
}

export function fillLocalizedSampleGuidance(root,language){
 return fillLocalizedGuidance(root,{answers:sampleProfiles.everyday.answers},language);
}

export function localizedPublicMarkup(path,language){
 const t=siteCopy(language),n=narrative(language),c=secondaryCopy(language);
 const start=`<a class="mh-primary" href="${languageHref('/?start=1',language)}">${esc(t.start)}</a>`;
 const sample=`<a class="mh-secondary" href="${languageHref('/report-preview',language)}">${esc(t.sample)}</a>`;
 const sections=(pairs)=>pairs.map(([heading,text])=>`<section><h2>${esc(heading)}</h2><p>${esc(text)}</p></section>`).join('');
 if(path==='/report-preview')return localizedReportMarkup({answers:sampleProfiles.everyday.answers},language,{sample:true});
 if(path==='/faq')return `<header><h1>${esc(t.faq)}</h1></header>${sections([[t.start,n.guest],[t.reports,n.saved],[t.compare,n.compatible],[t.how,n.limits]])}<div class="locale-actions">${start}${sample}</div>`;
 const guide=path==='/self-reflection-check-in'?{title:c.reflect,items:[0,4,5,35]}:path==='/journaling-prompts-for-overthinking'?{title:c.journal,items:[6,7,10,31,32]}:null;
 if(guide){
  const questions=questionnaireLocale(language).questions;
  return `<header><h1>${esc(guide.title)}</h1><p>${esc(n.step)}</p></header>
  <section><ol class="locale-guide">${guide.items.map(index=>`<li>${esc(questions[index])}</li>`).join('')}</ol>
  <p>${esc(n.limits)}</p></section><div class="locale-actions">${start}${sample}</div>`;
 }
 if(path==='/how-it-works')return `<header><h1>${esc(t.how)}</h1><p>${esc(n.intro)}</p></header>${sections([[t.start,n.guest],[t.reports,n.saved],[t.compare,n.compatible],[t.nextStep,n.step],[t.sample,n.limits]])}<div class="locale-actions">${start}${sample}</div>`;
 return '';
}
