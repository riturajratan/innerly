import {draftCopy} from './draft-copy.mjs';
import {paymentCopy} from './payment-copy.mjs';
import {offerCopy} from './report-offer-copy.mjs';
import {journeyCopy} from './journey-copy.mjs';
import {checkinPanel,updateCompanion} from './sprout-checkin.mjs';
import {parseAppRoute,appRoutePath} from './app-routes.mjs';
import {bindReportExploration} from './report-exploration.mjs?v=reflection-map-4';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {siteCopy,languageHref} from './site-copy.mjs';
import {localizeSiteChrome} from './site-language-ui.mjs?v=public-pages-2';
import {usesLocalizedView,localizedReportMarkup,fillLocalizedGuidance} from './localized-views.mjs?v=access-1';
import {extendedText,loadExtendedCopy} from './extended-copy.mjs';
import {mountTestimonials} from './testimonials.mjs?v=local-preview-1';
import './header-layout.mjs?v=1';
import {createCheckinSync} from './checkin-sync.mjs';
import {countCheckin} from './analytics.mjs?v=languages-1';
import {mountCommunityStats,pulseCheckinActivity} from './community-stats.mjs?v=compact-2';
import {mountActivityNotice} from './activity-notice.mjs?v=12';
import {createCloudApi} from './cloud-api.mjs?v=3';
import {createAccountReportStore} from './account-report-store.mjs?v=1';
import {accountHistoryMarkup,bindHistoryStory} from './report-history-view.mjs?v=story-1';
import {createReportExporter} from './report-export.mjs?v=paid-1';
import {bindOffer} from './sprout-offer.mjs';
import {downloadAccess,purchaseOptions,rememberSelection,takeSelection} from './report-purchase.mjs?v=2';
import {mountSummary} from './report-preview-gate.mjs';
import {openReportShare,shareReportMarkup} from './report-share.mjs?v=six-areas-1';
import {icon} from './report-concept-view.mjs?v=highlights-1';
import {mountThoughtWaves} from './planning.mjs?v=focus-2';
import {previewResponseDetail} from './response-graphs.mjs?v=report-3';
import {sampleReportMarkup} from './sample-report-view.mjs?v=reflection-map-4';
import {sampleReportData} from './sample-report.mjs?v=report-3';
import {personalReportMarkup,usesPersonalReport} from './personal-report-view.mjs?v=access-1';
import {CURRENT_WORKBOOK_VERSION,isWorkbookVersion,INNERLY_V1_STORAGE,readWorkbookReports,workbookQuestionsFor,workbookChoices,questionnaireLocale} from './innerly-v1-model.mjs?v=languages-1';
import {saveLocalReport,removeLocalReport} from './report-storage.mjs?v=1';
import {workbookDimensionReading} from './innerly-v1-views.mjs?v=languages-1';
import {workbookQuestionReading,workbookTimelineDetail,workbookFocusStatus} from './innerly-v1-charts.mjs?v=languages-1';
import {dimensionProfile} from './innerly-v1-insights.mjs?v=languages-1';
import {REFLECTION60_VERSION,REFLECTION60_STORAGE,readReflectionReports} from './reflection60-model.mjs';
import {topicReading} from './reflection60-views.mjs?v=brand-1';
import {LANGUAGE_STORAGE,resolveQuestionLanguage,languageDirection,languageName,displayLanguage,questionUI,wellbeingLocales,responseState,growthCaption} from './mental-language.mjs?v=languages-1';
import {DRAFT_STORAGE,readDraft,makeDraft,resumeQuestion,nextContinuousQuestion} from './checkin-draft.mjs?v=languages-1';
import {feelingReading} from './feeling-explorer.mjs?v=mh-14';
import {bindHomeInteractions} from './innerly-home.mjs?v=access-1';
import {MENTAL_STORAGE,readSavedCheckins} from './mental-model.mjs?v=mh-14';
import {QUESTION_TOTAL,completedCount,completeFlow as isComplete,validQuestionResponse as validResponse,makeFlowReport as makeCheckin,nextFlowQuestion as nextUnanswered,growthState} from './checkin-flow.mjs?v=languages-1';
import {esc,say,mentalHomeMarkup,themeMarkup,sampleReport,quizMarkup,reportMarkup,screeningDetail,screenBars,responseBars,historyChart} from './mental-views.mjs?v=access-1';
import {clerkPublishableKey} from './auth-config.mjs?v=auth-1';
import {createClerkAuth} from './clerk-auth.mjs?v=site-theme-1';
import {rememberAuthReturn,takeAuthReturn,AUTH_RETURN_STORAGE} from './auth-continuation.mjs?v=auth-1';
const app=document.querySelector('#app'),dialog=document.querySelector('#mh-dialog');
const reportDemo=document.body.dataset.reportDemo==='true';
// Resolve static navigation before pushState can move the page under /report/:id.
// Keep in-page anchors relative to the currently displayed report.
for(const link of document.querySelectorAll('.mh-footer a[href^="./"]')){
 link.href=new URL(link.getAttribute('href'),import.meta.url).href;
}
for(const img of document.querySelectorAll('.mh-header img[src^="assets/"],.mh-footer img[src^="assets/"]')){
 img.src=new URL(img.getAttribute('src'),import.meta.url).href;
}
let samplePreset='mixed';
let preferredLanguage='';try{preferredLanguage=localStorage.getItem(LANGUAGE_STORAGE)||'';}catch{}
let language=resolveQuestionLanguage({url:new URL(location.href).searchParams.get('lang'),saved:preferredLanguage,browserLanguages:navigator.languages||[],deviceLanguage:navigator.language});
const qt=(key,en,hi)=>questionUI(language,key,en,hi);
let saved=[],answers=Array(QUESTION_TOTAL).fill(null),view='home',report=null,reportView='snapshot',guideTimer=null,pointerInput=false,lastFocus=null;
let resolvingRoute=false,routeGeneration=0,pendingReportId=null;
const reportExporter=createReportExporter({getRoot:()=>view==='report'&&!reportDemo&&!usesLocalizedView(language)?app:null,getLanguage:()=>displayLanguage(language)});
let reportSelection={dimension:'dimension-1',question:0};
let previewSelection={};
let fullView=null,accessProbe=null;
let draftEnabled=false,draftSynced=false;
let initialDraft=null;
if(!reportDemo)try{saved=[...readWorkbookReports(localStorage.getItem(INNERLY_V1_STORAGE)),...readReflectionReports(localStorage.getItem(REFLECTION60_STORAGE)),...readSavedCheckins(localStorage.getItem(MENTAL_STORAGE))];const draft=readDraft(localStorage.getItem(DRAFT_STORAGE));if(draft){initialDraft=draft;answers=draft.answers;draftEnabled=true;draftSynced=true;}}catch{}
let answerLanguage=initialDraft?.language||language;
let questionnaireVersion=initialDraft?.version||CURRENT_WORKBOOK_VERSION;
const auth=createClerkAuth({publishableKey:reportDemo?'':clerkPublishableKey,window,document,getLanguage:()=>language,onChange:updateAuthHeader});
let cloudConfig=null,historySource='account',comparisonSelection={},cloudStatus='',cloudSaving=false;
const cloudApi=createCloudApi({getToken:()=>auth.getToken(),getUserId:()=>auth.state.user?.id||null});
const accountReports=createAccountReportStore({api:cloudApi,onChange:()=>queueMicrotask(()=>{
 if(view==='history')return render(false);
 if(view!=='report')return;
 const cloud=accountReports.state;
 const match=matchingAccountCopy(report,cloud);
 if(match){report=match;return render(false);}
 if(cloud.loaded&&((!report?.cloudId&&cloud.subscription)||(accessProbe?.state==='locked'&&cloud.reportTester)))return render(false);
 renderCloudBanner();
})});
const cloudConfiguration=reportDemo?Promise.resolve(null):fetch('/api/config',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(value=>{cloudConfig=value;if(view==='history')render(false);else if(view==='report')renderCloudBanner();return value;}).catch(()=>null);
let syncStatus='';
const checkinSync=createCheckinSync({api:cloudApi,storage:localStorage,
 onRestore(draft){if(reportDemo)return;if(draft){answers=[...draft.answers];questionnaireVersion=draft.version;answerLanguage=draft.language;if(view==='quiz')language=answerLanguage;draftEnabled=true;draftSynced=true;}else{answers=Array(QUESTION_TOTAL).fill(null);questionnaireVersion=CURRENT_WORKBOOK_VERSION;draftEnabled=false;draftSynced=false;}if(view==='home'||view==='quiz')render(false);},
 onStatus(text){syncStatus=text;draftStatus();if(view==='report'&&autoSaveEnabled()&&!report?.cloudId){cloudStatus=text;renderCloudBanner();}},
 onSaved(savedReport){accountReports.load();if(report?.id===savedReport.clientId){report=savedReport;cloudStatus='Saved to your account';if(view==='report')render(false);}}
});
if(!reportDemo)queueMicrotask(()=>{if(auth.state.status!=='signed-in'){const legacy=readDraft(localStorage.getItem(DRAFT_STORAGE));checkinSync.setUser(null);if(!checkinSync.draft&&legacy){checkinSync.update(legacy.answers,legacy.language,legacy.version);checkinSync.setUser(null);}}});
window.addEventListener('online',()=>checkinSync.retry());
function reportHistory(){return report?.cloudId?accountReports.state.reports:saved;}
function autoSaveEnabled(){return auth.state.status==='signed-in';}

const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let thoughtWaves=null;
let activeQuizQuestion=0, activeChapter=0;
let stopCommunityStats=null;
let paused=false;const motion=()=>paused||reduce.matches?'instant':'smooth';
function cancelGuide(){clearTimeout(guideTimer);guideTimer=null;}
function focusHeading(){const heading=app.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}window.scrollTo({top:0,behavior:'instant'});}
function localizeStartButtons(){
 const reporting=view==='report'||view==='history';
 for(const button of app.querySelectorAll('[data-action="begin"],[data-action="new-test"]')){
  if(button.closest('.history-book'))continue;
  if(reporting)button.dataset.action='new-test';
  button.innerHTML=`${esc(usesLocalizedView(language)?siteCopy(language).start:reporting?(language==='en'?'Start a new test':siteCopy(language).start):qt('Start test','Start My Test','अपना टेस्ट शुरू करें'))} <span aria-hidden="true">→</span>`;button.lang=language;button.dir=languageDirection(language);
 }
}
function cancelRouteRestore(){routeGeneration++;resolvingRoute=false;pendingReportId=null;}
function goHistory(){cancelRouteRestore();if(reportDemo){location.assign('./?view=history');return;}view='history';render();if(accountReports.state.userId&&!accountReports.state.loaded)accountReports.load();}
function newTest(){
 if(reportDemo){location.assign('./?new=1');return;}
 const fresh=()=>{try{localStorage.removeItem(DRAFT_STORAGE);}catch{showDialog(`<h2>${(language==='en'?'Could not start a new test':siteCopy(language).start)}</h2><p>${(language==='en'?'Your saved draft could not be cleared. Please try again.':paymentCopy(language).failed)}</p>`);return;}closeDialog();startFresh();};
 if(!report&&answers.some(v=>v!==null)){
  showDialog(`<h2>${(language==='en'?'Start a new test?':siteCopy(language).start)}</h2><p>${(language==='en'?'This replaces your unfinished answers. Your completed saved reports stay in My reports.':draftCopy(language).replace)}</p><div class="mh-account-actions"><button class="mh-secondary" data-close>${(language==='en'?'Keep my current test':qt('Continue test','Continue test','परीक्षण जारी रखें'))}</button><button class="mh-primary" id="mh-new-test-confirm">${(language==='en'?'Start a new test':siteCopy(language).start)}</button></div>`);
  dialog.querySelector('#mh-new-test-confirm').onclick=fresh;return;
 }
 if(report&&!report.cloudId&&!saved.some(r=>r.id===report.id)){begin();return;}
 fresh();
}

