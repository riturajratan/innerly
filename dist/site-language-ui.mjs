import {interfaceCopy,localizeCredit} from './interface-copy.mjs';
import {offerCopy} from './report-offer-copy.mjs';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {languages} from './languages.mjs';
import {siteCopy,languageHref} from './site-copy.mjs';

const originalLabels=new WeakMap();
function setLabel(node,text,restore){
 if(!node)return;
 if(!originalLabels.has(node))originalLabels.set(node,node.innerHTML);
 if(restore)node.innerHTML=originalLabels.get(node);
 else node.textContent=text;
}
const labelsByPath={
 '/how-it-works':'how','/report-preview':'sample','/faq':'faq','/privacy':'privacy','/terms':'terms',
};

export function localizeSiteChrome(document,language){
 const t=siteCopy(language),c=secondaryCopy(language),n=narrative(language),footer=document.querySelector('.kym-footer');
 document.documentElement.lang=language;
 document.documentElement.dir=languages.find(item=>item.code===language)?.dir||'ltr';
 const ui=interfaceCopy(language);
 localizeCredit(document,language);
 document.querySelector('.innerly-header nav')?.setAttribute('aria-label',ui.nav);
 document.querySelectorAll('.innerly-brand,.kym-footer-logo').forEach(link=>link.setAttribute('aria-label','Know Your Mind · '+t.home));
 const label=document.querySelector('.innerly-header .ih-sr');
 if(label)label.textContent=t.language;
 document.querySelector('#mh-dialog')?.setAttribute('aria-label',ui.info);
 if(footer)footer.lang=language;
 for(const link of document.querySelectorAll('.kym-footer a,.innerly-header nav a')){
  const url=new URL(link.href);
  if(link.getAttribute('href')==='#'){setLabel(link,c.back,language==='en');continue;}
  if(url.origin!==document.location.origin||link.getAttribute('href')?.startsWith('#'))continue;
  const path=url.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
  const key=labelsByPath[path]||(path==='/'?(url.searchParams.has('start')?'start':url.searchParams.has('view')?'reports':url.searchParams.has('account')?'account':link.closest('.innerly-header nav')?'home':null):null);
  if(key)setLabel(link,t[key],language==='en');
  if(path==='/refund')setLabel(link,offerCopy(language).refund,language==='en');
  if(path==='/pricing')setLabel(link,ui.pricing,language==='en');
  if(path==='/self-reflection-check-in')setLabel(link,c.reflect,language==='en');
  if(path==='/journaling-prompts-for-overthinking')setLabel(link,c.journal,language==='en');
  if(language!=='en')link.href=languageHref(path+url.search+url.hash,language);
  else if(url.searchParams.has('lang')){url.searchParams.delete('lang');link.href=url.pathname+url.search+url.hash;}
 }
 if(footer){
  setLabel(footer.querySelector('.kym-footer-tagline'),n.headline,language==='en');
  setLabel(footer.querySelector('.kym-footer-description'),n.intro,language==='en');
  setLabel(footer.querySelector('.kym-footer-bottom p'),n.limits,language==='en');
  setLabel(footer.querySelector('.kym-footer-signature'),n.guest,language==='en');
  const groups=footer.querySelectorAll('nav h2');
  [t.guides,t.account,t.privacy].forEach((value,index)=>{setLabel(groups[index],value,language==='en');});
  footer.querySelectorAll('nav').forEach((nav,i)=>nav.setAttribute('aria-label',groups[i]?.textContent||ui.footer));
  const analytics=footer.querySelector('[data-analytics-preferences]');
  setLabel(analytics,t.analytics,language==='en');
 }
 const skip=document.querySelector('.mh-skip-link,.skip-link');
 if(skip)setLabel(skip,c.skip,language==='en');
 const larger=document.querySelector('#mh-large,[data-site-large]');
 if(larger)larger.setAttribute('aria-label',c.large);
 const picker=document.querySelector('#mh-language,[data-site-language]');
 if(picker)picker.setAttribute('aria-label',t.language);
}

export function createLanguagePicker(document,language){
 const field=document.createElement('select');
 field.dataset.siteLanguage='';
 field.setAttribute('aria-label',siteCopy(language).language);
 for(const item of languages){
  const option=document.createElement('option');
  option.value=item.code;
  option.lang=item.code;
  option.textContent=item.name;
  field.append(option);
 }
 field.value=language;
 return field;
}
