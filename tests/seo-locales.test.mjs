import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createApp} from '../worker/app.mjs';

test('localized homepages provide matching canonical, reciprocal alternates and translated content',async()=>{
 const urls={en:'https://knowyourmind.ai/',hi:'https://knowyourmind.ai/?lang=hi',zh:'https://knowyourmind.ai/?lang=zh'};
 for(const [language,path] of [['en','index.html'],['hi','seo/home-hi.html'],['zh','seo/home-zh.html']]){
  const html=await readFile(new URL('../dist/'+path,import.meta.url),'utf8');
  assert.ok(html.includes(`<html lang="${language}"`));
  assert.ok(html.includes(`<link rel="canonical" href="${urls[language]}">`));
  for(const [code,url] of Object.entries(urls))assert.ok(html.includes(`hreflang="${code}" href="${url}"`));
  assert.match(html,/name="robots" content="index,follow"/);
  if(language==='hi')assert.match(html,/आपका मन/);
  if(language==='zh')assert.match(html,/你的内心/);
 }
 const sitemap=await readFile(new URL('../dist/sitemap.xml',import.meta.url),'utf8');
 for(const url of Object.values(urls))assert.ok(sitemap.includes(`<loc>${url}</loc>`));
});

test('worker serves translated HTML only for supported homepage URLs and protects private views',async()=>{
 const seen=[],env={ASSETS:{fetch:async req=>{seen.push(new URL(req.url).pathname);return new Response('ok');}}};
 const app=createApp();
 for(const [url,path,privateView] of [
  ['https://knowyourmind.ai/?lang=zh','/seo/home-zh',false],
  ['https://knowyourmind.ai/index.html?lang=hi','/seo/home-hi',false],
  ['https://knowyourmind.ai/?lang=zh&account=1','/seo/home-zh',true],
  ['https://knowyourmind.ai/?lang=fr','/',false],
  ['https://knowyourmind.ai/faq?lang=zh','/faq',false],
 ]){
  const response=await app.fetch(new Request(url),env,{});
  assert.equal(seen.at(-1),path);
  assert.equal(response.headers.get('X-Robots-Tag'),privateView?'noindex, nofollow':null);
 }
});
