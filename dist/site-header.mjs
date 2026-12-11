import {mountActivityNotice} from './activity-notice.mjs?v=12';
import './header-layout.mjs?v=1';
import {createLanguagePicker,localizeSiteChrome} from './site-language-ui.mjs?v=public-pages-2';
import {preferredSiteLanguage} from './site-copy.mjs';
import {fillLocalizedSampleGuidance,localizedPublicMarkup} from './localized-views.mjs?v=full-guides-1';
import {loadExtendedCopy} from './extended-copy.mjs';
import {loadPublicPageMarkup} from './public-page-view.mjs?v=1';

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
mountActivityNotice();

if(language!=='en'){
 const pathname=url.pathname.replace(/\.html$/,'').replace(/\/$/,'');
 const main=document.querySelector('main');
 const localized=await loadPublicPageMarkup(pathname,language)||localizedPublicMarkup(pathname,language);
 if(main&&localized){
  if(pathname==='/report-preview'){
   const wrapper=document.createElement('div');
   wrapper.className='localized-public-report';
   wrapper.innerHTML=localized;
   main.before(wrapper);
   main.hidden=true;
   fillLocalizedSampleGuidance(wrapper,language);
   wrapper.querySelector('[data-locale-print]')?.addEventListener('click',()=>window.print());
  }else{
   main.innerHTML=localized;
   if(pathname==='/privacy'||pathname==='/terms'){
    const copy=await loadExtendedCopy(language);
    const note=document.createElement('p'),english=document.createElement('a');
    english.href=pathname+'?lang=en'; english.lang='en'; english.textContent=copy?.ui['Read the English version']||'Automated translation. Read the English version.';
    note.append(english);main.querySelector('h1')?.after(note);
   }
  }
 }else if(main){
  // Keep the full published policy or article readable in its original language.
  main.lang='en';
  main.dir='ltr';
 }
}
