import {innerlyHome} from './innerly-home.mjs?v=access-1';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {siteCopy,languageHref} from './site-copy.mjs';
import {guideTranslations} from './guide-translations.mjs?v=full-1';
import {narrative} from './site-narrative.mjs';
import {conceptSampleReport,reportSnapshot,escapeHTML as esc,sampleProfiles} from './report-concept-view.mjs';
import {consolidatedReportMarkup,areaNotesMarkup,answerRecordMarkup,fillAreaGuidance,reflectionProfileMarkup,sixAreaChartMarkup} from './six-area-report.mjs?v=reflection-map-5';

export const usesLocalizedView=language=>language!=='en'&&language!=='hi';
export function localizedHomeMarkup(language){
 return innerlyHome({language});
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
