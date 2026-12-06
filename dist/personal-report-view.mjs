import {validWorkbookReport} from './innerly-v1-model.mjs?v=languages-1';
import {reportSnapshot,icon,escapeHTML as esc} from './report-concept-view.mjs?v=highlights-1';
import {areaNotesMarkup,answerRecordMarkup,reflectionProfileMarkup,sixAreaChartMarkup} from './six-area-report.mjs';

const say=(l,en,hi)=>l==='hi'?hi:en;
export const usesPersonalReport=validWorkbookReport;

export function personalReportMarkup(report,history=[],language='en'){
 if(!usesPersonalReport(report))throw new Error('A completed current-questionnaire report is required.');
 const l=language==='hi'?'hi':'en';
 const snapshot=reportSnapshot(report.answers,l,{allowSkips:true});
 const cloud=!!report.cloudId,saved=cloud||history.some(row=>row.id===report.id);
 const date=new Intl.DateTimeFormat(l,{dateStyle:'long'}).format(new Date(report.createdAt));
 return `<div class="six-report" data-personal-report lang="${l}">
 <header class="six-report-header" data-report-intro>
 <time datetime="${esc(report.createdAt)}">${esc(date)}</time>
 <h1>${say(l,'Your reflection report','आपकी आत्मचिंतन रिपोर्ट')}</h1>
 </header>
 <div class="six-report-actions">
 <button class="mh-secondary" data-action="history">${say(l,'My reports','मेरी रिपोर्ट')}</button>
 <button class="mh-secondary" data-action="share-report">${say(l,'Share report','रिपोर्ट साझा करें')}</button>
 <button class="mh-primary" data-action="print">${icon('print')}${say(l,'Print / PDF','Print / PDF')}</button>
 ${saved?`<button class="report-delete-button" ${cloud?'data-cloud-delete':'data-delete'}="${esc(report.id)}">${say(l,'Delete report','रिपोर्ट हटाएँ')}</button>`:''}
 </div><p id="mh-report-status" role="status"></p>
 ${reflectionProfileMarkup(snapshot,report.version,l)}
 ${sixAreaChartMarkup(snapshot,report.version,l)}
 ${areaNotesMarkup(snapshot,report.version,l)}
 ${answerRecordMarkup(report,l)}
 <button class="mh-secondary six-report-restart" data-action="new-test">${say(l,'Start a new check-in','नया चेक-इन शुरू करें')}</button>
 </div>`;
}
