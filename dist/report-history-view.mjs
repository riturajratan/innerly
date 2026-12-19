import {gateCopy} from './report-gate-copy.mjs';
import {accessCopy} from './report-access-copy.mjs';
import {comparisonStory,bindComparison} from './comparison-story.mjs';
import {comparisonCopy} from './comparison-copy.mjs';
import {historyHero,bindHistoryBook} from './sprout-history.mjs';
import {siteCopy} from './site-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {interactions} from './locale-interaction.mjs';
import {validWorkbookReport,completeWorkbook,isWorkbookVersion,workbookChoices,workbookQuestionsFor,questionnaireLocale} from './innerly-v1-model.mjs';
import {consolidatedComparisonData,consolidatedComparisonMarkup} from './report-comparison-summary.mjs?v=six-areas-1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=r=>new Date(r.createdAt).toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
export function comparisonData(reports,{language,series,fromId,toId}={}){
 const valid=[...new Map(reports.filter(report=>validWorkbookReport(report)&&completeWorkbook(report.answers)).map(r=>[r.id,r])).values()];
 const groups=new Map();
 for(const report of valid){
  const key=report.language+':'+report.version;
  const group=groups.get(key)||[];
  group.push(report);
  groups.set(key,group);
 }
 const available=[...groups].filter(([,group])=>!language||group[0].language===language);
 const [,chosen=[]]=available.find(([key])=>key===series)||available.find(([,group])=>group.length>1)||available[0]||[];
 const code=chosen[0]?.language||language||'en',version=chosen[0]?.version;
 const rows=[...chosen].sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt)||a.id.localeCompare(b.id));
 let to=rows.find(r=>r.id===toId)||rows.at(-1),from=rows.find(r=>r.id===fromId)||rows[0];
 if(from&&from===to&&rows.length>1)from=rows.find(row=>row!==to);
 if(from&&to&&rows.indexOf(from)>rows.indexOf(to))[from,to]=[to,from];
 return {rows,language:code,version,series:code+':'+version,groups,from,to,changed:from&&to?from.answers.filter((v,i)=>v!==to.answers[i]).length:0};
}
function dateOptions(rows,locale){
 const day=new Intl.DateTimeFormat(locale,{dateStyle:'medium'});
 const time=new Intl.DateTimeFormat(locale,{timeStyle:'short'});
 const dates=rows.map(row=>day.format(new Date(row.createdAt)));
 const labels=rows.map((row,i)=>dates.indexOf(dates[i])===dates.lastIndexOf(dates[i])
  ?dates[i]:dates[i]+' · '+time.format(new Date(row.createdAt)));
 return selected=>rows.map((r,i)=>{
  const label=labels.indexOf(labels[i])===labels.lastIndexOf(labels[i])?labels[i]:'#'+(i+1)+' · '+labels[i];
  return `<option value="${esc(r.id)}"${r===selected?' selected':''}>${esc(label)}</option>`;
 }).join('');
}

