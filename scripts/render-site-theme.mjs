import {readFile,writeFile,readdir} from 'node:fs/promises';
const font='<link data-site-theme-font rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap">';
export function applySiteTheme(html){
 html=html.replace(/<script\b[^>]*src=["'](?:home-palette|site-theme)\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>/gi,'')
  .replace(/<link\b[^>]*href=["'](?:home-palette|site-theme|language-picker)\.css(?:\?[^"']*)?["'][^>]*>/gi,'')
  .replace(/\sdata-(?:home-palette|site-theme)=["'][^"']*["']/gi,'');
 html=html.replace(/(site-header\.mjs|report-concept\.mjs)\?v=[\w-]+/g,'$1?v=reflection-map-4');
 html=html.replace(/six-area-report\.css(?:\?v=[\w-]+)?/g,'six-area-report.css?v=5');
 html=html.replace(/<html\b([^>]*)>/i,'<html$1 data-site-theme="sage">');
 const boot='<script src="site-theme.js?v=2"></script>';
 if(/<meta\b[^>]*charset=[^>]+>/i.test(html))html=html.replace(/(<meta\b[^>]*charset=[^>]+>)/i,'$1'+boot);
 else html=html.replace(/<head>/i,'<head>'+boot);
 if(!html.includes('fonts.googleapis.com/css'))html=html.replace('</head>',font+'</head>');
 if(!html.includes('family=Red+Hat+Display'))html=html.replace('</head>','<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@400;500;600;700&family=Red+Hat+Text:wght@400;500;600;700&display=swap"></head>');
 if(!html.includes('footer-brain.mjs'))html=html.replace('</head>','<script type="module" src="footer-brain.mjs?v=1"></script></head>');
 return html.replace('</head>','<link rel="stylesheet" href="site-theme.css?v=31"><link rel="stylesheet" href="language-picker.css?v=2"></head>');
}
export async function renderSiteTheme(){
 let count=0;
 for(const file of await readdir(new URL('../dist/',import.meta.url))){
  // Checkout already includes the shared palette. Keep external fonts and widgets off it.
  if(!file.endsWith('.html')||file==='checkout.html')continue;
  const path=new URL('../dist/'+file,import.meta.url),html=await readFile(path,'utf8');
  await writeFile(path,applySiteTheme(html));count++;
 }
 console.log(`Applied the shared site theme to ${count} HTML pages.`);
}
