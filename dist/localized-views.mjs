import {sproutInvite} from './sprout-preview.mjs';
import {mindTopicExplorerMarkup} from './mind-topic-explorer.mjs?v=all-languages-1';
import {thoughtWavesMarkup} from './thought-waves-view.mjs?v=all-languages-1';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {siteCopy,languageHref} from './site-copy.mjs';
import {guideTranslations} from './guide-translations.mjs?v=full-1';
import {homeTopicTranslations} from './home-topic-translations.mjs?v=1';
import {narrative} from './site-narrative.mjs';
import {questionnaireLocale} from './innerly-v1-model.mjs';
import {conceptSampleReport,reportSnapshot,escapeHTML as esc,sampleProfiles} from './report-concept-view.mjs';
import {communityStatsMarkup} from './community-stats.mjs?v=compact-2';
import {consolidatedReportMarkup,areaNotesMarkup,answerRecordMarkup,fillAreaGuidance,reflectionProfileMarkup,sixAreaChartMarkup} from './six-area-report.mjs?v=reflection-map-5';

export const usesLocalizedView=language=>language!=='en'&&language!=='hi';
const numbers=language=>new Intl.NumberFormat(language);
const categories=t=>({support:t.strengths,focus:t.growth,varies:t.sometimes});

export function localizedHomeMarkup(language){
 const t=siteCopy(language),n=narrative(language),f=numbers(language),locale=questionnaireLocale(language);
 const start=`<button type="button" class="mh-primary" data-action="begin">${esc(t.start)}</button>`;
 const hc=homeTopicTranslations[language];
 if(hc)return `<div class="in-home in-new-home locale-home">${mindTopicExplorerMarkup(language,{intro:`<div class="in-hero-copy"><p class="in-eyebrow"><span></span>${esc(t.how)}</p><h1 id="in-hero-title">${esc(n.headline)}</h1><p class="in-lead">${esc(n.intro)}</p><div class="in-hero-quick-start"><div class="in-hero-cta-row">${start}<a class="in-hero-sample" href="${languageHref('/report-preview',language)}">${esc(t.sample)} ↗</a></div><p>${esc(hc[34])}</p><p class="in-privacy-note">${esc(n.saved)} <a href="${languageHref('/privacy',language)}">${esc(t.privacy)} ↗</a></p></div>${sproutInvite(language)}</div>`,visual:`<div class="in-hero-thoughts" id="thought-waves">${thoughtWavesMarkup(language,'in-hero-title')}</div>`,actions:`<div class="in-hero-actions">${start}</div><p class="in-hero-meta"><span>${esc(hc[34])}</span></p>`})}${communityStatsMarkup(language)}<section class="in-report-section" id="mh-report-preview"><div class="in-section-heading"><h2>${esc(t.sample)}</h2><p>${esc(n.intro)}</p></div><div class="in-report-workspace"><div class="in-paper-head"><strong>${esc(t.sample)}</strong><a class="in-sample-badge" href="${languageHref('/report-preview',language)}">${esc(t.view)} ↗</a></div><div class="zh-report-overview"><div class="locale-tiles">${summaryTiles(reportSnapshot(sampleProfiles.everyday.answers).counts,t,f)}</div><small>${esc(hc[35])}</small></div><div class="in-preview-footer"><a class="in-sample-report-link" href="${languageHref('/report-preview',language)}">${esc(t.view)} ↗</a>${start}</div></div></section><div data-home-testimonials></div><p class="in-charity-label">${esc(secondaryCopy(language).charity)}</p><section class="locale-section"><h2>${esc(t.areas)}</h2><ol class="locale-dimensions">${locale.dimensions.map(name=>`<li>${esc(name)}</li>`).join('')}</ol></section><section class="locale-section"><h2>${esc(t.how)}</h2><p>${esc(n.saved)}</p><p>${esc(n.compatible)}</p><p>${esc(n.limits)}</p>${start}</section></div>`;
 if(language==='zh')return `<div class="in-home in-new-home locale-home zh-current-home">${mindTopicExplorerMarkup('zh',{intro:`<div class="in-hero-copy"><p class="in-eyebrow"><span></span>花一点时间，了解自己的内心</p><h1 id="in-hero-title">你的内心<br><span>感觉怎么样？</span></h1><p class="in-lead">${esc(n.intro)}</p><div class="in-hero-quick-start"><div class="in-hero-cta-row">${start}<a class="in-hero-sample" href="${languageHref('/report-preview',language)}">${esc(t.sample)} ↗</a></div><p>36 个问题 · 约 8–12 分钟 · 免费报告</p><p class="in-privacy-note">${esc(n.saved)} <a href="${languageHref('/privacy',language)}">${esc(t.privacy)} ↗</a></p></div>${sproutInvite(language)}</div>`,visual:`<div class="in-hero-thoughts" id="thought-waves">${thoughtWavesMarkup('zh','in-hero-title')}</div>`,actions:`<div class="in-hero-actions">${start}</div><p class="in-hero-meta"><span>约 8–12 分钟</span><span>无需登录即可开始</span><span>免费报告</span></p>`})}${communityStatsMarkup(language)}<section class="in-report-section" id="mh-report-preview"><div class="in-section-heading"><h2>你的内心世界。<br><span>看得更清楚一些。</span></h2><p>了解你的优势，发现可以继续探索的方向。</p></div><div class="in-report-workspace"><div class="in-paper-head"><strong>${esc(t.sample)}</strong><a class="in-sample-badge" href="${languageHref('/report-preview',language)}">查看报告 ↗</a></div><div class="zh-report-overview"><p>一张完整的图景，来自每一个回答。</p><div class="locale-tiles">${summaryTiles(reportSnapshot(sampleProfiles.everyday.answers).counts,t,f)}</div><small>虚构示例 · 回答数量，不是健康评分</small></div><div class="in-preview-footer"><a class="in-sample-report-link" href="${languageHref('/report-preview',language)}">查看完整示例报告 ↗</a>${start}</div></div></section><div data-home-testimonials></div><p class="in-charity-label">${esc(secondaryCopy(language).charity)}</p><section class="locale-section"><h2>${esc(t.areas)}</h2><ol class="locale-dimensions">${locale.dimensions.map(name=>`<li>${esc(name)}</li>`).join('')}</ol></section><section class="locale-section"><h2>${esc(t.how)}</h2><p>${esc(n.saved)}</p><p>${esc(n.compatible)}</p><p>${esc(n.limits)}</p>${start}</section></div>`;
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

export function localizedReportMarkup(report,language,{sample=false,saved=false,sampleControls='',content=null}={}){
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
 ${content??consolidatedReportMarkup(report,language)}</section>`;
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
 const guide=guideTranslations[language]?.[path];
 if(guide){
  const body=guide.body.replace(/href="(\.\/[^"]+)"/g,(_,href)=>`href="${esc(languageHref(href,language))}"`);
  return `<header><h1>${esc(guide.heading)}</h1><p>${esc(guide.intro)}</p></header>${body}<div class="locale-actions">${start}${sample}</div>`;
 }
 if(path==='/how-it-works')return `<header><h1>${esc(t.how)}</h1><p>${esc(n.intro)}</p></header>${sections([[t.start,n.guest],[t.reports,n.saved],[t.compare,n.compatible],[t.nextStep,n.step],[t.sample,n.limits]])}<div class="locale-actions">${start}${sample}</div>`;
 return '';
}