function matchingAccountCopy(local,cloud){
 if(!local||local.cloudId||!cloud.userId||!isWorkbookVersion(local.version))return null;
 return cloud.reports.find(r=>r.clientId===local.id&&r.version===local.version&&r.createdAt===local.createdAt&&
  r.language===local.language&&r.answers.every((value,i)=>value===local.answers[i]));
}

// Navigation, a list badge or a checkout return can request a fresh check, never
// authorize HTML. Discard late responses after account, language or route changes.
async function checkSavedView(probe){
 const {target,owner,locale,intent}=probe;
 const current=()=>probe===accessProbe&&view==='report'&&report===target&&owner===auth.state.user?.id&&locale===language;
 let result;
 try{
  const path='/reports/'+encodeURIComponent(target.cloudId)+'/view?lang='+encodeURIComponent(locale);
  [result]=await Promise.all([cloudApi(path),loadExtendedCopy(locale)]);
 }catch{}
 if(!current())return;
 if(result?.active===true&&typeof result.html==='string'&&result.html){
  accountReports.setAccess(target.cloudId,result.access);
  fullView={target,owner,locale,html:result.html};
  render();
  if(intent==='pdf')await requestReport(null,'pdf');
  return;
 }
 if(result?.active===false){
  accountReports.setAccess(target.cloudId,'locked');
  probe.state=intent==='return'||intent==='pdf'?'pending':'locked';
 }else probe.state='error';
 render(false);
 if(intent==='buy'&&probe.state==='locked')choosePlan(target,'view',owner,app.querySelector('[data-action="full-report"]'));
}

function openSaved(target,intent='view'){
 cancelRouteRestore();
 cloudStatus='';report=target;view='report';reportView='snapshot';reportSelection={dimension:'dimension-1',question:0};
 accessProbe=null;fullView=null;
 render(true,intent);
 if(!target.cloudId&&intent==='buy')requestReport(app.querySelector('[data-action="full-report"]'),'view');
}

