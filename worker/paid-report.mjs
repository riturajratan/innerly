import {reportSnapshot} from '../dist/report-concept-view.mjs';
import {consolidatedReportMarkup,reflectionProfileMarkup,sixAreaChartMarkup} from '../dist/six-area-report.mjs';
import {practicePlanMarkup,detailedAreasMarkup} from '../dist/report-format.mjs';
import {paddleAccess} from './paddle.mjs';
import {decryptReport,fail} from './security.mjs';

// Always verify ownership in the route and recheck the receipt here. A
// locked response contains no report HTML, even if the browser has saved answers.
export async function reportView(env,userId,row,language,now) {
  const access=await paddleAccess(env,userId,row.id,now);
  if (!access.active) return {active:false};
  const answers=await decryptReport(row.responses_ciphertext,env,`${userId}:${row.id}:${row.version}`);
  return {active:true,access:access.plan==='report'?'purchased':'subscription',html:consolidatedReportMarkup({answers,version:row.version},language)};
}

// Only render the immutable account copy. Never accept answers or HTML supplied
// by the checkout page, a local exploration, or the caller of the export route.
export async function paidReport(env,userId,row,mode,now) {
  if (!['consolidated','full'].includes(mode)) fail(400,'invalid_export_mode');
  const access=await paddleAccess(env,userId,row.id,now);
  if (!access.active) fail(402,'report_purchase_required');
  const answers=await decryptReport(row.responses_ciphertext,env,`${userId}:${row.id}:${row.version}`);
  const {version,language}=row;
  const snapshot=reportSnapshot(answers,language,{allowSkips:true});
  const date=new Date(row.assessed_at).toLocaleDateString(language,{dateStyle:'long',timeZone:'UTC'});
  const intro=`<header class="six-report-header" data-report-intro><time>${date}</time><h1>${language==='hi'?'आपकी आत्मचिंतन रिपोर्ट':'Your reflection report'}</h1></header>`;
  const overview=reflectionProfileMarkup(snapshot,version,language);
  const summary=sixAreaChartMarkup(snapshot,version,language);
  const detail=(mode==='full' ? detailedAreasMarkup(snapshot,version,language) : '') + practicePlanMarkup(snapshot,language);
  return {intro,overview,summary,detail,language};
}
