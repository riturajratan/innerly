import {activityCopy} from './activity-copy.mjs?v=5';
import {INITIAL_ACTIVITY_EXAMPLE,subscribeActivityExample} from './activity-example.mjs';

const DISMISSED='kym-activity-dismissed';
const paths=new Set(['/', '/index', '/how-it-works','/faq','/report-preview','/report-demo','/self-reflection-check-in','/journaling-prompts-for-overthinking','/privacy','/terms']);

export function mountActivityNotice(){
 const path=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
 if(!paths.has(path)||document.querySelector('.kym-activity-notice'))return;
 try{if(sessionStorage.getItem(DISMISSED))return;}catch{}
 const notice=document.createElement('aside');
 notice.className='kym-activity-notice';
 notice.hidden=true;
 const logo=document.createElement('img');
 logo.className='kym-activity-logo';
 logo.src=new URL('./assets/innerly-mark.svg?v=5',import.meta.url).href;
 logo.alt='';
 logo.width=32;
 logo.height=32;
 const content=document.createElement('div');
 content.className='kym-activity-content';
 content.setAttribute('data-nosnippet','');
 const label=document.createElement('span');
 label.className='kym-activity-label';
 const text=document.createElement('span');
 text.className='kym-activity-message';
 content.append(label,text);
 const dismiss=document.createElement('button');
 dismiss.type='button';
 dismiss.textContent='×';
 notice.append(logo,content,dismiss);
 document.body.append(notice);
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='/activity-notice.css?v=5';document.head.append(css);
 let active=INITIAL_ACTIVITY_EXAMPLE;
 const canShow=()=>!document.hidden&&!document.body.classList.contains('mh-in-checkin')&&!document.querySelector('dialog[open]');
 function update(){
  if(!canShow()){notice.hidden=true;return;}
  const language=document.documentElement.lang||'en';
  const copy=activityCopy(language);
  const count=new Intl.NumberFormat(language).format(active);
  const next=`${count} ${copy.takingTest}`;
  if(text.textContent!==next)text.textContent=next;
  if(label.textContent!==copy.testData)label.textContent=copy.testData;
  dismiss.setAttribute('aria-label',copy.dismiss);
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
 const unsubscribe=subscribeActivityExample(count=>{
  active=count;
  update();
 });
}
