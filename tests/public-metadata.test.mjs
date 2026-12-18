import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {languages} from '../dist/languages.mjs';

const read=file=>readFile(new URL(`../dist/${file}`,import.meta.url),'utf8');
test('each sitemap URL has one indexable canonical document and heading',async()=>{
 const urls=[...(await read('sitemap.xml')).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
 assert.equal(new Set(urls).size,urls.length);
 for(const url of urls){
  const {pathname,searchParams}=new URL(url);
  const page=pathname.slice(1),lang=searchParams.get('lang');
  const file=lang?`seo/${page||'home'}-${lang}`:page||'index';
  const html=await read(file+'.html'),head=html.split('</head>')[0];
  assert.equal((head.match(/<title>/g)||[]).length,1,file);
  assert.equal((head.match(/name="description"/g)||[]).length,1,file);
  assert.equal((head.match(/rel="canonical"/g)||[]).length,1,file);
  assert.ok(head.includes(`rel="canonical" href="${url}"`),file);
  assert.ok(head.includes('name="robots" content="index,follow"'),file);
  assert.equal((html.match(/<h1\b/g)||[]).length,1,file);
 }
});

test('homepage and sample schema match the actual page language, URL and social metadata',async()=>{
 for(const {code} of languages)for(const page of ['home','report-preview']){
  const file=code==='en'?(page==='home'?'index':page):`seo/${page}-${code}`;
  const html=await read(file+'.html'),head=html.split('</head>')[0];
  const scripts=[...head.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  assert.equal(scripts.length,1,file);
  const graph=JSON.parse(scripts[0][1])['@graph'];
  const identity=graph.find(item=>item['@type']==='WebPage');
  assert.equal(identity.inLanguage,code,file);
  assert.ok(head.includes(`rel="canonical" href="${identity.url}"`),file);
  assert.ok(head.includes(`property="og:url" content="${identity.url}"`),file);
  assert.equal(head.match(/name="description" content="([^"]*)"/)[1],head.match(/property="og:description" content="([^"]*)"/)[1],file);
  assert.doesNotMatch(scripts[0][1],/reportAnswers|aggregateRating|reviewCount/);
  if(page==='report-preview')assert.equal((html.match(/data-story>/g)||[]).length,1,file);
 }
});
