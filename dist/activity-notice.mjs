import {demoActiveCount,demoInterval} from './activity-demo.mjs';
import {activityCopy,activitySampleNote} from './activity-copy.mjs?v=3';

const DISMISSED='kym-activity-dismissed';
const paths=new Set(['/', '/index', '/how-it-works','/faq','/report-preview','/report-demo','/self-reflection-check-in','/journaling-prompts-for-overthinking','/privacy','/terms']);

export function mountActivityNotice(){
 const path=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
 if(!paths.has(path)||document.querySelector('.kym-activity-notice'))return;
 try{if(sessionStorage.getItem(DISMISSED))return;}catch{}
 const notice=document.createElement('aside');
 notice.className='kym-activity-notice';
 notice.hidden=true;
 const copy=document.createElement('div');copy.setAttribute('data-nosnippet','');
 const text=document.createElement('span');
 const context=document.createElement('small');context.className='kym-activity-note';
 copy.append(text,context);
 const dismiss=document.createElement('button');
 dismiss.type='button';
 dismiss.textContent='×';
 notice.append(copy,dismiss);
 document.body.append(notice);
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='/activity-notice.css?v=3';document.head.append(css);
 let timer,stopped=false,last='';
 const canShow=()=>!stopped&&!document.hidden&&!document.body.classList.contains('mh-in-checkin')&&!document.querySelector('dialog[open]');
 function update(){
  if(!canShow()){notice.hidden=true;return;}
  const language=document.documentElement.lang||'en';
  const next=new Intl.NumberFormat(language).format(demoActiveCount())+' '+activityCopy(language)[2];
  if(next!==last){text.textContent=next;last=next;}
  const note=activitySampleNote(language);
  if(context.textContent!==note)context.textContent=note;
  dismiss.setAttribute('aria-label',activityCopy(language)[1]);
  notice.hidden=false;
 }
 function stop(){
  stopped=true;
  clearInterval(timer);
  document.removeEventListener('visibilitychange',update);
  observer.disconnect();notice.remove();
 }
 const observer=new MutationObserver(update);
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 dismiss.addEventListener('click',()=>{try{sessionStorage.setItem(DISMISSED,'1');}catch{}stop();});
 document.addEventListener('visibilitychange',update);
 timer=setInterval(update,demoInterval);
 update();
}