export function comparisonMarkup(reports,selection={}){
 const data=comparisonData(reports,selection),{rows,from,to,language,version,groups,changed}=data;
 if(!rows.length)return '';
 const available=[...groups].filter(([,group])=>group.length>=2);
 if(rows.length<2)return `<section class="report-comparison comparison-invitation" aria-labelledby="comparison-invitation-title"><span class="comparison-seed" aria-hidden="true">🌱</span><p class="mh-kicker">YOUR NEXT CHAPTER</p><h2 id="comparison-invitation-title">One check-in. A starting point for you.</h2><p>Your first check-in is saved. Come back for another when it feels right, and see what has changed in your thoughts, feelings and everyday patterns.</p><div class="comparison-invitation-steps"><span>✓ Your starting point</span><span>○ Your next check-in</span><span>○ Your comparison</span></div><p class="comparison-invitation-note">Your comparison will appear after two saved check-ins in the same question language. There’s no rush—choose a pace that works for you.</p>${available.length>1?`<label>Questionnaire and language<select data-compare="series">${available.map(([key,group])=>`<option value="${esc(key)}" ${key===data.series?'selected':''}>${new Intl.DisplayNames(['en'],{type:'language'}).of(group[0].language)} · ${group[0].version.endsWith('v2')?'Revised':'Original'}</option>`).join('')}</select></label>`:''}<button class="mh-primary" data-action="new-test">Start a new check-in →</button></section>`;
 const options=dateOptions(rows,'en');
 const labels=workbookChoices(language);
 return `<section class="report-comparison" id="report-comparison" aria-labelledby="comparison-title"><h2 id="comparison-title">Notice what has changed.</h2>
 <p class="compare-overview"><strong>${changed} of 36</strong> answers changed between these two check-ins.</p>
 <div class="comparison-selectors">${available.length>1?`<label>Questionnaire and language<select data-compare="series">${available.map(([key,group])=>`<option value="${esc(key)}" ${key===data.series?'selected':''}>${new Intl.DisplayNames(['en'],{type:'language'}).of(group[0].language)} · ${group[0].version.endsWith('v2')?'Revised':'Original'}</option>`).join('')}</select></label>`:''}<label>Before<select data-compare="fromId">${options(from)}</select></label><label>After<select data-compare="toId">${options(to)}</select></label></div>
 ${comparisonStory(data,'en')}
 <details class="comparison-charts"><summary>${comparisonCopy('en').charts}</summary>${consolidatedComparisonMarkup(from,to)}</details>
 <details><summary>Compare all 36 answers</summary><div class="comparison-table"><table><thead><tr><th>Question</th><th>Before · ${esc(date(from))}</th><th>After · ${esc(date(to))}</th></tr></thead><tbody>${workbookQuestionsFor(version).map((q,i)=>`<tr class="${from.answers[i]===to.answers[i]?'':'response-changed'}"><th scope="row">${i+1}. ${esc(q.texts[language]||q.texts.en)}</th><td>${esc(labels[from.answers[i]]||'–')}</td><td>${esc(labels[to.answers[i]]||'–')}</td></tr>`).join('')}</tbody></table></div></details>
 </section>`;

}
function localComparison(reports,selection,locale){
 const t=siteCopy(locale),n=narrative(locale),words=interactions(locale);
 const data=comparisonData(reports,selection),{rows,from,to,version,language,groups}=data;
 if(!rows.length)return '';
 if(rows.length<2)return `<section class="locale-section"><h2>${t.compare}</h2><p>${n.compatible}</p><button class="mh-primary" data-action="new-test">${t.start}</button></section>`;
 const questions=workbookQuestionsFor(version),choices=workbookChoices(language);
 const locales=new Intl.DisplayNames([locale],{type:'language'});
 const options=dateOptions(rows,locale);
 const available=[...groups].filter(([,group])=>group.length>=2);
 const freq=value=>esc(choices[value]??'–');
 const f=new Intl.NumberFormat(locale);
 const totals=consolidatedComparisonData(from,to);
 const keys=[['support',t.strengths],['focus',t.growth],['varies',t.sometimes]];
 const names=questionnaireLocale(locale,version).dimensions;
 const chart=totals?`<div class="consolidated-compare-areas">${totals.areas.map((area,index)=>`<article>
 <header><h4>${esc(names[index])}</h4></header>
 ${[[words.from,area.before],[words.to,area.after]].map(([word,counts])=>`<div class="consolidated-compare-area-row"><strong>${esc(word)}</strong><div class="consolidated-compare-bar" role="img" aria-label="${esc(keys.map(([key,label])=>label+' '+f.format(counts[key])).join(', '))}">${keys.filter(([key])=>counts[key]).map(([key,label])=>`<span class="comparison-${key}" style="flex:${counts[key]}" title="${esc(label)}" aria-hidden="true">${f.format(counts[key])}</span>`).join('')}</div></div>`).join('')}</article>`).join('')}</div>`:'';
 return `<section id="report-comparison" class="locale-section report-comparison"><h2>${t.compare}</h2><p>${n.compatible}</p>
 <div class="comparison-selectors">
 ${available.length>1?`<label>${t.language}<select data-compare="series">${available.map(([key,group])=>`<option value="${esc(key)}"${key===data.series?' selected':''}>${esc(locales.of(group[0].language))} · ${esc(group[0].version.split('-').at(-1))}</option>`).join('')}</select></label>`:''}
 <label>${words.from}<select data-compare="fromId">${options(from)}</select></label>
 <label>${words.to}<select data-compare="toId">${options(to)}</select></label>
 </div>
 ${comparisonStory(data,locale)}
 <details class="comparison-charts"><summary>${esc(comparisonCopy(locale).charts)}</summary>${chart}</details>
 <details class="locale-answer-area"><summary>${t.history}</summary><div class="response-table-wrap"><table><thead><tr><th>${t.questions}</th><th>${words.from}</th><th>${words.to}</th></tr></thead>
 <tbody>${questions.map((q,i)=>`<tr><th scope="row">${esc(q.texts[language])}</th><td>${freq(from.answers[i])}</td><td>${freq(to.answers[i])}</td></tr>`).join('')}</tbody></table></div></details>
 </section>`;
}

export function bindHistoryStory(root,cloud,selection,locale){
 if(!cloud.userId)return;
 const data=comparisonData(cloud.reports,selection);
 bindHistoryBook(root,data,locale);
 bindComparison(root,data,locale);
}

