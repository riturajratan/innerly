import {pageSchema} from './page-schema.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {mentalHomeMarkup} from '../dist/mental-views.mjs';
import {languages} from '../dist/languages.mjs';
import {narrative} from '../dist/site-narrative.mjs';
import {siteCopy} from '../dist/site-copy.mjs';
import {secondaryCopy} from '../dist/site-secondary-copy.mjs';
import {localizedPublicMarkup} from '../dist/localized-views.mjs';
import {loadExtendedCopy} from '../dist/extended-copy.mjs';
import {guideTranslations} from '../dist/guide-translations.mjs';
import {loadPublicPageMarkup} from '../dist/public-page-view.mjs';

const base='https://knowyourmind.ai/';
const overrides={hi:{title:'Know Your Mind | अपने मन को समझने के लिए आत्मचिंतन',description:'अपने विचारों, भावनाओं और रिश्तों को समझने के लिए 36 सवालों का निःशुल्क आत्मचिंतन करें और अपना मुफ़्त सारांश देखें।'},zh:{title:'Know Your Mind | 自我反思与心理健康关怀',description:'通过免费的 36 个问题，回顾你的想法、情绪与人际关系，并查看免费摘要。'}};
const esc=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// Some source pages are edited in place by the build. Remove previous language
// links before writing the current set so repeated builds stay idempotent.
const withoutHreflang=html=>html.replace(/<link\b(?=[^>]*\bhreflang\s*=)[^>]*>/gi,'');
const schemaTag=/<script type="application\/ld\+json">[\s\S]*?<\/script>/;
const localSchema=page=>`<script type="application/ld+json">${pageSchema(page)}</script>`;
const urlFor=code=>code==='en'?base:`${base}?lang=${code}`;
const alternates=languages.map(({code})=>`<link rel="alternate" hreflang="${code}" href="${urlFor(code)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${base}">`;
let html=withoutHreflang(await readFile('dist/index.html','utf8'));
html=html.replace('</head>',`${alternates}</head>`);
await writeFile('dist/index.html',html);
await mkdir('dist/seo',{recursive:true});
for(const {code:language,dir} of languages){
 if(language==='en')continue;
 const text=narrative(language),copy=overrides[language]||{title:`${text.headline} | Know Your Mind`,description:text.intro};
 const url=urlFor(language);
 const localized=html.replace(schemaTag,()=>localSchema({...copy,url,language,home:true})).replace('<html lang="en"',`<html lang="${language}" dir="${dir}"`)
  .replace(/<title>[^<]*<\/title>/,`<title>${esc(copy.title)}</title>`)
  .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(copy.description)}">`)
  .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${url}">`)
  .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(copy.title)}">`)
  .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(copy.description)}">`)
  .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${url}">`)
  .replace(/(<main id="app" tabindex="-1">)[\s\S]*?(<\/main>)/,(_,open,close)=>open+mentalHomeMarkup({language})+close);
 await writeFile(`dist/seo/home-${language}.html`,localized);
}
const sitemap=await readFile('dist/sitemap.xml','utf8');
const entries=languages.filter(({code})=>code!=='en').map(({code})=>`  <url><loc>${urlFor(code)}</loc></url>`).join('\n');
await writeFile('dist/sitemap.xml',sitemap.replace('</urlset>',`${entries}\n</urlset>`));
// Render public content before JavaScript runs, so each advertised language URL
// contains the same localized material that visitors see in their browser.
const publicPages={
 'how-it-works':{label:'how',description:'intro'},
 faq:{label:'faq',description:'limits'},
 'report-preview':{label:'sample',description:'intro'},
 privacy:{label:'privacy',description:'saved'},
 refund:{metadataFromContent:true},
 terms:{label:'terms',description:'limits'},
 'self-reflection-check-in':{secondary:'reflect',description:'step'},
 'journaling-prompts-for-overthinking':{secondary:'journal',description:'step'},
};
let currentSitemap=await readFile('dist/sitemap.xml','utf8');
const pageEntries=[];
for(const [path,config] of Object.entries(publicPages)){
 const pageUrl=code=>`${base}${path}${code==='en'?'':`?lang=${code}`}`;
 const links=languages.map(({code})=>`<link rel="alternate" hreflang="${code}" href="${pageUrl(code)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${pageUrl('en')}">`;
 let original=withoutHreflang(await readFile(`dist/${path}.html`,'utf8'));
 original=original.replace('</head>',links+'</head>');
 await writeFile(`dist/${path}.html`,original);
 for(const {code:language,dir} of languages){
  if(language==='en')continue;
  const t=siteCopy(language),n=narrative(language),copy=await loadExtendedCopy(language);
  const guide=guideTranslations[language]?.['/'+path];
  let content=await loadPublicPageMarkup('/'+path,language)||localizedPublicMarkup('/'+path,language);
  const heading=config.metadataFromContent ? content.match(/<h1>([^<]+)<\/h1>/)?.[1]
   : guide?.heading||(config.secondary?secondaryCopy(language)[config.secondary]:t[config.label]);
  const title=`${heading} | Know Your Mind`;
  const description=config.metadataFromContent ? content.match(/<p class="public-intro">([^<]+)<\/p>/)?.[1]
   :path==='report-preview'
    ?`${t.sample} · ${t.strengths} · ${t.growth} · ${t.nextStep}. ${n.limits}`
    :guide?.description||n[config.description];
  if(!heading||!description)throw new Error(`Missing ${language} ${path} metadata`);
  if(['privacy','terms','refund'].includes(path)){
   const note=`<p><a href="/${path}?lang=en" hreflang="en">${esc(copy.ui['Read the English version'])}</a></p>`;
   content=content.replace(/(<h1[^>]*>[\s\S]*?<\/h1>)/,`$1${note}`);
  }
  if(!content)throw new Error(`Missing ${language} ${path} content`);
  const source=path==='report-preview'
   ?original.replace(schemaTag,()=>localSchema({url:pageUrl(language),title,description,language})).replace('<main id="report" class="six-report">','<main id="report" class="localized-public-report">')
   :original;
  const localized=source.replace('<html lang="en"',`<html lang="${language}" dir="${dir}"`)
   .replace(/<title>[^<]*<\/title>/,`<title>${esc(title)}</title>`)
   .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(description)}">`)
   .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${pageUrl(language)}">`)
   .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(title)}">`)
   .replace(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(description)}">`)
   .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${pageUrl(language)}">`)
   .replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/,(_,open,close)=>open+content+close);
  await writeFile(`dist/seo/${path}-${language}.html`,localized.replace(/[ \t]+$/gm,''));
  pageEntries.push(`  <url><loc>${pageUrl(language)}</loc></url>`);
 }
}
await writeFile('dist/sitemap.xml',currentSitemap.replace('</urlset>',pageEntries.join('\n')+'\n</urlset>'));
// Pricing is intentionally noindex, but still serves the selected language without JavaScript.
const pricing=await readFile('dist/pricing.html','utf8');
for(const {code:language,dir} of languages){
 if(language==='en')continue;
 const content=await loadPublicPageMarkup('/pricing',language);
 if(!content)throw new Error(`Missing ${language} pricing translation`);
 const heading=content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||siteCopy(language).how;
 const localized=pricing.replace('<html lang="en"',`<html lang="${language}" dir="${dir}"`)
  .replace(/<title>[^<]*<\/title>/,`<title>${heading} | Know Your Mind</title>`)
  .replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/,(_,open,close)=>open+content+close);
 await writeFile(`dist/seo/pricing-${language}.html`,localized);
}
console.log('Rendered crawlable localized public pages and sitemap entries.');
