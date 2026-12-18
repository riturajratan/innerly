import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {languages} from '../dist/languages.mjs';
import {loadPublicPageMarkup} from '../dist/public-page-view.mjs';
import {purchaseOptions} from '../dist/report-purchase.mjs';
import {createApp} from '../worker/app.mjs';

test('refund policy routes, purchase links and internal links preserve each language',async()=>{
 const config=await readFile(new URL('../wrangler.jsonc',import.meta.url),'utf8');
 const app=createApp(),env={ASSETS:{fetch:req=>new Response(new URL(req.url).pathname)}};
 for(const path of ['/refund','/refund.html']){
  assert.ok(config.includes('"'+path+'"'));
  for(const {code} of languages){
   const request=new Request('https://knowyourmind.ai'+path+'?lang='+code);
   const response=await app.fetch(request,env,{});
   assert.equal(await response.text(),code==='en'?path:'/seo/refund-'+code);
  }
 }
 for(const {code} of languages){
  const suffix=code==='en'?'':'?lang='+code;
  const offer=purchaseOptions('example',code);
  assert.ok(offer.includes('href="/refund'+suffix+'"'),code);
  assert.doesNotMatch(offer,/\(English\)/);
  if(code==='en')continue;
  const body=await loadPublicPageMarkup('/refund',code);
  for(const page of ['terms','pricing','privacy'])assert.ok(body.includes('href="/'+page+suffix+'"'),code+' '+page);
 }
});

test('every published refund policy preserves support contacts, actions and policy links',async()=>{
 const titles=new Set();
 for(const {code} of languages){
  const path=code==='en'?'refund':'seo/refund-'+code;
  const html=await readFile(new URL('../dist/'+path+'.html',import.meta.url),'utf8');
  const body=html.match(/<main\b[^>]*>([\s\S]+?)<\/main>/)[1];
  const title=body.match(/<h1>([^<]+)<\/h1>/)[1];
  titles.add(title);
  assert.ok(html.includes('<title>'+title+' | Know Your Mind</title>'),code);
  assert.equal((body.match(/<section>/g)||[]).length,4,code);
  assert.equal((body.match(/href="https:\/\/paddle\.net\/"/g)||[]).length,2,code);
  assert.equal((body.match(/href="mailto:riturajratan@maddyzone\.com"/g)||[]).length,2,code);
  assert.ok(body.includes('href="https://www.paddle.com/legal/refund-policy"'),code);
  assert.match(body,/Request refund/);
  assert.match(body,/Manage subscription/);
  if(code!=='en'){
   assert.ok(body.includes('href="/refund?lang=en"'),code);
   assert.doesNotMatch(body,/Refund and Cancellation Policy|Cancel a subscription|Request a refund|undefined/);
   assert.ok(html.includes('name="description" content="'+body.match(/class="public-intro">([^<]+)/)[1]+'"'),code);
  }
 }
 assert.equal(titles.size,languages.length);
});
