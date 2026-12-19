import {gateCopy} from './report-gate-copy.mjs';
import {paymentCopy} from './payment-copy.mjs';
import {accessCopy} from './report-access-copy.mjs';
import {offerCopy} from './report-offer-copy.mjs';
import {siteCopy,languageHref} from './site-copy.mjs';
import {takeSelection} from './report-purchase.mjs?v=2';
const production = 'https://knowyourmind.ai';
const plans = {
  report: 'One report · $1 USD once',
  monthly: 'Monthly · $2 USD per month',
  yearly: 'Yearly · $19 USD per year'
};

function paymentPlans(language){
 if(language==='en')return plans;
 const t=accessCopy(language);
 return {report:t.once+' · $1 USD · '+offerCopy(language).once,monthly:t.monthly+' · $2 USD',yearly:t.yearly+' · $19 USD'};
}

export function previewPlan(plan,language='en') {
  if (!Object.hasOwn(plans,plan)) return null;
  const one=plan==='report';
  if(language!=='en'){
    const t=paymentCopy(language);
    return {name:paymentPlans(language)[plan],details:(one?t.one:t.all)+' '+offerCopy(language).terms};
  }
  const details=one?'Sign in and choose one saved report. The one-time payment unlocks the full report and its PDF. No subscription.':
    'Sign in to read and download all saved reports. Your subscription renews '+plan+' until cancelled. Cancel through the link in your Paddle receipt. Access continues until the end of the paid period.';
  return {name:plans[plan],details:details+' Paddle shows applicable taxes and the total before you pay.'};
}

export function checkoutRoute(url, config) {
  if (config?.enabled !== true || config.origin !== url.origin || url.hash) return null;
  if (config.environment === 'sandbox') {
    if (url.origin === production || !/^test_[a-zA-Z0-9_-]+$/.test(config.clientToken)) return null;
  } else if (config.environment !== 'live' || url.origin !== production) return null;
  if (!url.search) return 'choose';
  if (url.searchParams.size !== 1) return null;
  const plan = url.searchParams.get('plan');
  if (Object.hasOwn(plans,plan)) return plan;
  return /^txn_[a-z0-9]{26}$/.test(url.searchParams.get('_ptxn')) ? 'transaction' : null;
}

// A browser event is only a prompt to check the signed receipts on the server.
export function checkoutSession({paddle,api,notify,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}) {
  let state='idle', reportId;
  async function verify() {
    state='checking';
    notify(state);
    for (const delay of [0,1000,2000,4000,8000]) {
      if (delay) await wait(delay);
      try {
        const result=await api('/billing/paddle/access'+(reportId?'?report='+encodeURIComponent(reportId):''));
        if (result.active === true) { state='confirmed'; notify(state); return; }
      } catch { /* Retry temporary connection errors before reporting pending. */ }
    }
    state='pending';
    notify(state);
  }
  return {
    async open(input) {
      if (state==='pending') return verify();
      if (state!=='idle') return;
      state='opening';
      notify(state);
      reportId=input.reportId;
      try {
        const {items,customData,discountId}=await api('/billing/paddle/checkout','POST',input);
        if(input.testReport===true&&!discountId)throw new Error('Private discount unavailable.');
        state='open';
        paddle.Checkout.open({items,customData,...(discountId ? {
          discountId,settings:{allowDiscountRemoval:false,showAddDiscounts:false}
        } : {})});
      } catch(error) {
        state='idle';
        notify('error',error.message);
      }
    },
    event({name}) {
      if (state!=='open') return;
      if (name==='checkout.completed') return verify();
      if (name==='checkout.loaded') notify('open');
      if (name==='checkout.payment.failed') notify('declined');
      if (name==='checkout.closed' || name==='checkout.error') {
        state='idle';
        notify('closed');
      }
    }
  };
}

