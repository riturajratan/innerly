import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {prepareCheckout} from '../dist/checkout.mjs';

function checkout(href) {
  const scripts = [], calls = [];
  const win = {location:new URL(href), Paddle:{Initialize:options=>calls.push(options)}};
  const doc = {createElement:tag=>({tag}), head:{append:script=>scripts.push(script)}};
  prepareCheckout(win,doc);
  return {win,scripts,calls};
}

test('the default link initializes only public Paddle.js without opening a purchase',()=>{
  const {scripts,calls} = checkout('https://knowyourmind.ai/checkout');
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].src,'https://cdn.paddle.com/paddle/v2/paddle.js');
  scripts[0].onload();
  assert.deepEqual(Object.keys(calls[0]),['token']);
  assert.match(calls[0].token,/^live_[a-z0-9]+$/);
});

test('transaction links, query parameters and preview hosts cannot start checkout during review',()=>{
  for(const href of ['https://knowyourmind.ai/checkout?_ptxn=txn_123','https://knowyourmind.ai/checkout?price=yearly',
    'https://knowyourmind.ai/checkout#report','https://preview.example/checkout']){
    assert.equal(checkout(href).scripts.length,0);
  }
  const {win,scripts,calls} = checkout('https://knowyourmind.ai/checkout');
  win.location.search='?_ptxn=txn_123';
  scripts[0].onload();
  assert.equal(calls.length,0);
});

test('checkout stays private and clearly explains the free preview',()=>{
  const html=readFileSync(new URL('../dist/checkout.html',import.meta.url),'utf8');
  assert.match(html,/no-referrer/);
  assert.match(html,/noindex/);
  assert.match(html,/still free/);
  assert.match(html,/checkout\.mjs/);
  assert.doesNotMatch(html,/feedback\.mjs|analytics\.mjs|mental-app\.mjs|<form|<button/);
});

test('all published privacy pages name Paddle as the planned payment provider',()=>{
  const dist=new URL('../dist/',import.meta.url);
  const files=['privacy.html',...readdirSync(new URL('seo/',dist)).filter(f=>f.startsWith('privacy-')).map(f=>'seo/'+f)];
  assert.equal(files.length,20);
  for(const file of files) assert.match(readFileSync(new URL(file,dist),'utf8'),/Paddle/,file);
});

import {checkoutRoute,checkoutSession} from '../dist/paddle-flow.mjs';
import {authReturnUrl} from '../dist/clerk-config.mjs';

test('checkout activation requires the correct environment, origin and one supported route',()=>{
  const origin='https://sandbox.example.org';
  const sandbox={enabled:true,origin,environment:'sandbox',clientToken:'test_example'};
  const route=(query,options={})=>checkoutRoute(new URL(origin+'/checkout'+query),{...sandbox,...options});
  assert.equal(route('?plan=monthly'),'monthly');
  assert.equal(route(''),'choose');
  assert.equal(route('?_ptxn=txn_'+'a'.repeat(26)),'transaction');
  for (const query of ['?plan=lifetime','?plan=yearly&price=1','?_ptxn=wrong','?plan=report#other']) assert.equal(route(query),null);
  for (const invalid of [{enabled:false},{origin:'https://other.example'},{environment:'live'},{clientToken:'live_example'}]) {
    assert.equal(route('?plan=report',invalid),null);
  }
  assert.equal(authReturnUrl(origin+'/checkout?plan=yearly&redirect=https://example.org&report=private'),origin+'/checkout?plan=yearly');
});

test('a double click opens once and a client success event cannot grant access',async()=>{
  const states=[], opened=[];
  const order={items:[{priceId:'server-price',quantity:1}],customData:{checkout_id:'opaque'}};
  let paid=false, reads=0;
  const session=checkoutSession({paddle:{Checkout:{open:opts=>opened.push(opts)}},notify:name=>states.push(name),
    wait:async()=>{},api:async(path,method,input)=>{
      if (method==='POST') {assert.deepEqual(input,{plan:'report',reportId:'private'});return order;}
      assert.equal(path,'/billing/paddle/access?report=private');
      reads++;
      return {active:paid};
    }});
  const buy=()=>session.open({plan:'report',reportId:'private'});
  await Promise.all([buy(),buy()]);
  assert.deepEqual(opened,[order]);
  const verifying=session.event({name:'checkout.completed',data:{active:true}});
  session.event({name:'checkout.closed'});
  await verifying;
  assert.equal(reads,5);
  assert.deepEqual(states,['opening','checking','pending']);
  paid=true;
  await buy();
  assert.equal(states.at(-1),'confirmed');
  assert.equal(opened.length,1);
});

test('declining and closing checkout never checks in a payment',async()=>{
  const states=[];
  const session=checkoutSession({api:async()=>({}),paddle:{Checkout:{open(){}}},notify:name=>states.push(name)});
  await session.open({plan:'monthly'});
  for (const name of ['checkout.payment.failed','checkout.closed','checkout.completed']) await session.event({name});
  assert.deepEqual(states,['opening','declined','closed']);
});

