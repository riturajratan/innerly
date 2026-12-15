import {siteCopy} from './site-copy.mjs';
import {reportSnapshot,escapeHTML as esc,icon} from './report-concept-view.mjs?v=highlights-1';
import {accessCopy} from './report-access-copy.mjs';

// Build only the free aggregate. No detailed markup, individual answers or
// interactive reading is mounted behind the purchase prompt.
export function summaryMarkup(report,language){
 const t=siteCopy(language),copy=accessCopy(language);
 const {counts}=reportSnapshot(report.answers,language,{allowSkips:true});
 const items=[['support',t.strengths],['focus',t.growth],['varies',t.sometimes]];
 const number=new Intl.NumberFormat(language);
 const date=new Intl.DateTimeFormat(language,{dateStyle:'long'}).format(new Date(report.createdAt));
 return `<section class="report-snapshot" data-free-summary>
  <time>${esc(date)}</time><h1>${copy.summary}</h1>
  <div class="snapshot-bar" aria-hidden="true">${items.map(([key])=>`<i class="${key}" style="flex:${counts[key]}"></i>`).join('')}</div>
  <dl>${items.map(([key,label])=>`<div><dt><i class="${key}"></i>${esc(label)}</dt><dd>${number.format(counts[key])}</dd></div>`).join('')}</dl>
  <p>${language==='hi'?'पूरी रिपोर्ट में छह पहलुओं के ग्राफ़, आपके जवाबों की व्याख्या और अगले कदम मिलेंगे।':language==='en'?'Explore all six areas, see what your answers suggest, and find practical steps to try in your full report.':copy.caption}</p>
  <div class="snapshot-actions"><button class="mh-primary" data-action="full-report">${copy.view} ${icon('arrow')}</button><button class="mh-secondary" data-action="print">${icon('print')}${copy.download}</button></div>
  <p id="mh-report-status" role="status"></p>
  <button class="mh-link" data-action="history">${esc(t.reports)}</button>
 </section>`;
}
