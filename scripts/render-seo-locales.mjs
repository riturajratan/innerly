import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {mentalHomeMarkup} from '../dist/mental-views.mjs';
import {languages} from '../dist/languages.mjs';
import {narrative} from '../dist/site-narrative.mjs';

const base='https://knowyourmind.ai/';
const overrides={hi:{title:'Know Your Mind | अपने मन को समझने के लिए आत्मचिंतन',description:'अपने विचारों, भावनाओं और रिश्तों को समझने के लिए 36 सवालों का निःशुल्क आत्मचिंतन करें और अपनी रिपोर्ट देखें।'},zh:{title:'Know Your Mind | 自我反思与心理健康关怀',description:'通过免费的 36 个问题，回顾你的想法、情绪与人际关系，并查看个人反思报告。'}};
const esc=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const urlFor=code=>code==='en'?base:`${base}?lang=${code}`;
const alternates=languages.map(({code})=>`<link rel="alternate" hreflang="${code}" href="${urlFor(code)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${base}">`;
let html=await readFile('dist/index.html','utf8');
html=html.replace('</head>',`${alternates}</head>`);
await writeFile('dist/index.html',html);
await mkdir('dist/seo',{recursive:true});
for(const {code:language,dir} of languages){
 if(language==='en')continue;
 const text=narrative(language),copy=overrides[language]||{title:`${text.headline} | Know Your Mind`,description:text.intro};
 const url=urlFor(language);
 const localized=html.replace('<html lang="en"',`<html lang="${language}" dir="${dir}"`)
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
console.log('Rendered crawlable homepage variants for all supported languages.');