import {downloadAccess,purchaseOptions} from '../dist/report-purchase.mjs';

test('private report checkout forwards only the server-selected discount and locks removal',async()=>{
  const order={items:[{priceId:'report',quantity:1}],customData:{checkout_id:'test'},discountId:'dsc_private'};
  const opened=[];
  const session=checkoutSession({api:async()=>order,paddle:{Checkout:{open:value=>opened.push(value)}},notify(){}});
  await session.open({plan:'report',reportId:'private'});
  assert.deepEqual(opened,[{...order,settings:{allowDiscountRemoval:false,showAddDiscounts:false}}]);
});

test('download controls protect paid exports, including retries, without exposing the report in checkout links',async()=>{
 const calls=[];
 const config={paddle:{enabled:true}};
 const options={config,report:{cloudId:'owned'},api:async path=>{calls.push(path);return {active:false};},
  free:()=>'free',paid:load=>load('full'),offer:()=>'offer',unavailable:()=>'unavailable',save:()=>'save'};
 assert.equal(await downloadAccess(options),'offer');
 assert.equal(await downloadAccess({...options,report:{}}),'save');
 assert.equal(await downloadAccess({...options,config:null}),'unavailable');
 assert.equal(await downloadAccess({...options,config:{paddle:{enabled:false,launchTest:true}}}),'free');
 assert.equal(await downloadAccess({...options,api:async path=>path.includes('/access')?{active:true}:path}),'/reports/owned/print?mode=full');
 assert.equal(await downloadAccess({...options,api:async()=>{throw Error('offline')}}),'unavailable');
 assert.doesNotMatch(purchaseOptions('privateReportId'),/privateReportId|lifetime/);
 assert.equal(purchaseOptions('privateReportId').match(/checkout\?plan=/g).length,3);
});

import {enablePricing} from '../dist/paid-pricing.mjs';
test('pricing only links exact plan prices when the server enables public checkout on this origin',()=>{
 const origin='https://knowyourmind.ai';
 const links=[];
 const cards=['$2','$19','$1'].map(price=>({querySelector:selector=>selector==='.price'?{textContent:price}:{remove(){},textContent:'Plan'},append:link=>links.push(link.href)}));
 const doc={querySelectorAll:()=>cards,querySelector:()=>({remove(){},setAttribute(){},textContent:'Pricing'}),createElement:()=>({})};
 for(const config of [{enabled:false,launchTest:true,origin},{enabled:true,origin:'https://other.example'}])enablePricing(doc,'en',config,origin);
 assert.deepEqual(links,[]);
 enablePricing(doc,'hi',{enabled:true,origin},origin);
 assert.deepEqual(links,['/checkout?plan=monthly','/checkout?plan=yearly','/checkout?plan=report']);
});

import {previewPlan} from '../dist/paddle-flow.mjs';
test('subscription preview links never initialize a real checkout',()=>{
 const origin='https://knowyourmind.ai';
 for(const plan of ['report','monthly','yearly']){
  const preview=previewPlan(plan);
  assert.match(preview.name,/USD/);
  assert.match(preview.details,plan==='report'?/No subscription/:/until cancelled/);
  assert.equal(checkoutRoute(new URL(origin+'/checkout?preview='+plan),{origin,enabled:true,environment:'live'}),null);
 }
 assert.equal(previewPlan('lifetime'),null);
});

test('public release keeps preview URLs separate from purchases and allows the three live routes',()=>{
 const origin='https://knowyourmind.ai',config={origin,environment:'live',enabled:true};
 const links=[];
 const cards=['$2','$19','$1'].map(price=>({querySelector:selector=>selector==='.price'?{textContent:price}:{remove(){},textContent:'Plan'},append:link=>links.push(link.href)}));
 const doc={querySelectorAll:()=>cards,querySelector:()=>({remove(){},setAttribute(){},textContent:'Pricing'}),createElement:()=>({})};
 enablePricing(doc,'en',config,origin,true);
 assert.deepEqual(links,['/checkout?preview=monthly','/checkout?preview=yearly','/checkout?preview=report']);
 for(const plan of ['monthly','yearly','report']){
  assert.equal(checkoutRoute(new URL(origin+'/checkout?plan='+plan),config),plan);
  assert.equal(checkoutRoute(new URL(origin+'/checkout?preview='+plan),config),null);
 }
});

import {siteHeaderMarkup} from '../dist/site-header-view.mjs';
import {summaryMarkup} from '../dist/report-preview-gate.mjs';
import {rememberSelection,takeSelection} from '../dist/report-purchase.mjs';