function render(focus=true,intent='view'){
 if(!reportDemo&&!resolvingRoute&&!pendingReportId){
  const path=appRoutePath(view,report);
  if(path&&location.pathname!==path){
   const url=new URL(location.href);url.pathname=path;
   for(const key of ['view','start','new','account'])url.searchParams.delete(key);
   const current=parseAppRoute(location.pathname);
   const replace=view==='report'&&current?.view==='report'&&report?.clientId===current.reportId;
   history[replace?'replaceState':'pushState'](null,'',url);
  }
 }
 localizeSiteChrome(document,language);
 window.dispatchEvent(new CustomEvent('knowyourmind:view',{detail:view}));
 document.querySelector('meta[name=robots]')?.setAttribute('content',view==='home'?'index,follow':'noindex,nofollow');
 thoughtWaves?.destroy();thoughtWaves=null;
 stopCommunityStats?.();stopCommunityStats=null;
 const showLocalizedReport=view==='report'&&!reportDemo&&usesLocalizedView(language)&&usesPersonalReport(report);
 const showPersonalReport=view==='report'&&!reportDemo&&!showLocalizedReport&&usesPersonalReport(report);
 clearAuthReturn();hideGraphTooltip();updateAuthHeader(auth.state);
 cancelGuide();document.querySelector('.mh-header').lang=language;document.querySelector('.mh-header').dir='ltr';document.title=language==='zh'?'Know Your Mind | 自我反思与心理健康关怀':language==='hi'?'Know Your Mind | अपने मन को समझने के लिए आत्मचिंतन':language==='en'?'Know Your Mind: Self-Reflection & Mental Wellbeing Check-In':`${narrative(language).headline} | Know Your Mind`;document.querySelector('#mh-language').value=language;
 document.querySelector('#mh-home').textContent=siteCopy(language).home;document.querySelector('#mh-history').textContent=siteCopy(language).reports;document.querySelector('.mh-footer [data-footer-tagline],.mh-footer>span').textContent=usesLocalizedView(language)?narrative(language).headline:say(language,'A moment for your mind.','कुछ पल, अपने मन के लिए।');document.querySelector('#mh-motion').textContent=secondaryCopy(language)[paused?'resume':'pause'];
 document.body.classList.toggle('mh-in-checkin',view==='quiz');document.body.classList.toggle('mh-home-page',view==='home');
 document.querySelector('#mh-home').setAttribute('aria-current',view==='home'?'page':'false');document.querySelector('#mh-history').setAttribute('aria-current',view==='history'||view==='report'?'page':'false');
 if(view==='home'){app.innerHTML=mentalHomeMarkup({language});bindHomeInteractions(app,language,localizeStartButtons);thoughtWaves=mountThoughtWaves(app.querySelector('[data-thought-waves]'),{pagePaused:paused,strongerStrokes:true});if(answers.some(v=>v!==null)&&!report)app.insertAdjacentHTML('afterbegin',`<div class="mh-resume-banner"><span><strong>${completedCount(answers)} / ${QUESTION_TOTAL}</strong> · ${usesLocalizedView(language)?qt('completed','Questions completed'):say(language,'Ready when you are. Continue where you left off.','जब चाहें वहीं से जारी रखें जहाँ छोड़ा था।')}</span><div><button class="mh-secondary" data-action="resume" lang="${language}" dir="${languageDirection(language)}">${qt('Continue test','Continue my check-in','अपने जवाब देना जारी रखें')} →</button><button class="mh-link" data-action="discard" lang="${language}" dir="${languageDirection(language)}">${qt('removeDraft','Remove draft','अधूरा परीक्षण हटाएँ')}</button></div></div>`);}
 if(view==='home'){
  mountTestimonials(app,language);
  stopCommunityStats=mountCommunityStats(app,language);
 }
 if(view==='quiz'){app.innerHTML=quizMarkup(answers,language,draftSynced,questionnaireVersion);draftStatus();const first=resumeQuestion(answers)??0;if(completedCount(answers)===0)showChapter(0,false);else setActiveQuestion(first);}
 if(view!=='report'||fullView?.target!==report||fullView?.owner!==auth.state.user?.id||fullView?.locale!==language)fullView=null;
 const locked=view==='report'&&!reportDemo&&isWorkbookVersion(report?.version)&&!fullView;
 if(!locked||accessProbe?.target!==report||accessProbe?.owner!==auth.state.user?.id||accessProbe?.locale!==language)accessProbe=null;
 if(locked){
  if(report.cloudId&&!accessProbe){
   accessProbe={target:report,owner:auth.state.user?.id,locale:language,state:'checking',intent};
   checkSavedView(accessProbe);
  }
  const cloud=accountReports.state;
  const state=accessProbe?.state||(cloud.subscription?'subscription':'locked');
  mountSummary(app,report,language,state==='locked'&&cloud.reportTester?'test':state);
 }
 else if(view==='report'){
  app.innerHTML=showLocalizedReport?localizedReportMarkup(report,language,{content:fullView?.html,saved:!!report.cloudId||saved.some(row=>row.id===report.id)}):showPersonalReport?personalReportMarkup(report,reportHistory(),displayLanguage(language),fullView?.html):reportDemo?sampleReportMarkup({report,history:saved,language,preset:samplePreset,view:reportView,selection:reportSelection}):reportMarkup(report,reportHistory(),language,reportView,{...reportSelection,unlocked:!!fullView,preview:previewSelection});
  if(showLocalizedReport||reportDemo)fillLocalizedGuidance(app.querySelector('.six-report'),report,language);
  if(showPersonalReport){document.title=say(language,'Know Your Mind — Your personal reflection','Know Your Mind — आपकी व्यक्तिगत रिपोर्ट');}
 }
 if(view==='history'){app.innerHTML=accountHistoryMarkup({localReports:saved.toSorted((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)),cloud:accountReports.state,source:historySource,config:cloudConfig,autoSave:autoSaveEnabled(),selection:comparisonSelection,locale:language,saving:cloudSaving,status:statusLabel(cloudStatus)});bindHistoryStory(app,accountReports.state,comparisonSelection,language);if(pendingReportId&&!accountReports.state.userId&&cloudStatus){const notice=document.createElement('p');notice.className='history-notice';notice.setAttribute('role','status');notice.textContent=statusLabel(cloudStatus);app.querySelector('.mh-history')?.prepend(notice);}}
 if(view==='report'&&!reportDemo)renderCloudBanner();
 if(reportDemo&&view==='report')document.title=say(language,'Know Your Mind — Interactive sample report','Know Your Mind — Interactive उदाहरण रिपोर्ट');
 document.querySelector('#mh-history').hidden=false;
 localizeStartButtons();
 if(focus)focusHeading();
}
function loadSampleReport(){
 const data=sampleReportData(language,samplePreset);samplePreset=data.preset;report=data.report;saved=data.history;
 view='report';
}
let graphTooltipIndex=null;
function hideGraphTooltip(){const tip=document.querySelector('#wb-graphic-tooltip');if(tip)tip.hidden=true;graphTooltipIndex=null;}
function highlightGraphic(index){
 for(const button of app.querySelectorAll('[data-response-question]:not([data-preview-response])'))button.setAttribute('aria-pressed',String(Number(button.dataset.responseQuestion)===index));
 for(const mark of app.querySelectorAll('[data-infographic] [data-graphic-question]'))mark.classList.toggle('is-focused',Number(mark.dataset.graphicQuestion)===index);
}
function selectReportQuestion(index,scroll=false){
 if(!Number.isInteger(index)||index<0||index>=QUESTION_TOTAL||!isWorkbookVersion(report?.version))return;
 reportSelection={dimension:`dimension-${Math.floor(index/6)+1}`,question:index};highlightGraphic(index);hideGraphTooltip();
 for(const b of app.querySelectorAll('[data-workbook-question],[data-workbook-map]'))b.setAttribute('aria-pressed',String(Number(b.dataset.workbookQuestion??b.dataset.workbookMap)===index));
 if(reportView==='timeline'){
  app.querySelector('#wb-timeline-detail').innerHTML=workbookTimelineDetail(report,reportHistory(),index,displayLanguage(language));
  if(reportDemo){const notes=app.querySelectorAll('#wb-timeline-detail>.wb-help');if(notes.length)notes[notes.length-1].textContent=say(language,'These example dates and check-ins are fictional.','ये उदाहरण की तारीखें और परीक्षण काल्पनिक हैं।');}
 }else app.querySelector('#wb-question-detail').innerHTML=workbookQuestionReading(report.answers,index,displayLanguage(language),report.version);
 const status=app.querySelector('#wb-focus-status');
 if(status){const profile=dimensionProfile(report.answers,reportSelection.dimension),position=profile.items.indexOf(index);status.innerHTML=workbookFocusStatus(report.answers,index,displayLanguage(language));app.querySelector('#wb-focus-position').textContent=`${position+1} / 6`;app.querySelector('[data-response-step="-1"]').disabled=position===0;app.querySelector('[data-response-step="1"]').disabled=position===5;}
 if(scroll&&pointerInput)app.querySelector(reportView==='timeline'?'#wb-timeline-detail':'#wb-question-detail').scrollIntoView({behavior:motion(),block:window.matchMedia('(max-width:760px)').matches?'start':'nearest'});
}
function graphTooltip(event){
 if(event.pointerType==='touch'){hideGraphTooltip();return;}
 const mark=event.target.closest?.('[data-graphic-question]'),card=mark?.closest('[data-infographic]'),tip=app.querySelector('#wb-graphic-tooltip');
 if(!mark||!card||!tip||view!=='report'){hideGraphTooltip();return;}
 const index=Number(mark.dataset.graphicQuestion),profile=dimensionProfile(report.answers,(card.dataset.workbookDimension||card.dataset.dimensionId)),row=profile.rows.find(r=>r.index===index);if(!row)return;
 if(graphTooltipIndex!==index){const source=questionBankForTooltip(index);tip.innerHTML=`<strong>${esc(row.id)} · ${esc(source.text)}</strong><span>${esc(row.value===null?(language==='en'?'Not answered':responseState(language,false)):source.choices[row.value])}</span><small>${(language==='en'?'Select to explore this answer':journeyCopy(language).answer)}</small>`;graphTooltipIndex=index;}
 tip.hidden=false;tip.style.left=`${Math.max(10,Math.min(event.clientX+16,window.innerWidth-tip.offsetWidth-12))}px`;tip.style.top=`${Math.max(10,Math.min(event.clientY+16,window.innerHeight-tip.offsetHeight-12))}px`;
}
function questionBankForTooltip(index){const l=language;return {text:workbookQuestionsFor(report?.version)[index].texts[l],choices:workbookChoices(l)};}
function reportStorage(r){return isWorkbookVersion(r.version)?INNERLY_V1_STORAGE:r.version===REFLECTION60_VERSION?REFLECTION60_STORAGE:MENTAL_STORAGE;}
function updateSavedReports(key,rows){const reader=key===INNERLY_V1_STORAGE?readWorkbookReports:key===REFLECTION60_STORAGE?readReflectionReports:readSavedCheckins;saved=[...reader(JSON.stringify(rows)),...saved.filter(r=>reportStorage(r)!==key)];}
function showDialog(markup){lastFocus=document.activeElement;dialog.removeAttribute('aria-labelledby');dialog.innerHTML=`<button class="mh-dialog-close" aria-label="${siteCopy(language).close}" data-close>×</button>${markup}`;
 if(dialog.querySelector('#offer-title'))dialog.setAttribute('aria-labelledby','offer-title');
 dialog.showModal();
}
function closeDialog(){dialog.close();lastFocus?.focus?.();}
function startFresh(){cancelRouteRestore();questionnaireVersion=CURRENT_WORKBOOK_VERSION;answerLanguage=language;answers=Array(QUESTION_TOTAL).fill(null);report=null;draftEnabled=true;draftSynced=true;view='quiz';checkinSync.fresh(answers,language);countCheckin('start');render();}
function resume(){cancelRouteRestore();language=answerLanguage;report=null;view='quiz';render();goToQuestion(resumeQuestion(answers),'instant');}
function begin(){
 if(reportDemo){const next=new URL('./',location.href);next.searchParams.set('lang',language);next.searchParams.set('start','1');location.assign(next.href);return;}
 cancelGuide();
 if(answers.some(v=>v!==null)&&!isComplete(answers)){resume();return;}
 if(report&&!report.cloudId&&!saved.some(r=>r.id===report.id)){showDialog(`<h2>${(language==='en'?'Start a new check-in?':siteCopy(language).start)}</h2><p>${(language==='en'?'This report is not saved. You can go back to save or print it first.':draftCopy(language).unsaved)}</p><button class="mh-primary" id="mh-new-confirm">${qt('Start test','Start My Test','अपना टेस्ट शुरू करें')}</button>`);dialog.querySelector('#mh-new-confirm').onclick=()=>{closeDialog();startFresh();};return;}
 if(answers.some(v=>v!==null)&&!report){resume();}else startFresh();
}
function finish(){
 if(view!=='quiz')return;
 cancelGuide();
 cloudStatus='';
 if(!isComplete(answers)){const i=nextUnanswered(answers);if(view!=='quiz'){view='quiz';render();}app.querySelector('#mh-form-message').textContent=qt('A few answers are still missing.','A few answers are still missing. Let us finish those.','कुछ जवाब बाकी हैं। उन्हें पूरा करें।');goToQuestion(i);return;}
 report=makeCheckin(answers,{id:checkinSync.draft?.id||crypto.randomUUID(),createdAt:new Date().toISOString(),language,version:questionnaireVersion});let removed=true;
 countCheckin('complete');
 const stored=storeCurrentReport();
 if(stored&&draftEnabled){try{localStorage.removeItem(DRAFT_STORAGE);}catch{removed=false;}}
 draftEnabled=false;draftSynced=false;previewSelection={};reportView='snapshot';reportSelection={dimension:'dimension-1',question:0};view='report';render();
 if(!stored&&!autoSaveEnabled())app.querySelector('#mh-report-status').textContent=(language==='en'?'Your report is ready, but it could not be saved in this browser. Keep this page open and retry Save or use Print / PDF. Existing reports have not been removed.':qt('saveFailed','Save failed','रिपोर्ट सेव नहीं हुई। पेज खुला रखें।'));
 if(autoSaveEnabled()||stored)checkinSync.complete(report,cloudConfig?.consentVersion||'cloud-reports-v1');
 if(autoSaveEnabled()){cloudStatus='Saving your report…';renderCloudBanner();}
 else if(!removed)app.querySelector('#mh-report-status').textContent=draftCopy(language).retained;
}
function showChapter(area,focus=true){
 const chapter=app.querySelector('.mh-chapter'),stage=app.querySelector('.mh-question-stage');if(!chapter||!stage)return;
 activeChapter=area;chapter.hidden=false;stage.hidden=true;app.querySelectorAll('[data-tick]').forEach((tick,i)=>tick.classList.toggle('current',i===area*6));
 const names=questionnaireLocale(language,questionnaireVersion).dimensions;
 const descriptions=language==='hi'?['मैं स्प्राउट हूँ। आपके जवाबों के साथ मैं इस कागज़ से एक विमान बनाऊँगा। शुरुआत खुद को समझने से करें।','उन विचारों को पहचानना जो बार-बार आते हैं।','भावना और प्रतिक्रिया के बीच थोड़ा ठहरना।','अपने निर्णयों को समझना।','दूसरों से जुड़ते हुए अपनी ज़रूरतें पहचानना।','बदलाव का सामना करने के बारे में छह सवाल। फिर देखेंगे कि विमान कहाँ जाता है।']:language==='en'?['I’m Sprout. As you answer, I’ll fold this note into a paper plane. Let’s start with what you notice about yourself.','The stories your mind returns to.','Making room between feeling and reacting.','Moving forward with intention.','Connecting while staying true to yourself.','Six questions about how you handle change. Then we’ll see where the plane goes.']:[];
 chapter.querySelector('.mh-chapter-count').textContent=`${area+1} / 6`;
 chapter.querySelector('#mh-chapter-title').textContent=names[area];chapter.querySelector('.mh-chapter-description').textContent=descriptions[area]||'';
 chapter.style.setProperty('--chapter-tint',['#fff5df','#ffebe2','#ffedf1','#f0efff','#e5f6fb','#eef8e5'][area]);
 chapter.querySelector('.mh-chapter-art').innerHTML=checkinPanel(area,language);
 chapter.querySelector('.sprout-bubble').id='mh-fold-caption';
 if(focus){chapter.querySelector('#mh-chapter-title').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
}
function setActiveQuestion(i){
 const list=app.querySelector('.mh-question-list'),target=list?.querySelector(`#mh-q-${i}`);if(!target)return;
 activeQuizQuestion=i;app.querySelector('.mh-chapter').hidden=true;app.querySelector('.mh-question-stage').hidden=false;app.querySelectorAll('[data-tick]').forEach((tick,n)=>{tick.classList.toggle('done',validResponse(answers[n],n));tick.classList.toggle('current',n===i);});updateCompanion(app.querySelector('.mh-question-art'),answers,i,language);
 list.classList.add('has-question-focus');
 for(const question of list.querySelectorAll('.mh-question')){const current=question===target;question.hidden=!current;question.classList.toggle('is-current',current);}
 const area=Math.floor(i/6),names=questionnaireLocale(language,questionnaireVersion).dimensions;
 app.querySelector('.mh-question-area').textContent=`${names[area]} · ${i%6+1} / 6`;
 const previous=app.querySelector('[data-action="previous-question"]'),next=app.querySelector('[data-action="next-question"]');
 previous.disabled=i===0;next.disabled=!validResponse(answers[i],i);
 next.textContent=i===QUESTION_TOTAL-1?(isComplete(answers)?qt('See results','See my report','मेरी रिपोर्ट देखें')+' →':qt('Answer remaining questions →','Review unanswered','बाकी सवाल देखें')+' →'):`${qt('Next','Next','अगला')} →`;
}
function activateQuestionFrom(target){const question=target.closest?.('.mh-question');if(question&&!question.hidden)setActiveQuestion(Number(question.id.slice(5)));}
function goToQuestion(i,scrollBehavior=motion()){const target=app.querySelector(`#mh-q-${i}`);if(target){setActiveQuestion(i);const legend=target.querySelector('legend');legend.tabIndex=-1;legend.focus({preventScroll:true});window.scrollTo({top:0,behavior:scrollBehavior});}}
function nextQuizQuestion(i){
 if(!validResponse(answers[i],i))return;
 if(i===QUESTION_TOTAL-1){if(isComplete(answers))finish();else goToQuestion(nextUnanswered(answers),'instant');return;}
 const next=i+1;if(next%6===0&&answers.slice(next,next+6).every(value=>value===null))showChapter(next/6);else goToQuestion(next,'instant');
}
function persistDraft(){
 checkinSync.update(answers,answerLanguage,questionnaireVersion);draftEnabled=true;draftSynced=checkinSync.locallySaved;return draftSynced;
}
function statusLabel(status){
 if(language==='en')return status;
 const copy=journeyCopy(language);
 if(status.includes('another tab'))return draftCopy(language).conflict;
 if(status.startsWith('Waiting for connection'))return draftCopy(language).offline;
 if(status.startsWith('Could not save yet'))return qt('saveFailed',status,'सेव नहीं हुआ। पेज खुला रखें।');
 if(status==='Opening your report…')return siteCopy(language).loading;
 if(status.startsWith('Sign in to open'))return copy.signIn;
 if(status.startsWith('This report could not be opened')||status.startsWith('Please reopen'))return siteCopy(language).reports+' · '+paymentCopy(language).failed;
 if(status==='Progress kept here. Sign in to sync across devices.')return qt('saved','Saved in this browser','इस ब्राउज़र में सेव किया गया');
 if(status==='Could not save on this device. Keep this page open.')return qt('saveFailed',status,'सेव नहीं हुआ। यह पेज खुला रखें।');
 if(['Saving…','Saving your report…','Saving your report to your account…'].includes(status))return copy.saving;
 if(status==='Saved to your account'||status==='Saved to your account.')return copy.saved;
 return status;
}
function draftStatus(){const el=app.querySelector('#mh-draft-status');if(el){el.textContent=statusLabel(syncStatus)||(language==='en'?'Your progress saves automatically.':narrative(language).saved);if(syncStatus.includes('another tab')){const b=document.createElement('button');b.textContent=language==='en'?'Keep this draft':qt('Continue test','Continue test','इन्हीं जवाबों के साथ जारी रखें');b.onclick=()=>checkinSync.keepCurrent().catch(()=>{});el.append(' ',b);}}}
function takeBreak(){cancelGuide();persistDraft();view='home';render();}
function discardDraft(){
 cancelGuide();showDialog(`<h2>${(language==='en'?'Remove this unfinished check-in?':qt('removeDraft','Remove draft','अधूरा परीक्षण हटाएँ'))}</h2><p>${(language==='en'?'This removes your unfinished check-in from this browser and, when signed in, your account. Your completed saved reports stay as they are.':draftCopy(language).discard)}</p><button class="mh-primary" id="mh-discard-confirm">${qt('removeDraft','Remove draft','अधूरा परीक्षण हटाएँ')}</button>`);
 dialog.querySelector('#mh-discard-confirm').onclick=async()=>{try{await checkinSync.discard();localStorage.removeItem(DRAFT_STORAGE);}catch{dialog.querySelector('p').textContent=(language==='en'?'The draft could not be removed. Please try again.':paymentCopy(language).failed);return;}answers=Array(QUESTION_TOTAL).fill(null);report=null;draftEnabled=false;draftSynced=false;closeDialog();view='home';render();};
}
function reviewAnswers(){
 cancelGuide();showDialog(`<h2>${qt('Questions','Your answers, at a glance','आपके जवाब, एक नज़र में')}</h2><p>${['en','hi'].includes(language)?say(language,'Choose any question to review it. A tick means answered.','किसी भी सवाल पर वापस जाएँ। टिक यानी जवाब दिया गया है।'):`✓ ${responseState(language,true)}`}</p><div class="mh-question-map">${answers.map((a,i)=>`<button data-jump="${i}" class="${validResponse(a,i)?'done':''}" aria-label="${qt('Question','Question','सवाल')} ${i+1}, ${responseState(language,validResponse(a,i))}">${i+1}${validResponse(a,i)?'<small aria-hidden="true">✓</small>':''}</button>`).join('')}</div>`);
}
function updateGrowth(){const s=growthState(answers),tree=app.querySelector('#mh-growth');if(!tree)return;app.querySelector('#mh-progress-percent').innerHTML=`${s.percent}<span>%</span>`;app.querySelector('#mh-progress').setAttribute('aria-valuetext',`${s.percent}% · ${s.count} / ${QUESTION_TOTAL}`);tree.style.setProperty('--tree-stem',String(s.stem));tree.dataset.stage=s.stage;tree.querySelector('#mh-growth-art').setAttribute('aria-label',`${qt('completed','Completed questions','पूरे हुए सवाल')}: ${s.count} / ${QUESTION_TOTAL}`);tree.querySelectorAll('[data-leaf]').forEach(el=>el.classList.toggle('revealed',Number(el.dataset.leaf)<s.leaves));tree.querySelectorAll('.mh-growth-stages i').forEach((el,i)=>el.classList.toggle('done',i===0?s.count>0:s.progress>=[0,.25,.5,1][i]));tree.querySelector('#mh-growth-caption').textContent=growthCaption(language,s.count,QUESTION_TOTAL);}
function recordAnswer(i,value){
 if(!validResponse(value,i))return;
 const wasAnswered=validResponse(answers[i],i);answers[i]=value;
 pulseCheckinActivity();
 app.querySelector(`#mh-q-${i}`)?.classList.add('answered');
 const count=answers.filter((v,j)=>validResponse(v,j)).length;setActiveQuestion(i);app.querySelector('#mh-progress').value=count;app.querySelector('#mh-progress-label').textContent=`${count} / ${QUESTION_TOTAL}`;app.querySelector('#mh-form-message').textContent='';app.querySelector('[data-action="break"]').disabled=false;updateGrowth();cancelGuide();persistDraft();draftStatus();
 if(wasAnswered||!pointerInput)return;
 guideTimer=setTimeout(()=>{if(view==='quiz'&&activeQuizQuestion===i&&i<QUESTION_TOTAL-1)nextQuizQuestion(i);},paused||reduce.matches?120:440);
}
function openReportPDF(button){return requestReport(button,'pdf');}

function choosePlan(target,intent,owner,trigger){
 const reference=app.querySelector('[data-free-summary] [data-glimpse-source]')?.dataset;
 showDialog(purchaseOptions(target.cloudId,language,intent,target.createdAt,reference,accountReports.state.reportTester));
 // The initiating control was disabled while access was being checked.
 if(trigger){
  lastFocus=trigger;
  dialog.addEventListener('close',()=>{
   if(!dialog.open&&trigger.isConnected)trigger.focus({preventScroll:true});
  },{once:true});
 }
 const offer=dialog.querySelector('.report-offer');
 dialog.addEventListener('close',()=>{if(!dialog.open&&offer.isConnected)offer.remove();},{once:true});
 bindOffer(offer);
 for(const link of dialog.querySelectorAll('[data-plan]'))link.onclick=async event=>{
  event.preventDefault();
  const plan=link.dataset.plan;
  closeDialog();
  if(view!=='report'||owner!==auth.state.user?.id)return;
  // Automatic save can finish while the chooser is on screen.
  if(report!==target&&report?.clientId!==target.id)return;
  if(!owner){
   try{rememberSelection(sessionStorage,target.id,intent,'signin-'+plan);}catch{}
   return requestAccount();
  }
  return requestReport(null,intent,plan);
 };
}

async function requestReport(button,intent,plan=null){
 const target=report,owner=auth.state.user?.id,locale=language;
 const current=()=>view==='report'&&report===target&&owner===auth.state.user?.id&&language===locale;
 if(!target||button?.disabled)return;
 const free=()=>{
  if(!current())return;
  if(intent==='view'){fullView={target,owner,locale,html:null};render();return;}
  if(!reportExporter.open(button))window.print();
 };
 if(reportDemo||!isWorkbookVersion(target.version))return free();
 if(button)button.disabled=true;
 const unavailable=message=>{if(current())showDialog(language==='en'?'<h2>Report unavailable</h2><p>'+esc(message)+'</p>':'<h2>'+esc(siteCopy(language).reports)+'</h2><p>'+esc(paymentCopy(language).failed)+'</p>');};
 try{
  const config=await cloudConfiguration;
  if(!current())return;
  // Require receipts for personal workbooks on every host, including previews.
  await downloadAccess({api:cloudApi,config,report:target,intent,language:locale,free,unavailable,production:true,
   paid:(content,access)=>{
    if(!current())return;
    if(intent==='view'){accountReports.setAccess(target.cloudId,access);fullView={target,owner,locale,html:content};render();return;}
    reportExporter.open(button,async mode=>{
     if(!current())throw new Error('Please reopen the report.');
     const result=await content(mode);
     if(!current())throw new Error('Please reopen the report.');
     return result;
    });
   },
   save:async()=>{
    if(!current())return;
    if(!plan&&!owner)return choosePlan(target,intent,owner,button);
    if(!owner)return requestAccount();
    if(!plan){
     const access=await cloudApi('/billing/paddle/access');
     if(!current())return;
     if(!access.active)return choosePlan(target,intent,owner,button);
    }
    const copy=paymentCopy(locale),ui=siteCopy(locale);
    showDialog(locale!=='en'?`<h2>${esc(ui.save)}</h2><p>${esc(copy.save)}</p><button class="mh-primary" id="save-for-report">${esc(ui.save)} →</button>`:'<h2>Save this report first</h2><p>Save an encrypted copy of your answers to your account to connect access to this report. You can delete it from My reports.</p><button class="mh-primary" id="save-for-report">Save and continue</button>');
    dialog.querySelector('#save-for-report').onclick=async()=>{
     closeDialog();
     if(view!=='report'||owner!==auth.state.user?.id||(!current()&&report?.clientId!==target.id))return;
     if(current())await saveAccountReport(target).catch(error=>unavailable(error.message));
     if(view==='report'&&report?.cloudId&&report.clientId===target.id&&owner===auth.state.user?.id)requestReport(null,intent,plan);
    };
   },
   offer:()=>{
    if(!current())return;
    accountReports.setAccess(target.cloudId,'locked');
    if(!plan)return choosePlan(target,intent,owner,button);
    try{rememberSelection(sessionStorage,target.cloudId,intent,plan,plan==='report'&&accountReports.state.reportTester);}
    catch{return unavailable('Enable session storage to continue with this report.');}
    try{localStorage.setItem(LANGUAGE_STORAGE,locale);}catch{}
    location.assign('/checkout?plan='+plan);
   }
  });
 }catch(error){unavailable(error.message);}
 finally{if(button)button.disabled=false;}
}

async function resumePlanAfterSignIn(){
 if(view!=='report'||!report||!auth.state.user?.id||report.cloudId)return;
 let choice;
 try{choice=takeSelection(sessionStorage,'signin');}catch{return;}
 if(!choice||choice.reportId!==report.id)return;
 await requestReport(null,choice.intent,choice.plan.slice(7));
}
function renderCloudBanner(){
 app.querySelector('.cloud-report-banner')?.remove();
 if(reportDemo||view!=='report'||!report||!isWorkbookVersion(report.version))return;
 const copy=journeyCopy(language),t=siteCopy(language);
 const text=statusLabel(cloudStatus)||(language!=='en'?(report.cloudId?copy.saved:autoSaveEnabled()?narrative(language).saved:copy.signIn):report.cloudId?'Saved to your account. Available when you sign in on another device.':autoSaveEnabled()?'This report is not saved to your account yet.':'Sign in to save your report and see it on any device.');
 const afterSummary=!cloudStatus&&app.querySelector('[data-free-summary]');
 app.insertAdjacentHTML(afterSummary?'beforeend':'afterbegin',`<aside class="cloud-report-banner"><p role="status">${esc(text)}</p>${report.cloudId?`<button data-cloud-action="history">${language==='en'?'My reports &amp; comparison':esc(t.reports+' · '+t.compare)}</button>`:autoSaveEnabled()&&checkinSync.isPending(report.id)?(/^Saving/.test(cloudStatus)?'':`<button data-cloud-action="retry-sync">${language==='en'?'Retry sync':'↻ '+esc(t.save)}</button>`):`<button data-cloud-save="current" ${cloudSaving?'disabled':''}>${cloudSaving?esc(copy.saving):language!=='en'?esc(autoSaveEnabled()?t.save:t.signIn):autoSaveEnabled()?'Save to account':'Sign in to save'}</button>`}</aside>`);
}
async function saveAccountReport(target){
 if(cloudSaving)throw new Error('A report is still saving. Please wait for it to finish.');const owner=accountReports.state.userId;
 cloudSaving=true;cloudStatus='Saving your report to your account…';if(view==='history')render(false);else renderCloudBanner();
 try{const savedReport=await accountReports.save(target,cloudConfig.consentVersion);if(!savedReport||owner!==accountReports.state.userId)return;
  cloudStatus='Saved to your account.';if(report===target)report=savedReport;else accountReports.load();
 }catch(error){if(owner===accountReports.state.userId)cloudStatus=error.message+' You can retry saving this report.';}
 finally{if(owner===accountReports.state.userId){cloudSaving=false;if(view==='report')render(false);else if(view==='history')render(false);}}
}
async function cloudConsent(target=null){
 await cloudConfiguration;if(auth.state.status!=='signed-in'){requestAccount();return;}
 if(!cloudConfig?.cloudEnabled)throw new Error('Account saving is temporarily unavailable. Your report is safe on this device.');
 if(target)await saveAccountReport(target);
}
async function handleCloudAction(button){
 const action=button.dataset.cloudAction;
 if(action==='signin'){requestAccount();return;}
 if(action==='history'){historySource='account';goHistory();return;}
 if(action==='refresh'||action==='more'){await accountReports.load(action==='more');return;}
 if(action==='autosave')return;
 if(button.dataset.cloudSave){const target=button.dataset.cloudSave==='current'?report:saved.find(r=>r.id===button.dataset.cloudSave);if(target)await cloudConsent(target);return;}
 if(button.dataset.cloudOpen){const target=accountReports.state.reports.find(r=>r.id===button.dataset.cloudOpen);if(target)openSaved(target);return;}
 if(button.dataset.cloudDelete){const target=accountReports.state.reports.find(r=>r.id===button.dataset.cloudDelete),owner=accountReports.state.userId;if(!target)return;
  const ui=siteCopy(language);
  showDialog(language!=='en'?`<h2>${esc(ui.remove)}</h2><p>${esc(paymentCopy(language).remove)}</p><p id="cloud-delete-error" role="alert"></p><button class="mh-primary" id="cloud-delete-confirm">${esc(ui.remove)}</button>`:`<h2>Delete this account report?</h2><p>This permanently removes this report from your account. A separate copy saved in this browser or downloaded as a PDF stays available until you delete it.</p><p id="cloud-delete-error" role="alert"></p><button class="mh-primary" id="cloud-delete-confirm">Delete account report</button>`);
  dialog.querySelector('#cloud-delete-confirm').onclick=async()=>{if(owner!==accountReports.state.userId){closeDialog();return;}const confirm=dialog.querySelector('#cloud-delete-confirm');confirm.disabled=true;try{await accountReports.remove(target.id);if(owner!==accountReports.state.userId)return;if(report?.cloudId===target.id)report=null;closeDialog();view='history';render(false);}catch(error){dialog.querySelector('#cloud-delete-error').textContent=error.message;confirm.disabled=false;}};
 }
}
function saveReport(){if(!reportDemo&&report)cloudConsent(report).catch(error=>{cloudStatus=error.message;renderCloudBanner();});}
function storeCurrentReport(){
 if(reportDemo)return false;
 try{const key=reportStorage(report);updateSavedReports(key,saveLocalReport(localStorage,key,report));return true;}catch{return false;}
}
function clearAuthReturn(){if(reportDemo)return;try{sessionStorage.removeItem(AUTH_RETURN_STORAGE);}catch{}}
function updateAuthHeader(state){
 if(!reportDemo&&typeof accountReports!=='undefined'){
  const previous=accountReports.state.userId,next=state.status==='signed-in'?state.user?.id:null;
  if(previous!==next){
   fullView=null;accessProbe=null;
   if(next)queueMicrotask(resumePlanAfterSignIn);
   dialog.querySelector('#mh-account-admin')?.remove();
   answers=Array(QUESTION_TOTAL).fill(null);draftEnabled=false;draftSynced=false;
   if(report?.cloudId){report=null;answers=Array(QUESTION_TOTAL).fill(null);view='history';closeDialog();}
   comparisonSelection={};cloudStatus='';cloudSaving=false;accountReports.setUser(next);checkinSync.setUser(next);
   if(next){accountReports.load();if(pendingReportId)queueMicrotask(restoreAppRoute);}
   for(const popup of document.querySelectorAll('.report-export-host,.report-export-dialog'))popup.close();
  }
 }
 const button=document.querySelector('#mh-auth');if(!button)return;
 if(reportDemo){button.hidden=false;button.disabled=false;button.textContent=say(language,'Account','खाता');return;}
 button.hidden=state.status==='disabled';button.disabled=state.status==='loading';
 const t=siteCopy(language);
 button.textContent=state.status==='loading'?t.loading:state.status==='signed-in'?t.account:t.signIn;
 button.setAttribute('aria-busy',String(state.status==='loading'));
}
const authText=(en,hi)=>esc(extendedText(language,en,hi));
function authError(){
 showDialog(`<h2>${authText('Sign-in is unavailable right now','अभी साइन इन नहीं हो पा रहा')}</h2><p>${authText('Your check-in is still here. You can continue without an account, or try sign-in again.','आपका परीक्षण यहीं है। बिना खाते के जारी रखें या फिर साइन इन करके देखें।')}</p><div class="mh-account-actions"><button class="mh-secondary" data-close>${authText('Continue here','यहीं जारी रखें')}</button><button class="mh-primary" id="mh-auth-retry">${authText('Try again','फिर कोशिश करें')}</button></div>`);
 dialog.querySelector('#mh-auth-retry').onclick=()=>{closeDialog();requestAccount();};
}
async function openAccount(){
 try{
  await loadExtendedCopy(language);
  await auth.ready();
  if(auth.state.status!=='signed-in'){await auth.signIn(language);return;}
  const user=auth.state.user;
  showDialog(`<h2>${authText('Your Know Your Mind account','आपका Know Your Mind खाता')}</h2><p class="mh-account-email">${esc(user?.primaryEmailAddress?.emailAddress||user?.fullName||'')}</p><p class="mh-footnote">${authText('Your reports save automatically to your account. Sign in on any device to see them. Use a private device; recovery copies may remain after signing out.','Reports अपने आप खाते में सेव होती हैं। किसी भी device पर साइन इन करके खोलें। निजी device इस्तेमाल करें; साइन आउट के बाद recovery copies रह सकती हैं।')}</p><div class="mh-account-actions"><button class="mh-primary" id="mh-account-reports">${authText('My reports & comparisons','मेरी रिपोर्ट और तुलना')}</button><button class="mh-secondary" id="mh-account-manage">${authText('Manage account','खाता मैनेज करें')}</button><button class="mh-secondary" id="mh-account-out">${authText('Sign out','साइन आउट')}</button></div>`);
  dialog.querySelector('#mh-account-reports').onclick=()=>{closeDialog();historySource='account';goHistory();};
  dialog.querySelector('#mh-account-manage').onclick=async()=>{closeDialog();try{await auth.profile();}catch{authError();}};
  dialog.querySelector('#mh-account-out').onclick=async()=>{closeDialog();try{await auth.signOut(language);}catch{authError();}};
  const accountActions=dialog.querySelector('.mh-account-actions');
  if(cloudConfig?.paddle?.enabled)accountActions.insertAdjacentHTML('beforeend','<a href="https://paddle.net/" class="mh-secondary" target="_blank" rel="noopener noreferrer">'+esc(offerCopy(language).manage)+' · Paddle</a>');
  cloudApi('/me').then(me=>{
   if(me.feedbackAdmin!==true||me.userId!==user.id||auth.state.user?.id!==user.id||!accountActions.isConnected||!dialog.open)return;
   const link=document.createElement('a');link.id='mh-account-admin';link.className='mh-secondary';link.href='/admin';link.textContent=extendedText(language,'Feedback admin','Feedback एडमिन');
   accountActions.insertBefore(link,accountActions.querySelector('#mh-account-out'));
  }).catch(()=>{});

 }catch{authError();}
}
async function requestAccount(){
 if(reportDemo){location.assign('./?account=1');return;}
 cancelGuide();
 await loadExtendedCopy(language);
 const unsavedReport=report&&!report.cloudId&&!saved.some(r=>r.id===report.id);
 const unsavedAnswers=!report&&answers.some(v=>v!==null)&&!draftSynced;
 const proceed=()=>{
  try{rememberAuthReturn(sessionStorage,{view:pendingReportId?'report':view,reportId:report?.id||pendingReportId||null,language});}
  catch{ /* Existing browser saves still remain available if session storage is blocked. */ }
  openAccount();
 };
 if(!unsavedReport&&!unsavedAnswers){proceed();return;}
 showDialog(`<h2>${authText('Keep your check-in before signing in','साइन इन से पहले अपना परीक्षण रखें')}</h2><p>${authText('Sign-in or account settings can reload this page. Save your current answers here first so you can return to them. This saves only in this browser, where other people using this device could read them. It does not upload them to your account.','साइन इन या खाते की settings से पेज दोबारा खुल सकता है। पहले जवाब यहीं सेव करें ताकि वापस जारी रख सकें। यह केवल इसी ब्राउज़र में सेव होगा, जहाँ इस device का इस्तेमाल करने वाले दूसरे लोग इसे देख सकते हैं। जवाब खाते पर upload नहीं होंगे।')}</p><p id="mh-auth-save-error" role="status"></p><div class="mh-account-actions"><button class="mh-secondary" data-close>${authText('Stay in my check-in','परीक्षण में रहें')}</button><button class="mh-primary" id="mh-auth-save">${authText('Save here & continue','यहीं सेव करें और आगे बढ़ें')}</button></div>`);
 dialog.querySelector('#mh-auth-save').onclick=()=>{
  if(!(unsavedReport?storeCurrentReport():persistDraft())){dialog.querySelector('#mh-auth-save-error').textContent=extendedText(language,'Saving failed. Keep this page open; your answers are still here.','सेव नहीं हुआ। पेज खुला रखें; जवाब यहीं हैं।');return;}
  draftStatus();closeDialog();proceed();
 };
}
app.addEventListener('focusin',e=>activateQuestionFrom(e.target));
app.addEventListener('pointerdown',e=>{activateQuestionFrom(e.target);cancelGuide();pointerInput=true;if(view==='quiz')window.scrollTo({top:window.scrollY,behavior:'instant'});});app.addEventListener('keydown',()=>{pointerInput=false;cancelGuide();});
app.addEventListener('change',e=>{
 if(e.target.matches('[data-compare]')){
  const key=e.target.dataset.compare;
  comparisonSelection={...comparisonSelection,[key]:key==='question'?Number(e.target.value):e.target.value};
  render(false);
  app.querySelector('[data-difference]:enabled')?.click();
  app.querySelector(`[data-compare="${key}"]`)?.focus({preventScroll:true});
  return;
 }

 if(e.target.matches('[data-answer]'))recordAnswer(Number(e.target.dataset.answer),Number(e.target.value));
 if(e.target.matches('[data-workbook-area]')&&isWorkbookVersion(report?.version)){
  const profile=dimensionProfile(report.answers,e.target.value);reportSelection={dimension:profile.id,question:profile.items[0]};
  const y=window.scrollY;render(false);app.querySelector('[data-workbook-area]')?.focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});
 }
});
app.addEventListener('pointermove',graphTooltip);app.addEventListener('pointerleave',hideGraphTooltip);window.addEventListener('scroll',hideGraphTooltip,{passive:true});
app.addEventListener('keydown',e=>{
 const mark=e.target.closest('[data-detail-graphic] [data-graphic-question]');if(!mark)return;
 if(['Enter',' '].includes(e.key)){e.preventDefault();selectReportQuestion(Number(mark.dataset.graphicQuestion));}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const profile=dimensionProfile(report.answers,reportSelection.dimension),at=profile.items.indexOf(Number(mark.dataset.graphicQuestion)),next=profile.items[Math.max(0,Math.min(5,at+(e.key==='ArrowRight'?1:-1)))];selectReportQuestion(next);app.querySelector(`[data-detail-graphic] [data-graphic-question="${next}"]`)?.focus({preventScroll:true});}
});
app.addEventListener('click',e=>{
 hideGraphTooltip();
 const detailMark=e.target.closest('[data-detail-graphic] [data-graphic-question]');if(detailMark){selectReportQuestion(Number(detailMark.dataset.graphicQuestion));return;}
 const button=e.target.closest('button');if(!button)return;
 if(button.dataset.historySource){historySource=button.dataset.historySource;comparisonSelection={};render(false);if(historySource==='account'&&!accountReports.state.loaded)accountReports.load();return;}
 if(button.dataset.cloudAction||button.dataset.cloudOpen||button.dataset.cloudSave||button.dataset.cloudDelete){handleCloudAction(button).catch(error=>{cloudStatus=error.message;showDialog(`<h2>${esc(siteCopy(language).reports)}</h2><p role="alert">${esc(error.message)}</p><button class="mh-secondary" data-close>${esc(siteCopy(language).close)}</button>`);});return;}

 if(button.dataset.responseQuestion!==undefined){
  const index=Number(button.dataset.responseQuestion);
  if(button.hasAttribute('data-preview-response')){
   const card=button.closest('[data-preview-card]');if(!card)return;
   previewSelection[button.dataset.responseDimension]=index;
   card.querySelectorAll('[data-response-question]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   card.querySelector('.rp-detail').innerHTML=previewResponseDetail(report.answers,index,displayLanguage(language));
  }else selectReportQuestion(index);
  return;
 }
 if(button.dataset.exploreArea){
  const profile=dimensionProfile(report.answers,button.dataset.exploreArea);reportSelection={dimension:profile.id,question:profile.items[0]};
  for(const card of app.querySelectorAll('[data-workbook-dimension]'))card.setAttribute('aria-pressed',String(card.dataset.workbookDimension===profile.id));
  app.querySelector('#mh-topic-reading').innerHTML=workbookDimensionReading(report.answers,profile.id,language,reportSelection.question);highlightGraphic(reportSelection.question);
  app.querySelector(`[data-explore-area="${profile.id}"]`)?.focus({preventScroll:true});return;
 }
 if(button.dataset.responseStep){const profile=dimensionProfile(report.answers,reportSelection.dimension),position=profile.items.indexOf(reportSelection.question),index=profile.items[position+Number(button.dataset.responseStep)];if(index!==undefined)selectReportQuestion(index);return;}
 if(button.dataset.samplePreset&&reportDemo){samplePreset=button.dataset.samplePreset;loadSampleReport();const y=window.scrollY;render(false);app.querySelector(`[data-sample-preset="${samplePreset}"]`)?.focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});return;}
 if(button.dataset.feelingBar!==undefined){for(const b of app.querySelectorAll('[data-feeling-bar]'))b.setAttribute('aria-pressed',String(b===button));app.querySelector('#mh-feeling-reading').textContent=feelingReading(button.dataset.feelingKey,Number(button.dataset.feelingBar),language);return;}
 if(button.dataset.theme){for(const b of app.querySelectorAll('[data-theme]'))b.setAttribute('aria-pressed',String(b===button));app.querySelector('#mh-theme-content').innerHTML=themeMarkup(button.dataset.theme,displayLanguage(language));localizeStartButtons();return;}
 if(button.dataset.demoView){for(const b of app.querySelectorAll('[data-demo-view]'))b.setAttribute('aria-pressed',String(b===button));app.querySelector('#mh-demo-content').innerHTML=sampleReport(button.dataset.demoView,displayLanguage(language));return;}
 if(button.dataset.workbookDimension){
  const profile=dimensionProfile(report.answers,button.dataset.workbookDimension),mark=e.target.closest('[data-graphic-question]'),index=Number(mark?.dataset.graphicQuestion);reportSelection={dimension:profile.id,question:mark&&profile.items.includes(index)?index:profile.items[0]};
  for(const b of app.querySelectorAll('[data-workbook-dimension]'))b.setAttribute('aria-pressed',String(b===button));
  app.querySelector('#mh-topic-reading').innerHTML=workbookDimensionReading(report.answers,profile.id,language,reportSelection.question);highlightGraphic(reportSelection.question);
  if(pointerInput&&(button.hasAttribute('data-infographic')||window.matchMedia('(max-width:760px)').matches))app.querySelector('#mh-topic-reading').scrollIntoView({behavior:motion(),block:'start'});return;
 }
 if(button.dataset.workbookQuestion!==undefined||button.dataset.workbookMap!==undefined){
  selectReportQuestion(Number(button.dataset.workbookQuestion??button.dataset.workbookMap),true);return;
 }
 if(button.dataset.workbookOpen){
  const profile=dimensionProfile(report.answers,button.dataset.workbookOpen);reportSelection={dimension:profile.id,question:profile.items[0]};reportView='snapshot';render(false);
  const target=app.querySelector(`[data-workbook-dimension="${profile.id}"]`);target?.focus({preventScroll:true});target?.scrollIntoView({behavior:motion(),block:'center'});return;
 }
 if(button.dataset.reflectionTopic){for(const b of app.querySelectorAll('[data-reflection-topic]'))b.setAttribute('aria-pressed',String(b===button));app.querySelector('#mh-topic-reading').innerHTML=topicReading(report.answers,button.dataset.reflectionTopic,language);return;}
 if(button.dataset.reportView){reportView=button.dataset.reportView;const y=window.scrollY;render(false);app.querySelector(`[data-report-view="${reportView}"]`).focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});return;}
 if(button.dataset.screenDetail){for(const b of app.querySelectorAll('[data-screen-detail]'))b.setAttribute('aria-pressed',String(b===button));app.querySelector('#mh-score-reading').innerHTML=screeningDetail(report,button.dataset.screenDetail,displayLanguage(language));return;}
 if(button.dataset.historyPoint){const r=button.dataset.historyPoint===report.id?report:saved.find(r=>r.id===button.dataset.historyPoint);if(r){showDialog(`<h2>${say(language,'A check-in snapshot','परीक्षण की झलक')}</h2><p>${new Date(r.createdAt).toLocaleDateString(language)} · PHQ-4 ${r.scores.total}/12</p>${screenBars(r.scores,displayLanguage(language))}<p>${say(language,'This describes that two-week period, not a prediction.','यह उस दो-सप्ताह की अवधि के बारे में है, आगे का अनुमान नहीं।')}</p>`);}return;}
 if(button.dataset.buyReport||button.dataset.open){
  const source=button.dataset.source==='cloud'?accountReports.state.reports:saved;
  const target=source.find(r=>r.id===(button.dataset.buyReport||button.dataset.open));
  if(target)openSaved(matchingAccountCopy(target,accountReports.state)||target,button.dataset.buyReport?'buy':'view');
  return;
 }
 if(button.dataset.action==='retry-report'&&accessProbe){openSaved(report,accessProbe.intent);return;}
 if(button.dataset.delete){const id=button.dataset.delete;showDialog(`<h2>${(language==='en'?'Delete this saved check-in?':siteCopy(language).remove)}</h2><p>${(language==='en'?'This removes its answers and report from this browser. Downloaded copies are not affected.':draftCopy(language).remove)}</p><button class="mh-primary" id="mh-delete-confirm">${(language==='en'?'Delete this check-in':siteCopy(language).remove)}</button>`);dialog.querySelector('#mh-delete-confirm').onclick=()=>{try{const key=reportStorage(saved.find(r=>r.id===id));updateSavedReports(key,removeLocalReport(localStorage,key,id));if(report?.id===id){report=null;answers=Array(QUESTION_TOTAL).fill(null);draftEnabled=false;draftSynced=false;}view='history';closeDialog();render();}catch{dialog.querySelector('p').textContent=(language==='en'?'Deletion failed. Please try again.':paymentCopy(language).failed);}};return;}
 switch(button.dataset.action){case'dimension-overview':{const target=app.querySelector(`[data-infographic][data-workbook-dimension="${reportSelection.dimension}"]`);target?.focus({preventScroll:true});target?.scrollIntoView({behavior:motion(),block:'center'});break;}case'full-report':case'report-offer':case'unlock-preview':requestReport(button,'view');break;case'begin':begin();break;case'new-test':newTest();break;case'history':goHistory();break;case'home':view='home';render();break;case'resume':resume();break;case'break':takeBreak();break;case'chapter-continue':goToQuestion(activeChapter*6,'instant');break;case'previous-question':cancelGuide();goToQuestion(Math.max(0,activeQuizQuestion-1),'instant');break;case'next-question':cancelGuide();nextQuizQuestion(activeQuizQuestion);break;case'discard':discardDraft();break;case'review':reviewAnswers();break;case'unanswered':cancelGuide();goToQuestion(resumeQuestion(answers),'instant');break;case'finish':finish();break;case'preview':{const p=app.querySelector('#mh-report-preview');p.tabIndex=-1;p.focus({preventScroll:true});p.scrollIntoView({behavior:motion(),block:'start'});break;}case'save':saveReport();break;case'share-report':{
  const l=language;
  showDialog(shareReportMarkup(l));
  openReportShare(dialog,app,{language:l,onPDF:()=>{closeDialog();openReportPDF(button);}});
  break;
 }case'print':openReportPDF(button);break;}
});
dialog.addEventListener('click',e=>{const jump=e.target.closest('[data-jump]');if(jump){closeDialog();goToQuestion(Number(jump.dataset.jump),'instant');return;}if(e.target.closest('[data-close]'))closeDialog();});dialog.addEventListener('cancel',()=>lastFocus?.focus?.());
async function openPurchasedReport(id,intent){
 await auth.ready();
 const owner=auth.state.user?.id;
 if(!owner||view!=='history')return;
 const row=await cloudApi('/reports/'+encodeURIComponent(id));
 if(owner!==auth.state.user?.id||view!=='history'||row.id!==id)return;
 openSaved({...row,cloudId:id},intent==='pdf'?'pdf':'return');
}
function goHome(){cancelRouteRestore();if(reportDemo){const next=new URL('./',location.href);next.searchParams.set('lang',language);location.assign(next.href);return;}view='home';render();}
document.querySelector('#mh-home').onclick=goHome;document.querySelector('.mh-brand').onclick=e=>{e.preventDefault();goHome();};document.querySelector('#mh-history').onclick=goHistory;
document.querySelector('#mh-auth').onclick=requestAccount;
document.querySelector('#mh-language').onchange=e=>{if(view==='quiz'&&answers.some(v=>v!==null)){e.target.value=language;showDialog(`<h2>${qt('keepLanguage','Keep one language for this check-in','इस परीक्षण में एक ही भाषा रखें')}</h2>${['en','hi'].includes(language)?`<p>${say(language,'Finish this check-in in the language you started with. You can change languages for a new one.','यह परीक्षण उसी भाषा में पूरा करें जिसमें शुरू किया था। नए परीक्षण के लिए भाषा बदल सकते हैं।')}</p>`:''}`);return;}language=e.target.value;if(reportDemo)loadSampleReport();if(view==='quiz')answerLanguage=language;if(!reportDemo)try{localStorage.setItem(LANGUAGE_STORAGE,language);}catch{}const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);render();};
document.querySelector('#mh-large').onclick=e=>{const large=document.body.classList.toggle('mh-large');e.currentTarget.setAttribute('aria-pressed',String(large));};
document.querySelector('#mh-motion').onclick=e=>{paused=!paused;thoughtWaves?.setPagePaused(paused);document.body.classList.toggle('mh-paused',paused);e.currentTarget.setAttribute('aria-pressed',String(paused));e.currentTarget.textContent=secondaryCopy(language)[paused?'resume':'pause'];};
let printDetails=[];
window.addEventListener('beforeprint',()=>{
 if(view==='history'){
  const charts=app.querySelector('.comparison-charts');
  if(charts){printDetails=[[charts,charts.open]];charts.open=true;}
  return;
 }
 if(view!=='report'||!report||app.querySelector('[data-free-summary]'))return;printDetails=[...app.querySelectorAll('details')].map(d=>[d,d.open]);printDetails.forEach(([d])=>d.open=true);if((isWorkbookVersion(report.version)||report.version===REFLECTION60_VERSION))return;app.querySelector('.mh-report').insertAdjacentHTML('beforeend',`<section class="mh-print-graphs"><h2>${say(language,'Your screening snapshot','आपकी screening झलक')}</h2>${screenBars(report.scores,displayLanguage(language))}<h2>${(language==='en'?'Your answers':siteCopy(language).history)}</h2>${responseBars(report.answers,displayLanguage(language))}<h2>${say(language,'Your saved timeline','आपकी सेव यात्रा')}</h2>${historyChart([...saved.filter(r=>r.id!==report.id),report],displayLanguage(language),false,report.language)}</section>`);});
