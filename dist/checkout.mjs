import {preferredSiteLanguage,siteCopy,languageHref} from './site-copy.mjs';
import {interfaceCopy} from './interface-copy.mjs';
import {paymentCopy} from './payment-copy.mjs';
import {offerCopy} from './report-offer-copy.mjs';
import {languages} from './languages.mjs';

// Public Paddle.js token. Private API keys and signing secrets stay on the server.
const clientToken = 'live_6600bc8b0fa186864131188d1c3';

export function prepareCheckout(win, doc) {
  const url = new URL(win.location.href);
  if (url.origin !== 'https://knowyourmind.ai') return;
  // Paddle.js can automatically open an existing transaction from _ptxn.
  // During verification initialize only the bare default link, with no purchase path.
  if (url.search || url.hash) return;
  const script = doc.createElement('script');
  script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  script.onload = () => {
    if (!win.location.search && !win.location.hash) win.Paddle.Initialize({ token: clientToken });
  };
  doc.head.append(script);
}

function checkoutLanguage(){
  let stored='';
  try{stored=localStorage.getItem('innerly-language');}catch{}
  return preferredSiteLanguage('',stored,navigator.language);
}

async function start(language) {
  const t=paymentCopy(language),labels=interfaceCopy(language),ui=siteCopy(language);
  if(language!=='en'){
    document.documentElement.lang=language;
    document.documentElement.dir=languages.find(row=>row.code===language).dir;
    document.title=t.checkout+' | Know Your Mind';
    document.querySelector('main h1').textContent=t.checkout;
    document.querySelector('main p').textContent=ui.loading;
    document.querySelector('main a').textContent=ui.home;
    const links={'/pricing':labels.pricing,'/refund':offerCopy(language).refund,'/privacy':ui.privacy,'/terms':ui.terms};
    for(const link of document.querySelectorAll('footer a')){
      if(link.protocol==='mailto:'){link.textContent=labels.help;continue;}
      link.textContent=links[link.pathname];
      link.href=languageHref(link.pathname,language);
    }
  }
  const result=await fetch('/api/config',{cache:'no-store'});
  const config=result.ok && (await result.json()).paddle;
  const url=new URL(location.href);
  if ((config?.enabled || config?.launchTest) && config.origin===url.origin && url.searchParams.size===1 && !url.hash && url.searchParams.has('preview')) {
    const {previewPlan}=await import('./paddle-flow.mjs?v=6');
    const preview=previewPlan(url.searchParams.get('preview'),language);
    if (!preview) return;
    document.querySelector('main h1').textContent=preview.name;
    document.querySelector('main p').textContent=preview.details;
    const back=document.querySelector('main a');
    back.href=languageHref('/pricing?preview=1',language);
    back.textContent=language==='en'?'Compare plans':labels.pricing;
    const label=document.createElement('strong');
    label.className='preview-label';
    label.textContent=t.preview;
    document.querySelector('main h1').before(label);
    return;
  }
  if (config?.launchTest && location.search==='?plan=report' && !location.hash) {
    // Only the authenticated launch account can create this order on the server.
    config.enabled=true;
  }
  if (!config?.enabled) {
    document.querySelector('main h1').textContent=language==='en'?'Checkout is unavailable':t.failed;
    if(language!=='en')document.querySelector('main p').textContent=labels.help;
    return prepareCheckout(window,document);
  }
  const {showCheckout}=await import('./paddle-flow.mjs?v=6');
  await showCheckout(window,document,config,clientToken,()=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdn.paddle.com/paddle/v2/paddle.js';
    script.onload=()=>resolve(window.Paddle);
    script.onerror=reject;
    document.head.append(script);
  }),language);
}

if (typeof window !== 'undefined') start(checkoutLanguage()).catch(()=>{
  const lang=checkoutLanguage();
  document.querySelector('main h1').textContent=lang==='en'?'Checkout is unavailable':paymentCopy(lang).failed;
  document.querySelector('main p').textContent=lang==='en'?'Please try again later or contact us for help.':interfaceCopy(lang).help;
  document.querySelector('main>div:not([role])')?.remove();
});
