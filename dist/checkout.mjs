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

async function start() {
  const result=await fetch('/api/config',{cache:'no-store'});
  const config=result.ok && (await result.json()).paddle;
  const url=new URL(location.href);
  if ((config?.enabled || config?.launchTest) && config.origin===url.origin && url.searchParams.size===1 && !url.hash && url.searchParams.has('preview')) {
    const {previewPlan}=await import('./paddle-flow.mjs?v=6');
    const preview=previewPlan(url.searchParams.get('preview'));
    if (!preview) return;
    document.querySelector('main h1').textContent=preview.name;
    document.querySelector('main p').textContent=preview.details;
    const back=document.querySelector('main a');
    back.href='/pricing?preview=1';
    back.textContent='Compare plans';
    const label=document.createElement('strong');
    label.className='preview-label';
    label.textContent='Preview only · No payment';
    document.querySelector('main h1').before(label);
    return;
  }
  if (config?.launchTest && location.search==='?plan=report' && !location.hash) {
    // Only the authenticated launch account can create this order on the server.
    config.enabled=true;
  }
  if (!config?.enabled) {
    document.querySelector('main h1').textContent='Checkout is unavailable';
    return prepareCheckout(window,document);
  }
  const {showCheckout}=await import('./paddle-flow.mjs?v=6');
  await showCheckout(window,document,config,clientToken,()=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdn.paddle.com/paddle/v2/paddle.js';
    script.onload=()=>resolve(window.Paddle);
    script.onerror=reject;
    document.head.append(script);
  }));
}

if (typeof window !== 'undefined') start().catch(()=>{
  document.querySelector('main h1').textContent='Checkout is unavailable';
  document.querySelector('main p').textContent='Please try again later or contact us for help.';
  document.querySelector('main>div:not([role])')?.remove();
});