window.addEventListener('afterprint',()=>{app.querySelector('.mh-print-graphs')?.remove();printDetails.forEach(([d,open])=>d.open=open);printDetails=[];});
window.addEventListener('beforeunload',e=>{if(!report&&!draftSynced&&answers.some(v=>v!==null)){e.preventDefault();e.returnValue='';}});
// Consume the navigation marker once. Health data is restored only from the
// same existing browser saves, never from Clerk or an account identity.
let authReturn=null;if(!reportDemo)try{authReturn=takeAuthReturn(sessionStorage);}catch{}
if(authReturn){
 language=resolveQuestionLanguage({url:authReturn.language});
 if(authReturn.view==='quiz'){view='quiz';language=answerLanguage;}
 else if(authReturn.view==='report'){const found=saved.find(r=>r.id===authReturn.reportId);if(found){report=found;view='report';}else if(authReturn.reportId){const target=new URL(location.href);target.pathname='/report/'+encodeURIComponent(authReturn.reportId);history.replaceState(null,'',target);}}
 else if(authReturn.view==='history')view='history';
 const returnUrl=new URL(location.href);returnUrl.searchParams.set('lang',language);history.replaceState(null,'',returnUrl);
}
if(reportDemo)loadSampleReport();
const initialAppRoute=!reportDemo?parseAppRoute(location.pathname):null;
if(initialAppRoute&&initialAppRoute.view!=='home')resolvingRoute=true;
render(false);
if(!reportDemo&&!authReturn&&new URL(location.href).searchParams.get('start')==='1'){const next=new URL(location.href);next.searchParams.delete('start');history.replaceState(null,'',next);begin();}
if(view==='quiz')goToQuestion(resumeQuestion(answers),'instant');
auth.ready().catch(()=>{}); // A provider outage must never block the guest check-in.
mountActivityNotice();