test('the app and public headers exclude pricing, and free summaries contain no detailed report',()=>{
 for(const app of [true,false])assert.doesNotMatch(siteHeaderMarkup({app}),/pricing/i);
 for(const lang of ['en','hi','es']){
  const markup=summaryMarkup({answers:Array(36).fill(2),createdAt:'2026-12-01'},lang);
  assert.match(markup,/data-action="full-report"/);
  assert.match(markup,/data-action="print"/);
  assert.doesNotMatch(markup,/data-report-answers|data-consolidated-report|data-report-area-note|checkout|\$1/);
  assert.equal(purchaseOptions('owned',lang,'view').match(/checkout\?plan=/g).length,3);
 }
});

test('full report uses server-rendered content only for verified access and cannot unlock on an error',async()=>{
 const options={config:{paddle:{enabled:true}},report:{cloudId:'owned'},intent:'view',language:'hi',
  free:()=>'free',paid:html=>html,offer:()=>'offer',unavailable:()=>'error',save:()=>'save'};
 const check=api=>downloadAccess({...options,api});
 assert.equal(await check(async()=>({active:false})),'offer');
 assert.equal(await downloadAccess({...options,production:true,config:{paddle:{enabled:false}},api:async()=>({active:false})}),'error');
 assert.equal(await check(async()=>{throw Error('offline')}),'error');
 assert.equal(await check(async()=>({active:true})),'error');
 assert.equal(await check(async path=>{assert.equal(path,'/reports/owned/view?lang=hi');return {active:true,html:'verified'};}),'verified');
});

test('return links remember view or PDF for all plans without granting access or forwarding answers',()=>{
 const db=new Map();
 const storage={setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k),removeItem:k=>db.delete(k)};
 for(const plan of ['report','monthly','yearly'])for(const intent of ['view','pdf']){
  rememberSelection(storage,'owned',intent,plan);
  const choice=takeSelection(storage,plan);
  assert.equal(choice.reportId,'owned');
  assert.equal(choice.intent,intent);
  assert.equal(takeSelection(storage,plan),null);
 }
 rememberSelection(storage,'owned','view','signin-yearly');
 assert.equal(takeSelection(storage,'signin').plan,'signin-yearly');
 rememberSelection(storage,'owned','view','monthly');
 assert.equal(takeSelection(storage,'report'),null);
});


test('confirmation retries transient network errors without opening a second checkout',async()=>{
 const states=[];let reads=0,opens=0;
 const session=checkoutSession({paddle:{Checkout:{open(){opens++}}},notify:state=>states.push(state),wait:async()=>{},api:async(path,method)=>{
  if(method==='POST')return {items:[],customData:{}};
  if(++reads<3)throw Error('offline');
  return {active:true};
 }});
 await session.open({plan:'monthly'});
 await session.event({name:'checkout.completed'});
 assert.equal(reads,3);assert.equal(opens,1);assert.equal(states.at(-1),'confirmed');
});

test('purchase offer identifies the check-in and explains the single-report scope',()=>{
 const html=purchaseOptions('private','en','pdf','2026-12-06T12:34:00Z');
 assert.match(html,/Selected check-in/);
 assert.match(html,/December 6, 2026/);
 assert.match(html,/this report only/);
 assert.match(html,/earlier report/);
 assert.doesNotMatch(html,/private/);
 const hi=purchaseOptions('private','hi','pdf','2026-12-06T12:34:00Z');
 assert.match(hi,/चुनी हुई रिपोर्ट/);
 assert.match(hi,/पिछली रिपोर्ट/);
});

test('one-report checkout verifies the same selected report after payment',async()=>{
 const reads=[],orders=[];
 const session=checkoutSession({paddle:{Checkout:{open(){}}},notify(){},wait:async()=>{},api:async(path,method,input)=>{
  if(method==='POST'){orders.push(input);return {items:[],customData:{}};}
  reads.push(path);return {active:true};
 }});
 await session.open({plan:'report',reportId:'older-report'});
 await session.event({name:'checkout.completed'});
 assert.deepEqual(orders,[{plan:'report',reportId:'older-report'}]);
 assert.deepEqual(reads,['/billing/paddle/access?report=older-report']);
});

test('private testing requires a server discount before opening the payment window',async()=>{
 let opened=0;
 const states=[];
 const session=checkoutSession({api:async()=>({items:[],customData:{}}),paddle:{Checkout:{open(){opened++}}},notify:state=>states.push(state)});
 await session.open({plan:'report',reportId:'private',testReport:true});
 assert.equal(opened,0);
 assert.equal(states.at(-1),'error');
});

test('the private price is limited to the selected report and never travels in the checkout URL',()=>{
 const offer=purchaseOptions('private','en','view',undefined,undefined,true);
 assert.deepEqual([...offer.matchAll(/<bdi>(\$\d+)<\/bdi>/g)].map(m=>m[1]),['$0','$2','$19']);
 assert.match(offer,/href="\/checkout\?plan=report"/);
 assert.doesNotMatch(offer,/discountId|dsc_|user_|testReport/);
});
