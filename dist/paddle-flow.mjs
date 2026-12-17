import {takeSelection} from './report-purchase.mjs?v=2';
const production = 'https://knowyourmind.ai';
const plans = {
  report: 'One report · $1 USD once',
  monthly: 'Monthly · $2 USD per month',
  yearly: 'Yearly · $19 USD per year'
};

export function previewPlan(plan) {
  if (!Object.hasOwn(plans,plan)) return null;
  const one=plan==='report';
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

export async function showCheckout(win,doc,config,liveToken,loadPaddle) {
  const href=win.location.href;
  const route=checkoutRoute(new URL(href),config);
  if (!route) {
    doc.querySelector('main h1').textContent='Check your checkout link';
    doc.querySelector('main p').textContent='Open Pricing to choose a plan or request a new payment link.';
    return;
  }
  const title=doc.querySelector('h1'), status=doc.querySelector('main p'), back=doc.querySelector('main a');
  const controls=doc.createElement('div');
  back.before(controls);
  back.className='';
  const test=config.environment==='sandbox';
  const prefix=config.launchTest?'Private launch check · ':test?'Test mode · ':'';
  title.textContent=prefix+(plans[route] || (route==='transaction'?'Manage payment':'Choose a plan'));
  status.textContent=test?'Only use Paddle test cards. No money will be charged.':'Loading secure checkout…';
  if (route==='choose') {
    if (!test) status.textContent='Choose full report and PDF access. Subscriptions renew until cancelled. Taxes may apply.';
    for (const [key,label] of Object.entries(plans)) {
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
      if (name==='checkout.completed') status.textContent='Paddle has received your details. Check your email for confirmation.';
      if (name==='checkout.error') status.textContent='Unable to open this payment link. Please request a new one.';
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
    status.textContent=route==='report'?'Sign in to choose a saved report for this one-time payment.':'Sign in to continue. This subscription renews '+route+' until you cancel it through your Paddle receipt.';
    button.textContent='Sign in';
    button.onclick=()=>auth.signIn('en');
    return;
  }
  const cloud=createCloudApi({getToken:()=>auth.getToken(),getUserId:()=>auth.state.user?.id});
  const api=(...args)=>{
    if (auth.state.user?.id!==owner) throw new Error('Your account changed. Please reload.');
    return cloud(...args);
  };
  button.disabled=true;
  button.textContent='Loading checkout…';
  if (config.launchTest && !(await api('/me')).paddleLaunchTester) {
    title.textContent='Checkout is coming soon';
    status.textContent='This account is still on the free preview.';
    button.remove();
    return;
  }
  const selection=takeSelection(win.sessionStorage,route);
  let select, targetCard, requestedReport;
  if (route==='report') {
    let {reports,nextCursor}=await api('/reports');
    if (!reports.length) {
      status.textContent='Save a check-in to your account before choosing a report.';
      button.remove();
      return;
    }
    select=doc.createElement('select');
    select.setAttribute('aria-label','Choose the report this payment will unlock');
    const placeholder=doc.createElement('option');
    placeholder.value='';
    placeholder.textContent='Select a check-in';
    placeholder.disabled=true;
    select.append(placeholder);
    function appendPage(rows) {
      for (const report of rows.sort((a,b)=>b.assessedAt.localeCompare(a.assessedAt))) {
        const option=doc.createElement('option');
        option.value=report.id;
        option.textContent=new Date(report.assessedAt).toLocaleString()+' · '+report.language.toUpperCase();
        select.append(option);
      }
    }
    appendPage(reports);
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
    }
    else select.value='';
    targetCard=doc.createElement('div');
    targetCard.className='checkout-report-target';
    const targetHeading=doc.createElement('strong');
    targetHeading.textContent=requested?'You are paying for this report':'Choose a report to unlock';
    const targetDetails=doc.createElement('p');
    const targetNote=doc.createElement('small');
    targetNote.textContent='This one-time payment covers only the selected check-in. To buy an earlier report, open it from My reports.';
    targetCard.append(targetHeading,targetDetails,targetNote);
    function updateTarget(){
      targetDetails.textContent=select.selectedOptions[0]?.value?select.selectedOptions[0].textContent:'Select a saved check-in below.';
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
      more.textContent='Show more reports';
      more.onclick=async()=>{
        more.disabled=true;
        try {
          const page=await api('/reports?cursor='+encodeURIComponent(cursor));
          appendPage(page.reports);
          cursor=page.nextCursor;
          if (!cursor) more.remove();
        } catch { more.textContent='Try loading more reports again'; }
        finally { more.disabled=false; }
      };
      button.before(more);
    }
  }
  const paddle=await loadPaddle();
  const action=config.launchTest?'Open $0 checkout':test?'Open test checkout':'Continue to Paddle';
  const messages={
    opening:'Preparing checkout…',open:'Review your order in the Paddle window.',declined:'Payment declined. Try another card in Paddle.',
    closed:'Checkout closed. If you completed payment, check your reports before trying again.',checking:'Checking payment with our server…',
    pending:'Payment confirmation is pending. Check again before starting another purchase.',
    confirmed:'Payment verified. Your report access is ready.'
  };
  const session=checkoutSession({paddle,api,notify(state,reason){
    status.textContent=messages[state] || reason || 'Checkout could not be opened.';
    button.disabled=!['pending','closed','error'].includes(state);
    button.textContent=state==='pending'?'Check payment status':action;
    if (select && !requestedReport) select.disabled=button.disabled || state==='pending';
    if (state==='confirmed') {
      controls.replaceChildren();
      const reportId=select?.value||selection?.reportId;
      const intent=selection?.intent||'view';
      back.textContent='View my reports';
      if (reportId) {
        try {
          win.sessionStorage.setItem('kym-receipt-intent',intent);
          win.sessionStorage.setItem('kym-receipt-report',reportId);
          back.textContent=intent==='pdf'?'Open my PDF':'View full report';
        } catch {}
      }
      back.href='/?view=history';
      back.className='primary-button';
    }
  }});
  initialize(paddle,session.event);
  status.textContent=config.launchTest?'One report, no subscription. The private discount is applied automatically. Continue only if Paddle shows $0.':(test?'Test cards only. ':'')+(select?'Choose a saved report for this one-time payment.':'Includes all saved reports and PDFs. Renews '+route+' until you cancel through the link in your Paddle receipt.')+' Applicable taxes appear in checkout.';
  button.textContent=action;
  button.disabled=!!select&&!select.value;
  button.onclick=()=>{if(select&&!select.value)return;return session.open(select?{plan:route,reportId:select.value}:{plan:route});};
}