// Standalone pages use these public routes into the same report/account controls.
if(!reportDemo&&!authReturn){
 const route=new URL(location.href);
 if(route.searchParams.get('view')==='history'){
  route.searchParams.delete('view');history.replaceState(null,'',route);goHistory();
  let purchased;
  try{purchased=sessionStorage.getItem('kym-receipt-report');sessionStorage.removeItem('kym-receipt-report');}catch{}
  if(purchased){
   let intent='pdf';
   try{intent=sessionStorage.getItem('kym-receipt-intent');sessionStorage.removeItem('kym-receipt-intent');}catch{}
   openPurchasedReport(purchased,intent).catch(()=>{cloudStatus='Please reopen your saved report.';if(view==='history')render(false);});
  }
 }
 if(route.searchParams.get('new')==='1'){route.searchParams.delete('new');history.replaceState(null,'',route);newTest();}
 if(route.searchParams.get('account')==='1'){route.searchParams.delete('account');history.replaceState(null,'',route);requestAccount();}
}

document.addEventListener('click',event=>{if(event.target.closest('[data-cloud-action="retry-sync"]'))checkinSync.retry();});

bindReportExploration(document);


async function restoreAppRoute(){
 const route=parseAppRoute(location.pathname);if(!route||reportDemo)return;
 const generation=++routeGeneration;
 pendingReportId=route.view==='report'?route.reportId:null;
 resolvingRoute=true;
 if(view==='quiz')persistDraft();
 if(route.view==='home'){view='home';report=null;render();}
 else if(route.view==='quiz'){
  report=null;view='quiz';language=answerLanguage;draftEnabled=true;render();
  goToQuestion(resumeQuestion(answers),'instant');
 }else if(route.view==='history'){
  report=null;view='history';render();
  if(accountReports.state.userId&&!accountReports.state.loaded)accountReports.load();
 }else{
  const local=saved.find(r=>r.id===route.reportId||r.cloudId===route.reportId);
  if(local){pendingReportId=null;report=matchingAccountCopy(local,accountReports.state)||local;view='report';render();}
  else{
   report=null;view='history';cloudStatus='Opening your report…';render();
   try{
    await auth.ready();
    if(generation!==routeGeneration)return;
    const owner=auth.state.user?.id;
    if(!owner){cloudStatus='Sign in to open this account report, or open My reports to find a report saved on this device.';render(false);}
    else{
     const row=await cloudApi('/reports/'+encodeURIComponent(route.reportId));
     if(generation!==routeGeneration||owner!==auth.state.user?.id)return;
     pendingReportId=null;report={...row,cloudId:row.id};view='report';cloudStatus='';render();
    }
   }catch{
    if(generation!==routeGeneration)return;
    cloudStatus='This report could not be opened. Check that you are signed in to the right account, then open My reports.';render(false);
   }
  }
 }
 if(generation===routeGeneration)resolvingRoute=false;
}
window.addEventListener('popstate',()=>{restoreAppRoute();});
if(initialAppRoute?.view!=='home'&&initialAppRoute)restoreAppRoute();
