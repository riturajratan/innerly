import {subscribePublicActivity} from './public-activity.mjs';
import {activityCopy} from './activity-copy.mjs?v=4';
import {secondaryCopy} from './site-secondary-copy.mjs';

const DISMISSED='kym-activity-dismissed';
const paths=new Set(['/', '/index', '/how-it-works','/faq','/report-preview','/report-demo','/self-reflection-check-in','/journaling-prompts-for-overthinking','/privacy','/terms']);

export function mountActivityNotice(){
 const path=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
 if(!paths.has(path)||document.querySelector('.kym-activity-notice'))return;
 try{if(sessionStorage.getItem(DISMISSED))return;}catch{}
 const notice=document.createElement('aside');
 notice.className='kym-activity-notice';
 notice.hidden=true;
 const text=document.createElement('span');text.setAttribute('data-nosnippet','');
 const dismiss=document.createElement('button');
 dismiss.type='button';
 dismiss.textContent='×';
 notice.append(text,dismiss);
 document.body.append(notice);
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='/activity-notice.css?v=4';document.head.append(css);
 let active=null,last='';
 const canShow=()=>active!==null&&!document.hidden&&!document.body.classList.contains('mh-in-checkin')&&!document.querySelector('dialog[open]');
 function update(){
  if(!canShow()){notice.hidden=true;return;}
  const language=document.documentElement.lang||'en';
  const next=new Intl.NumberFormat(language).format(active)+' '+secondaryCopy(language).recent;
  if(next!==last){text.textContent=next;last=next;}
  dismiss.setAttribute('aria-label',activityCopy(language)[1]);
  notice.hidden=false;
 }
 function stop(){
  unsubscribe();
  document.removeEventListener('visibilitychange',update);
  observer.disconnect();notice.remove();
 }
 const observer=new MutationObserver(update);
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 dismiss.addEventListener('click',()=>{try{sessionStorage.setItem(DISMISSED,'1');}catch{}stop();});
 document.addEventListener('visibilitychange',update);
 const unsubscribe=subscribePublicActivity(stats=>{active=stats?.active??null;update();});
}
