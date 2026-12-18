import {questionLocales} from './languages.mjs';
import {languageHref} from './site-copy.mjs';

const publicPages=new Set(['/faq','/how-it-works','/pricing','/privacy','/terms','/refund']);
export async function loadPublicPageMarkup(path,language){
 if(!publicPages.has(path)||!Object.hasOwn(questionLocales,language))return '';
 const {default:pages}=await import(`./public-page-translations/${language}.mjs?v=4`);
 const content=pages[path.slice(1)];
 if(!content)return '';
 return content.replace(/href=(["'])([^"']+)\1/g,(match,quote,href)=>{
  if(href.startsWith('#'))return match;
  const url=new URL(href,'https://knowyourmind.ai/');
  if(url.origin!=='https://knowyourmind.ai')return match;
  return `href=${quote}${languageHref(url.pathname+url.search+url.hash,language).replace(/&/g,'&amp;')}${quote}`;
 });
}
