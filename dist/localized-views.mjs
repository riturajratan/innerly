import {secondaryCopy} from './site-secondary-copy.mjs';
import {siteCopy,languageHref} from './site-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {questionnaireLocale} from './innerly-v1-model.mjs';
import {conceptSampleReport,reportSnapshot,escapeHTML as esc,sampleProfiles} from './report-concept-view.mjs';
import {communityStatsMarkup} from './community-stats.mjs?v=compact-1';
import {consolidatedReportMarkup,areaNotesMarkup,answerRecordMarkup,fillAreaGuidance,reflectionProfileMarkup,sixAreaChartMarkup} from './six-area-report.mjs?v=reflection-map-3';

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

export function localizedReportMarkup(report,language,{sample=false,saved=false,sampleControls=''}={}){
 const t=siteCopy(language);
 const snapshot=reportSnapshot(report.answers,language,{allowSkips:true});
 const date=report.createdAt?new Intl.DateTimeFormat(language,{dateStyle:'long'}).format(new Date(report.createdAt)):null;
 const controls=sample?`<a class="mh-primary" href="${languageHref('/?start=1',language)}">${esc(t.start)}</a>`:`
 <button type="button" class="mh-secondary" data-action="history">${esc(t.reports)}</button>
 <button type="button" class="mh-secondary" data-action="share-report">${esc(t.share)}</button>`;
 return `<section class="six-report">
 <header class="six-report-header" data-report-intro>${date?`<time datetime="${esc(report.createdAt)}">${esc(date)}</time>`:''}<h1>${esc(sample?t.sample:t.reports)}</h1></header>
 <div class="six-report-actions">${controls}<button type="button" class="mh-secondary" ${sample?'data-locale-print':'data-action="print"'}>${esc(t.print)}</button>
 ${!sample&&saved?`<button type="button" class="mh-secondary" ${report.cloudId?'data-cloud-delete':'data-delete'}="${esc(report.id)}">${esc(t.remove)}</button>`:''}${sampleControls}</div>
 <p id="mh-report-status" role="status"></p>
 ${consolidatedReportMarkup(report,language)}</section>`;
}

export function fillLocalizedGuidance(root,report,language){
 return fillAreaGuidance(root,reportSnapshot(report.answers,language,{allowSkips:true}),language);
}

export function fillLocalizedSampleGuidance(root,language){
 return fillLocalizedGuidance(root,{answers:sampleProfiles.everyday.answers},language);
}

export function localizedPublicMarkup(path,language){
 const t=siteCopy(language),n=narrative(language),c=secondaryCopy(language);
 const start=`<a class="mh-primary" href="${languageHref('/?start=1',language)}">${esc(t.start)}</a>`;
 const sample=`<a class="mh-secondary" href="${languageHref('/report-preview',language)}">${esc(t.sample)}</a>`;
 const sections=(pairs)=>pairs.map(([heading,text])=>`<section><h2>${esc(heading)}</h2><p>${esc(text)}</p></section>`).join('');
 if(path==='/report-preview')return localizedReportMarkup(conceptSampleReport(sampleProfiles.everyday.answers),language,{sample:true});
 if(path==='/faq'&&language==='hi'){
  const questions=[
   ['रिपोर्ट से क्या पता चलेगा?','खुद की समझ, सोचने के तरीके, भावनाओं का संतुलन, निर्णय, रिश्ते और मुश्किलों का सामना—इन छह पहलुओं में आपके जवाब दिखेंगे। यह चिंतन की शुरुआत है, किसी बीमारी का निदान या चिकित्सकीय स्कोर नहीं।'],
   ['मेरे जवाब कहाँ सेव होते हैं?','आपकी प्रगति अपने आप सेव होती है। साइन इन होने पर अधूरा चेक-इन और पूरी रिपोर्ट तारीख के साथ खाते में सेव होंगे, नहीं तो इसी ब्राउज़र में। रिपोर्ट My reports में रहती है, जब तक आप उसे हटाएँ। निजी डिवाइस इस्तेमाल करें: उसी ब्राउज़र का इस्तेमाल करने वाले दूसरे लोग सेव रिपोर्ट पढ़ सकते हैं।'],
   ['कौन-कौन सी भाषाएँ हैं?','सभी 36 सवाल और विकल्प अंग्रेज़ी और हिन्दी सहित 20 भाषाओं में उपलब्ध हैं। ऊपर भाषा मेन्यू से सवालों, मुख्य साइट और रिपोर्ट के मार्गदर्शन की भाषा बदल सकते हैं।'],
   ['Know Your Mind का उद्देश्य क्या है?','वयस्कों को अपने मन की वर्तमान स्थिति समझने, सोच और व्यवहार के पैटर्न पहचानने और रोज़मर्रा के जीवन में उपयोगी अगले कदम खोजने में मदद करना। यह आत्मचिंतन का टूल है, चिकित्सकीय जाँच, निदान या इलाज नहीं।']
  ];
  return `<header><h1>${esc(t.faq)}</h1></header><section class="public-faq">${questions.map(([question,answer])=>`<details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`).join('')}</section>${sections([[t.compare,n.compatible]])}<div class="locale-actions">${start}${sample}</div>`;
 }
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