export function accountHistoryMarkup({localReports=[],cloud,config,selection={},locale='en',saving=false,status=''}){
 const reports=cloud.userId?cloud.reports:[],earlier=localReports.filter(r=>!reports.some(c=>c.clientId===r.id||c.id===r.id));
 const data=comparisonData(reports,selection);
 const comparable=data.rows.length>=2;
 const hero=historyHero(data,locale,{signedIn:!!cloud.userId,hasReports:!!reports.length});
 const t=siteCopy(locale),n=narrative(locale);
 const format=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'});
 const display=new Intl.DisplayNames([locale],{type:'language'});
 const copy=gateCopy(locale),access=accessCopy(locale);
 const rows=(items,account)=>items.map(r=>{
  const workbook=isWorkbookVersion(r.version),en=locale==='en';
  const state=account?r.access:cloud.subscription?'subscription':'locked';
  const active=state==='purchased'||state==='subscription';
  const buy=workbook&&state==='locked'&&config?.paddle?.enabled===true;
  const label=active?copy[state]:copy.free;
  const plan=cloud.reportTester?copy.test+' · $0':copy.buy;
  const description=en?(workbook?'36-question check-in':'Earlier check-in'):display.of(r.language);
  return `<article>
   <div class="mh-saved-copy"><span>${esc(format.format(new Date(r.createdAt)))}</span>
    <strong>${esc(description)}</strong>
    ${en?`<small>${esc(display.of(r.language))}${account?' · Saved to your account':''}</small>`:''}
    ${workbook&&state?`<span class="report-badge" data-access="${active?state:'locked'}">${active?'✓ ':''}${esc(label)}</span>`:''}
   </div>
   <div class="mh-saved-actions">
    <button class="mh-saved-open" ${account?'data-cloud-open':'data-open'}="${esc(r.id)}">${esc(workbook?(active?access.view:access.summary):t.view)}</button>
    ${buy?`<button class="report-buy" data-buy-report="${esc(r.id)}" data-source="${account?'cloud':'local'}">${esc(plan)}</button>`:''}
    ${!account&&workbook?`<button data-cloud-save="${esc(r.id)}" ${saving?'disabled':''}>${esc(en?saving?'Saving…':cloud.userId?'Save to account':'Sign in to save':cloud.userId?t.save:t.signIn)}</button>`:''}
    <button class="report-delete-button" ${account?'data-cloud-delete':'data-delete'}="${esc(r.id)}">${esc(t.remove)}</button>
   </div></article>`;
 }).join('');
 if(locale!=='en'){
  return `<section class="mh-history">${hero}
  ${cloud.userId&&reports.length?`<p>${n.saved}</p>`:''}
  ${status?`<p role="status" dir="auto">${esc(status)}</p>`:''}
  ${cloud.error?`<p role="alert" dir="auto">${esc(cloud.error)} <button data-cloud-action="refresh">↻ ${t.reports}</button></p>`:''}
  ${cloud.loading?`<p role="status">${t.loading}</p>`:''}
  ${reports.length?`<div class="mh-saved-list">${rows(reports,true)}</div>`:!cloud.loading&&!earlier.length?`<p>${n.empty}</p>`:''}
  ${cloud.cursor?`<button class="mh-secondary" data-cloud-action="more">+ ${t.reports}</button>`:''}
  ${comparable?localComparison(reports,selection,locale):''}
  ${earlier.length?`<details class="history-earlier"><summary>${t.history} (${earlier.length})</summary><div class="mh-saved-list">${rows(earlier,false)}</div></details>`:''}
  </section>`;
 }
 if(!cloud.userId)return `<section class="mh-history history-welcome">${hero}<div class="history-welcome-benefits"><article><span aria-hidden="true">01</span><div><h2>Keep your moments</h2><p>Your completed reports, saved by date.</p></div></article><article><span aria-hidden="true">02</span><div><h2>Notice your patterns</h2><p>Compare two check-ins and explore what’s changed.</p></div></article><article><span aria-hidden="true">03</span><div><h2>Pick up where you left off</h2><p>Continue your check-in on any device after signing in.</p></div></article></div>${earlier.length?`<details class="history-earlier history-welcome-earlier"><summary>Looking for an earlier report? <span>${earlier.length} available</span></summary><p>These reports aren’t in your account yet. You can still open them here and choose which ones to save after signing in.</p><div class="mh-saved-list">${rows(earlier,false)}</div></details>`:''}</section>`;
 return `<section class="mh-history">${hero}<div class="history-toolbar"><p>Your check-ins save automatically to your account.</p><button class="mh-secondary" data-cloud-action="refresh" ${cloud.loading?'disabled':''}>Refresh reports</button></div>${config&&!config.cloudEnabled?'<p class="history-notice">Account saving is temporarily unavailable. Please keep this page open and try again.</p>':''}${status?`<p class="history-notice" role="status">${esc(status)}</p>`:''}${cloud.error&&cloud.userId?`<p class="history-notice" role="alert">${esc(cloud.error)} <button data-cloud-action="refresh">Try again</button></p>`:''}${cloud.loading?'<p role="status">Loading your reports…</p>':''}${reports.length?`<div class="mh-saved-list">${rows(reports,true)}</div>`:cloud.userId&&!cloud.loading?'<p class="mh-empty">Your completed reports will appear here automatically.</p>':''}${cloud.userId&&cloud.cursor?'<button class="mh-secondary" data-cloud-action="more">Load older reports</button>':''}${comparable?comparisonMarkup(reports,selection):''}${earlier.length?`<details class="history-earlier"><summary>Earlier reports (${earlier.length})</summary><p>These reports aren’t saved to your account yet. Review them and save the ones that belong to you.</p><div class="mh-saved-list">${rows(earlier,false)}</div></details>`:''}</section>`;
}
