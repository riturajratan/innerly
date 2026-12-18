import {interfaceCopy,localizeCredit} from './interface-copy.mjs';
import {offerCopy} from './report-offer-copy.mjs';
import {preferredSiteLanguage,siteCopy,languageHref} from './site-copy.mjs';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {loadPublicPageMarkup} from './public-page-view.mjs?v=2';
import {languages} from './languages.mjs';
const url=new URL(location.href);
let stored='';try{stored=localStorage.getItem('innerly-language')||'';}catch{}
const language=preferredSiteLanguage(url.searchParams.get('lang'),stored,navigator.language);
if(language!=='en'){
 document.documentElement.lang=language;
 document.documentElement.dir=languages.find(item=>item.code===language)?.dir||'ltr';
 const t=siteCopy(language),content=await loadPublicPageMarkup('/pricing',language);
 if(content){document.querySelector('main').innerHTML=content;document.title=document.querySelector('main h1').textContent+' | Know Your Mind';}
 localizeCredit(document,language);
 const ui=interfaceCopy(language);
 document.querySelector('.pricing-footer nav')?.setAttribute('aria-label',ui.footer);
 document.querySelector('.plans')?.setAttribute('aria-label',ui.pricing);
 const back=document.querySelector('.home-link');if(back)back.textContent=t.home;
 const skip=document.querySelector('.skip');if(skip)skip.textContent=secondaryCopy(language).skip;
 for(const link of document.querySelectorAll('.pricing-header a,.pricing-footer a')){
  const dest=new URL(link.href,location.href);
  if(dest.origin!==location.origin)continue;
  const labels={'/':t.home,'/report-preview':t.sample,'/privacy':t.privacy,'/terms':t.terms,'/refund':offerCopy(language).refund};
  if(!link.classList.contains('brand')&&labels[dest.pathname])link.textContent=labels[dest.pathname];
  link.href=languageHref(dest.pathname+dest.search+dest.hash,language);
 }
}

try{
 const response=await fetch('/api/config',{cache:'no-store'});
 if(response.ok){
  const {paddle}=await response.json();
  const preview=url.searchParams.get('preview')==='1';
  if(paddle?.enabled || (preview && paddle?.launchTest)){
   const {enablePricing}=await import('./paid-pricing.mjs?v=4');
   enablePricing(document,language,paddle,url.origin,preview);
  }
 }
}catch{ /* Keep the preview if checkout cannot be verified. */ }
