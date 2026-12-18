import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createApp} from '../worker/app.mjs';
import {languages} from '../dist/languages.mjs';
import {narrative} from '../dist/site-narrative.mjs';

const base='https://knowyourmind.ai/';
const urlFor=code=>code==='en'?base:`${base}?lang=${code}`;

test('all localized homepages provide matching canonical, reciprocal alternates and translated content',async()=>{
 const sitemap=await readFile(new URL('../dist/sitemap.xml',import.meta.url),'utf8');
 for(const {code,dir} of languages){
  const path=code==='en'?'index.html':`seo/home-${code}.html`;
  const html=await readFile(new URL('../dist/'+path,import.meta.url),'utf8');
  assert.ok(html.includes(`<html lang="${code}"`),code);
  if(code!=='en')assert.ok(html.includes(`dir="${dir}"`),code);
  assert.ok(html.includes(`<link rel="canonical" href="${urlFor(code)}">`),code);
  assert.equal((html.match(/\bhreflang=/g)||[]).length,languages.length+1,`${code}: duplicate alternates`);
  for(const other of languages)assert.ok(html.includes(`hreflang="${other.code}" href="${urlFor(other.code)}"`),`${code} -> ${other.code}`);
  assert.match(html,/hreflang="x-default"/);
  assert.match(html,/name="robots" content="index,follow"/);
  if(!['en','hi','zh'].includes(code))assert.ok(html.includes(narrative(code).headline.replace(/&/g,'&amp;').replace(/</g,'&lt;')),code);
  assert.ok(sitemap.includes(`<loc>${urlFor(code)}</loc>`),code);
 }
});

test('worker serves all supported translated homepage URLs while preserving private noindex',async()=>{
 const seen=[],env={ASSETS:{fetch:async req=>{seen.push(new URL(req.url).pathname);return new Response('ok');}}};
 const app=createApp();
 for(const {code} of languages){
  const response=await app.fetch(new Request(`https://knowyourmind.ai/?lang=${code}`),env,{});
  assert.equal(seen.at(-1),code==='en'?'/':`/seo/home-${code}`);
  assert.equal(response.headers.get('X-Robots-Tag'),null);
 }
 for(const [url,path,privateView] of [
  ['https://knowyourmind.ai/index.html?lang=hi','/seo/home-hi',false],
  ['https://knowyourmind.ai/?lang=ar&account=1','/seo/home-ar',true],
  ['https://knowyourmind.ai/?lang=../../bad','/',false],
  ['https://knowyourmind.ai/faq?lang=zh','/seo/faq-zh',false],
 ]){
  const response=await app.fetch(new Request(url),env,{});
  assert.equal(seen.at(-1),path);
  assert.equal(response.headers.get('X-Robots-Tag'),privateView?'noindex, nofollow':null);
 }
});


test('public language variants have reciprocal alternates, canonical URLs and sitemap entries',async()=>{
 const paths=['faq','how-it-works','report-preview','privacy','terms','refund','self-reflection-check-in','journaling-prompts-for-overthinking'];
 const sitemap=await readFile(new URL('../dist/sitemap.xml',import.meta.url),'utf8');
 for(const path of paths)for(const {code,dir} of languages){
  const url=`${base}${path}${code==='en'?'':`?lang=${code}`}`;
  const file=code==='en'?`${path}.html`:`seo/${path}-${code}.html`;
  const html=await readFile(new URL('../dist/'+file,import.meta.url),'utf8');
  assert.ok(html.includes(`<html lang="${code}"`),file);
  if(code!=='en')assert.ok(html.includes(`dir="${dir}"`),file);
  assert.ok(html.includes(`<link rel="canonical" href="${url}">`),file);
  const head=html.split('</head>')[0];
  assert.equal((head.match(/\bhreflang=/g)||[]).length,languages.length+1,`${file}: duplicate alternates`);
  assert.ok(sitemap.includes(`<loc>${url}</loc>`),file);
  for(const other of languages){
   const alternate=`${base}${path}${other.code==='en'?'':`?lang=${other.code}`}`;
   assert.ok(head.includes(`hreflang="${other.code}" href="${alternate}"`),`${file}: ${other.code}`);
  }
  assert.ok(head.includes(`hreflang="x-default" href="${base}${path}"`),file);
 }
});


test('full translated guides retain every source section and work before JavaScript loads',async()=>{
 const {guides}=await import('../scripts/reflection-guides.mjs');
 const {guideTranslations}=await import('../dist/guide-translations.mjs');
 for(const {code} of languages){
  if(code==='en')continue;
  for(const guide of guides){
   const translation=guideTranslations[code]?.[guide.path];
   assert.ok(translation?.heading&&translation.description&&translation.intro,`${code} ${guide.path}`);
   for(const tag of ['section','h2','p','a']){
    const count=html=>(html.match(new RegExp(`<${tag}\\b`,'g'))||[]).length;
    assert.equal(count(translation.body),count(guide.body),`${code} ${guide.path} ${tag}`);
   }
   const html=await readFile(new URL(`../dist/seo/${guide.path.slice(1)}-${code}.html`,import.meta.url),'utf8');
   assert.ok(html.includes(translation.body.match(/<h2>(.*?)<\/h2>/s)[1]),`${code} ${guide.path}`);
   assert.ok(!html.includes('Read the full guide in English'));
  }
 }
});

test('every translated public page retains the original sections and links',async()=>{
 const pages=['faq','how-it-works','pricing','privacy','terms','refund'];
 for(const page of pages){
  const source=await readFile(new URL(`../dist/${page}.html`,import.meta.url),'utf8');
  const sourceMain=source.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  const count=(html,tag)=>(html.match(new RegExp(`<${tag}\\b`,'g'))||[]).length;
  for(const {code} of languages){
   if(code==='en')continue;
   const html=await readFile(new URL(`../dist/seo/${page}-${code}.html`,import.meta.url),'utf8');
   const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
   assert.ok(html.includes(`<html lang="${code}"`),`${page} ${code}`);
   for(const tag of ['section','details','summary','h1','h2','h3','li','strong'])
    assert.equal(count(main,tag),count(sourceMain,tag),`${page} ${code} ${tag}`);
   assert.equal(count(main,'a'),count(sourceMain,'a')+(['privacy','terms','refund'].includes(page)?1:0),`${page} ${code} links`);
   if(page==='pricing'){
    assert.deepEqual([...main.matchAll(/<p class="price">(.*?)<\/p>/g)].map(m=>m[1]),['$2','$19','$1'],code);
    assert.match(html,/name="robots" content="noindex,follow"/);
   }
  }
 }
});
