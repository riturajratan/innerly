import './header-layout.mjs?v=1';
import {createLanguagePicker,localizeSiteChrome} from './site-language-ui.mjs';
import {preferredSiteLanguage} from './site-copy.mjs';
import {localizedPublicMarkup} from './localized-views.mjs';

document.querySelector('[data-site-large]')?.addEventListener('click',event=>{
 const large=document.body.classList.toggle('mh-large');
 event.currentTarget.setAttribute('aria-pressed',String(large));
});

const url=new URL(location.href);
let stored='';
try{stored=localStorage.getItem('innerly-language')||'';}catch{}
const language=preferredSiteLanguage(url.searchParams.get('lang'),stored,navigator.language);
const tools=document.querySelector('.innerly-header-tools');
if(tools&&!document.querySelector('[data-site-language]')){
 const picker=createLanguagePicker(document,language);
 tools.prepend(picker);
 picker.addEventListener('change',()=>{
  try{localStorage.setItem('innerly-language',picker.value);}catch{}
  url.searchParams.set('lang',picker.value);
  location.assign(url.href);
 });
}
localizeSiteChrome(document,language);

if(language!=='en'){
 const pathname=url.pathname.replace(/\.html$/,'').replace(/\/$/,'');
 const main=document.querySelector('main');
 const localized=localizedPublicMarkup(pathname,language);
 if(main&&localized){
  if(pathname==='/report-preview'){
   const wrapper=document.createElement('div');
   wrapper.className='localized-public-report';
   wrapper.innerHTML=localized;
   main.before(wrapper);
   main.hidden=true;
   wrapper.querySelector('[data-locale-print]')?.addEventListener('click',()=>{
    const details=[...wrapper.querySelectorAll('details')];
    const state=details.map(item=>item.open);
    details.forEach(item=>item.open=true);
    window.addEventListener('afterprint',()=>details.forEach((item,index)=>item.open=state[index]),{once:true});
    window.print();
   });
  }else{
   main.innerHTML=localized;
   if(pathname==='/self-reflection-check-in'||pathname==='/journaling-prompts-for-overthinking'){
    const full=document.createElement('a');full.href=pathname+'?lang=en';full.lang='en';full.textContent='Read the full guide in English';main.append(full);
   }
  }
 }else if(main){
  // Keep the full published policy or article readable in its original language.
  main.lang='en';
  main.dir='ltr';
 }
}