export async function showCheckout(win,doc,config,liveToken,loadPaddle,language='en') {
  const local=language!=='en',t=paymentCopy(language),ui=siteCopy(language),access=accessCopy(language);
  const labels=paymentPlans(language),offer=offerCopy(language);
  const href=win.location.href;
  const route=checkoutRoute(new URL(href),config);
  if (!route) {
    doc.querySelector('main h1').textContent=local?t.failed:'Check your checkout link';
    doc.querySelector('main p').textContent=local?t.choose:'Open Pricing to choose a plan or request a new payment link.';
    return;
  }
  const title=doc.querySelector('h1'), status=doc.querySelector('main p'), back=doc.querySelector('main a');
  const controls=doc.createElement('div');
  back.before(controls);
  back.className='';
  const test=config.environment==='sandbox';
  const prefix=config.launchTest?'Private launch check · ':test?'Test mode · ':'';
  title.textContent=prefix+(labels[route] || (local?(route==='transaction'?t.checkout:t.choose):'') || (route==='transaction'?'Manage payment':'Choose a plan'));
  status.textContent=test?'Only use Paddle test cards. No money will be charged.':local?ui.loading:'Loading secure checkout…';
  if (route==='choose') {
    if (!test) status.textContent=local?access.caption+' '+offer.terms:'Choose full report and PDF access. Subscriptions renew until cancelled. Taxes may apply.';
    for (const [key,label] of Object.entries(labels)) {
      const link=doc.createElement('a');
      link.href='/checkout?plan='+key;
      link.className='primary-button';
      link.textContent=label;
      controls.append(link);
    }
    return;
  }
  function initialize(paddle,eventCallback) {
    if (win.location.href!==href) throw new Error('Checkout link changed.');
    if (test) paddle.Environment.set('sandbox');
    paddle.Initialize({token:test?config.clientToken:liveToken,eventCallback});
  }
  if (route==='transaction') {
    initialize(await loadPaddle(),({name})=>{
      if (name==='checkout.completed') status.textContent=local?t.pending:'Paddle has received your details. Check your email for confirmation.';
      if (name==='checkout.error') status.textContent=local?t.failed:'Unable to open this payment link. Please request a new one.';
    });
    return;
  }
  const [{createClerkAuth},{clerkPublishableKey},{createCloudApi}]=await Promise.all([
    import('./clerk-auth.mjs'),import('./auth-config.mjs'),import('./cloud-api.mjs')
  ]);
  const auth=createClerkAuth({publishableKey:clerkPublishableKey,window:win,document:doc});
  await auth.ready();
  const button=doc.createElement('button');
  button.type='button';
  button.className='primary-button';
  controls.append(button);
  const owner=auth.state.user?.id;
  if (!owner) {
    status.textContent=local?ui.signIn+' · '+(route==='report'?t.one:t.all)+' '+offer.terms:route==='report'?'Sign in to choose a saved report for this one-time payment.':'Sign in to continue. This subscription renews '+route+' until you cancel it through your Paddle receipt.';
    button.textContent=ui.signIn;
    button.onclick=()=>auth.signIn(language);
    return;
  }
  const cloud=createCloudApi({getToken:()=>auth.getToken(),getUserId:()=>auth.state.user?.id});
  const api=(...args)=>{
    if (auth.state.user?.id!==owner) throw new Error('Your account changed. Please reload.');
    return cloud(...args);
  };
  button.disabled=true;
  button.textContent=local?ui.loading:'Loading checkout…';
  const account=route==='report'?await api('/me'):null;
  const tester=account?.paddleLaunchTester===true;
  const gate=gateCopy(language);
  if (config.launchTest && !tester) {
    title.textContent='Checkout is coming soon';
    status.textContent='This account is still on the free preview.';
    button.remove();
    return;
  }
  const selection=takeSelection(win.sessionStorage,route);
  function reopen(reportId,confirmed=false){
    controls.replaceChildren();
    if(!confirmed){
      title.textContent=reportId?access.view:ui.reports;
      status.textContent=t.confirmed;
    }
    back.textContent=ui.reports;
    if(reportId){
      try{
        win.sessionStorage.setItem('kym-receipt-intent',selection?.intent||'view');
        win.sessionStorage.setItem('kym-receipt-report',reportId);
        back.textContent=selection?.intent==='pdf'?access.download:access.view;
      }catch{}
    }
    back.href=languageHref('/?view=history',language);
    back.className='primary-button';
  }
  const relevantReport=route==='report'?selection?.reportId:null;
  const accessPath='/billing/paddle/access'+(relevantReport?'?report='+encodeURIComponent(relevantReport):'');
  if((await api(accessPath)).active){
    reopen(selection?.reportId);
    return;
  }
  if(account?.reportTestPending||(selection?.testReport&&!tester)){
    title.textContent=gate.test;
    status.textContent=t.failed+' '+gate.verifyZero;
    button.remove();
    back.textContent=ui.reports;
    back.href=languageHref('/?view=history',language);
    return;
  }
  if(tester)title.textContent=gate.test+' · $0';
  let select, targetCard, requestedReport;
  if (route==='report') {
    let {reports,nextCursor}=await api('/reports');
    if (!reports.length) {
      status.textContent=local?t.save:'Save a check-in to your account before choosing a report.';
      button.remove();
      return;
    }
    select=doc.createElement('select');
    select.setAttribute('aria-label',local?t.one:'Choose the report this payment will unlock');
    const placeholder=doc.createElement('option');
    placeholder.value='';
    placeholder.textContent=local?offer.selected:'Select a check-in';
    placeholder.disabled=true;
    select.append(placeholder);
    function appendPage(rows) {
      for (const report of rows.sort((a,b)=>b.assessedAt.localeCompare(a.assessedAt))) {
        const option=doc.createElement('option');
        option.value=report.id;
        option.disabled=['purchased','subscription'].includes(report.access);
        option.textContent=new Date(report.assessedAt).toLocaleString(language)+' · '+report.language.toUpperCase();
        if(option.disabled)option.textContent+=' · '+gate[report.access];
        select.append(option);
      }
    }
    appendPage(reports);
    if(!selection&&!nextCursor&&[...select.options].every(o=>o.disabled)){
      reopen(null);
      return;
    }
    const requested=selection?.reportId;
    requestedReport=requested;
    if (requested) {
      if (!reports.some(r=>r.id===requested)) {
        let cursor=nextCursor;
        while(cursor && ![...select.options].some(o=>o.value===requested)) {
          const page=await api('/reports?cursor='+encodeURIComponent(cursor));
          appendPage(page.reports);
          cursor=page.nextCursor;
        }
        if (![...select.options].some(o=>o.value===requested)) throw new Error('Report no longer available.');
        nextCursor=cursor;
      }
      select.value=requested;
      if(select.selectedOptions[0]?.disabled){reopen(requested);return;}
    }
    else select.value='';
    targetCard=doc.createElement('div');
    targetCard.className='checkout-report-target';
    const targetHeading=doc.createElement('strong');
    targetHeading.textContent=local||tester?offer.selected:requested?'You are paying for this report':'Choose a report to unlock';
    const targetDetails=doc.createElement('p');
    const targetNote=doc.createElement('small');
    targetNote.textContent=tester?gate.verifyZero:local?t.one:'This one-time payment covers only the selected check-in. To buy an earlier report, open it from My reports.';
    targetCard.append(targetHeading,targetDetails,targetNote);
    function updateTarget(){
      targetDetails.textContent=select.selectedOptions[0]?.value?select.selectedOptions[0].textContent:local?offer.selected:'Select a saved check-in below.';
      if(!requested) button.disabled=!select.value;
    }
    select.onchange=updateTarget;
    if(requested) { select.hidden=true; select.disabled=true; }
    targetCard.append(select);
    button.before(targetCard);
    updateTarget();
    if (nextCursor) {
      let cursor=nextCursor;
      const more=doc.createElement('button');
      more.type='button';
      more.textContent=local?t.more:'Show more reports';
      more.onclick=async()=>{
        more.disabled=true;
        try {
          const page=await api('/reports?cursor='+encodeURIComponent(cursor));
          appendPage(page.reports);
          cursor=page.nextCursor;
          if (!cursor) more.remove();
        } catch { more.textContent=local?'↻ '+t.more:'Try loading more reports again'; }
        finally { more.disabled=false; }
      };
      button.before(more);
    }
  }
  const paddle=await loadPaddle();
  const action=tester?gate.test+' · $0':test?'Open test checkout':t.action;
  const messages=local?{opening:ui.loading,open:t.open,declined:t.declined,closed:t.closed,checking:ui.loading,pending:t.pending,confirmed:t.confirmed,error:t.failed}:{
    opening:'Preparing checkout…',open:'Review your order in the Paddle window.',declined:'Payment declined. Try another card in Paddle.',
    closed:'Checkout closed. If you completed payment, check your reports before trying again.',checking:'Checking payment with our server…',
    pending:'Payment confirmation is pending. Check again before starting another purchase.',
    confirmed:'Payment verified. Your report access is ready.'
  };
  const session=checkoutSession({paddle,api,notify(state,reason){
    status.textContent=messages[state] || reason || 'Checkout could not be opened.';
    button.disabled=!['pending','closed','error'].includes(state);
    button.textContent=state==='pending'?t.check:action;
    if (select && !requestedReport) select.disabled=button.disabled || state==='pending';
    if(state==='confirmed')reopen(select?.value||selection?.reportId,true);
  }});
  initialize(paddle,session.event);
  status.textContent=tester?access.once+' · '+offer.once:local&&!test?(select?t.one:t.all)+' '+offer.terms:(test?'Test cards only. ':'')+(select?'Choose a saved report for this one-time payment.':'Includes all saved reports and PDFs. Renews '+route+' until you cancel through the link in your Paddle receipt.')+' Applicable taxes appear in checkout.';
  button.textContent=action;
  button.disabled=!!select&&!select.value;
  button.onclick=()=>{if(select&&!select.value)return;return session.open(select?{plan:route,reportId:select.value,...(tester?{testReport:true}:{})}:{plan:route});};
}
