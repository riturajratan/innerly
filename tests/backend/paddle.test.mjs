import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {createApp,CONSENT_VERSION} from '../../worker/app.mjs';
import {environment,request,timestamp} from './helpers.mjs';

const app=createApp({now:()=>timestamp,authenticateUser:async req=>req.headers.get('authorization').slice(7)});
const envForTest=()=>({...environment(),CLOUD_REPORTS_ACCESS:'free',PADDLE_WEBHOOK_SECRET:'synthetic-only',PADDLE_CHECKOUT_ENABLED:'true'});
const post=(env,body,user)=>app.fetch(request('/api/billing/paddle/checkout','POST',body,user),env);
const access=async(env,report='',user)=> (await app.fetch(request('/api/billing/paddle/access?report='+report,'GET',undefined,user),env)).json();
const iso=offset=>new Date((timestamp+offset)*1000).toISOString();
const key=prefix=>prefix+'_'+crypto.randomUUID().replaceAll('-','').slice(0,26);
function event(event_type,data,offset=0){return {event_type,data,event_id:key('evt'),occurred_at:iso(offset)};}
function send(env,payload,{time=timestamp,secret='synthetic-only',extra=''}={}){
  const body=JSON.stringify(payload);
  const digest=createHmac('sha256',secret).update(time+':'+body).digest('hex');
  return app.fetch(new Request('https://knowyourmind.ai/api/webhooks/paddle',{method:'POST',body:body+extra,
    headers:{'Paddle-Signature':'ts='+time+';h1='+digest}}),env);
}
const save=async(env)=> (await (await app.fetch(request('/api/reports','POST',{
  clientId:crypto.randomUUID(),version:'innerly-workbook-v1',language:'en',answers:Array(36).fill(2),
  assessedAt:iso(-300),consent:CONSENT_VERSION}),env)).json()).id;
function paid(order,interval=null){
  const amount=interval==='month'?'200':interval==='year'?'1900':'100';
  const price={id:order.items[0].priceId,unit_price:{amount,currency_code:'USD'},billing_cycle:interval?{interval,frequency:1}:null};
  return event('transaction.completed',{id:key('txn'),status:'completed',currency_code:'USD',custom_data:order.customData,
    items:[{quantity:1,price}],details:{totals:{grand_total:amount}},payments:[{status:'captured',amount}],
    subscription_id:interval?key('sub'):null,billing_period:interval?{starts_at:iso(-60),ends_at:iso(300)}:null});
}

function inrPayment(order,interval) {
  const msg=paid(order,interval);
  const total=interval==='month'?'17500':interval==='year'?'166250':'8750';
  const line={price_id:order.items[0].priceId,quantity:1,proration:null,totals:{total,discount:'0'}};
  Object.assign(msg.data,{currency_code:'INR',
    details:{totals:{currency_code:'INR',total,grand_total:total,discount:'0',credit:'0'},line_items:[line]},
    payments:[{status:'captured',amount:total,method_details:{type:'upi'}}]});
  return msg;
}

test('INR report access requires the full signed local charge for the original catalog item',async()=>{
  const env=envForTest(),reportId=await save(env),other=await save(env);
  const order=await (await post(env,{plan:'report',reportId})).json();
  for(const change of [
    d=>d.details.totals.currency_code='USD',d=>d.details.totals.credit='100',
    d=>d.details.totals.discount='1',d=>d.items[0].price.unit_price.amount='1',
    d=>d.details.line_items[0].price_id=key('pri'),d=>d.details.line_items[0].totals.total='1',
    d=>d.details.line_items.push(d.details.line_items[0]),d=>d.details.line_items=[],
    d=>d.payments[0].status='pending',d=>d.payments[0].amount='1',d=>d.status='paid',
    d=>d.payments[0].amount=d.details.totals.grand_total=d.details.totals.total=d.details.line_items[0].totals.total='0'
  ]){
    const msg=inrPayment(order);change(msg.data);await send(env,msg);
  }
  const msg=inrPayment(order);
  await send(env,msg,{secret:'wrong'});
  assert.equal((await access(env,reportId)).active,false);
  await send(env,msg);
  assert.equal((await printReport(env,reportId)).status,200);
  assert.equal((await access(env,other)).active,false);
  await send(env,event('adjustment.updated',{transaction_id:msg.data.id,action:'refund',type:'full',status:'approved'}));
  assert.equal((await access(env,reportId)).active,false);
});

for(const [plan,interval] of [['monthly','month'],['yearly','year']]){
  test(plan+' INR AutoPay waits for capture, renews and stops on cancellation',async()=>{
    const env=envForTest(),order=await (await post(env,{plan})).json();
    const msg=inrPayment(order,interval),id=msg.data.subscription_id;
    await send(env,event('subscription.created',{id,status:'active'},-1));
    msg.data.payments[0].status='pending';
    await send(env,msg);
    assert.equal((await access(env)).active,false);
    msg.data.payments[0].status='captured';
    await send(env,msg);
    assert.deepEqual(await access(env),{active:true,plan,validUntil:timestamp+300});
    const renewal=inrPayment(order,interval);
    Object.assign(renewal.data,{origin:'subscription_recurring',subscription_id:id,
      billing_period:{starts_at:iso(300),ends_at:iso(600)}});
    await send(env,renewal);
    const later=createApp({now:()=>timestamp+301,authenticateUser:async()=>'user_Alice'});
    const renewed=async()=> (await later.fetch(request('/api/billing/paddle/access'),env)).json();
    assert.deepEqual(await renewed(),{active:true,plan,validUntil:timestamp+600});
    await send(env,event('subscription.canceled',{id,status:'canceled'},302));
    assert.equal((await renewed()).active,false);
  });
}

test('Paddle requires separate activation, signature, fresh timestamp and exact body',async()=>{
  const env=environment(), message=event('subscription.created',{id:key('sub'),status:'active'});
  assert.equal((await send(env,message)).status,503);
  assert.equal((await post(env,{plan:'monthly'})).status,503);
  env.PADDLE_WEBHOOK_SECRET='synthetic-only';
  assert.equal((await post(env,{plan:'monthly'})).status,503);
  for(const options of [{secret:'invalid'},{time:timestamp-6},{time:timestamp+6},{extra:' '}]){
    assert.equal((await send(env,message,options)).status,401);
  }
  assert.equal(env.DB.sqlite.prepare('SELECT count(*) AS n FROM paddle_subscription_state').get().n,0);
  assert.equal((await send(env,message)).status,200);
  assert.equal((await send(env,message)).status,200);
});

test('checkout rejects retired plans, client prices and reports owned by others',async()=>{
  const env=envForTest(), reportId=await save(env);
  assert.equal((await post(env,{plan:'lifetime'})).status,400);
  assert.equal((await post(env,{plan:'report',reportId,amount:1})).status,400);
  assert.equal((await post(env,{plan:'report',reportId},'user_Bob')).status,404);
});

test('one-time payment covers only the owned report, with no private details in checkout',async()=>{
  const env=envForTest(), reportId=await save(env), other=await save(env);
  assert.ok(reportId && other);
  const order=await (await post(env,{plan:'report',reportId})).json();
  assert.deepEqual(Object.keys(order.customData),['checkout_id']);
  assert.doesNotMatch(JSON.stringify(order),new RegExp(reportId+'|user_Alice|answers'));
  const message=paid(order);
  assert.equal((await send(env,message)).status,200);
  assert.equal((await send(env,message)).status,200);
  assert.equal(env.DB.sqlite.prepare('SELECT count(*) AS n FROM paddle_receipts').get().n,1);
  assert.deepEqual(await access(env,reportId),{active:true,plan:'report',validUntil:null});
  assert.equal((await access(env,other)).active,false);
  assert.equal((await access(env)).active,false);
  assert.equal((await post(env,{plan:'report',reportId})).status,409);
  const refund=event('adjustment.updated',{transaction_id:message.data.id,action:'refund',type:'full',status:'approved'});
  await send(env,refund);
  await send(env,message);
  assert.equal((await access(env,reportId)).active,false);
  assert.equal((await app.fetch(request('/api/reports/'+reportId,'DELETE'),env)).status,200);
});

test('an unrecognized, unpaid, mismatched or already reversed transaction grants nothing',async()=>{
  const env=envForTest(), reportId=await save(env);
  const order=await (await post(env,{plan:'report',reportId})).json();
  for(const change of [d=>d.currency_code='EUR',d=>d.items[0].price.id=key('pri'),d=>d.items[0].quantity=2,
    d=>d.custom_data={},d=>d.status='ready',d=>d.payments[0].status='pending',d=>d.details.totals.grand_total='1']){
    const m=paid(order);change(m.data);await send(env,m);
  }
  assert.equal(env.DB.sqlite.prepare('SELECT count(*) AS n FROM paddle_receipts').get().n,0);
  const message=paid(order);
  await send(env,event('adjustment.created',{action:'chargeback',status:'approved',transaction_id:message.data.id}));
  await send(env,message);
  assert.equal((await access(env,reportId)).active,false);
});

for(const [plan,interval] of [['monthly','month'],['yearly','year']]){
  test(plan+' access needs a paid period and active subscription, respects cancellation and event order',async()=>{
    const env=envForTest(),order=await (await post(env,{plan})).json();
    const msg=paid(order,interval),id=msg.data.subscription_id;
    const saved=await save(env);
    const readView=async instance=>(await instance.fetch(request('/api/reports/'+saved+'/view'),env)).json();
    await send(env,msg);
    assert.equal((await access(env)).active,false);
    const active=event('subscription.created',{id,status:'active',scheduled_change:{action:'cancel'}},-1);
    await send(env,active);
    assert.deepEqual(await access(env),{active:true,plan,validUntil:timestamp+300});
    assert.match((await readView(app)).html,/data-consolidated-report/);
    assert.equal((await access(env,'','user_Bob')).active,false);
    const expiredApp=createApp({now:()=>timestamp+301,authenticateUser:async()=>'user_Alice'});
    assert.equal((await (await expiredApp.fetch(request('/api/billing/paddle/access'),env)).json()).active,false);
    assert.deepEqual(await readView(expiredApp),{active:false});
    await send(env,event('subscription.canceled',{id,status:'canceled'}));
    await send(env,active);
    assert.deepEqual(await readView(app),{active:false});
    assert.equal((await access(env)).active,false);
  });
}

function sandbox() {
  return {...environment(),APP_ORIGIN:'https://sandbox.example.org',PADDLE_ENVIRONMENT:'sandbox',
    PADDLE_CHECKOUT_ENABLED:'true',PADDLE_SANDBOX_WEBHOOK_SECRET:'sandbox-only',
    PADDLE_SANDBOX_CLIENT_TOKEN:'test_public',PADDLE_SANDBOX_PRICE_MONTHLY:key('pri'),
    PADDLE_SANDBOX_PRICE_YEARLY:key('pri'),PADDLE_SANDBOX_PRICE_REPORT:key('pri')};
}
test('sandbox uses separate credentials, prices and access even with an accidentally shared DB',async()=>{
  const env=sandbox();
  const config=async e=>(await (await app.fetch(request('/api/config'),e)).json()).paddle;
  assert.deepEqual(await config(env),{enabled:true,environment:'sandbox',origin:env.APP_ORIGIN,clientToken:'test_public'});
  const live=envForTest();
  const liveOrder=await (await post(live,{plan:'monthly'})).json();
  for(const change of [{PADDLE_ENVIRONMENT:'typo'},{APP_ORIGIN:live.APP_ORIGIN},{PADDLE_SANDBOX_CLIENT_TOKEN:'live_example'},
    {PADDLE_WEBHOOK_SECRET:'live-secret'},{PADDLE_SANDBOX_WEBHOOK_SECRET:''},{CLERK_PUBLISHABLE_KEY:'pk_live_example'},
    {PADDLE_SANDBOX_PRICE_REPORT:env.PADDLE_SANDBOX_PRICE_YEARLY},{PADDLE_SANDBOX_PRICE_MONTHLY:liveOrder.items[0].priceId}]){
    const bad={...env,...change};
    assert.deepEqual(await config(bad),{enabled:false});
  }
  const order=await (await post(env,{plan:'monthly'})).json();
  assert.equal(order.items[0].priceId,env.PADDLE_SANDBOX_PRICE_MONTHLY);
  const msg=paid(order,'month');
  assert.equal((await send(env,msg)).status,401);
  const options={secret:'sandbox-only'};
  await send(env,event('subscription.created',{id:msg.data.subscription_id,status:'active'}),options);
  await send(env,msg,options);
  assert.equal((await access(env)).active,true);
  assert.equal((await access({...live,DB:env.DB})).active,false);
});

test('declines never grant access and only a captured renewal extends the paid period',async()=>{
  const env=envForTest(), order=await (await post(env,{plan:'yearly'})).json();
  const first=paid(order,'year'),id=first.data.subscription_id;
  await send(env,event('subscription.created',{id,status:'active'}));
  await send(env,event('transaction.payment_failed',{...first.data,status:'past_due'}));
  assert.equal((await access(env)).active,false);
  await send(env,first);
  const renewal=paid(order,'year');
  renewal.data.subscription_id=id;
  renewal.data.billing_period={starts_at:iso(300),ends_at:iso(600)};
  const later=createApp({now:()=>timestamp+301,authenticateUser:async()=>'user_Alice'});
  const renewed=async()=> (await (await later.fetch(request('/api/billing/paddle/access'),env)).json()).active;
  assert.equal(await renewed(),false);
  await send(env,renewal);
  assert.equal(await renewed(),true);
  await send(env,event('subscription.updated',{id,status:'past_due'},1));
  assert.equal(await renewed(),false);
});

const printReport=(env,reportId,mode='full',user)=>app.fetch(request('/api/reports/'+reportId+'/print?mode='+mode,'GET',undefined,user),env);
test('paid print renders only the owned, purchased report and rechecks refunds on each request',async()=>{
  const env=envForTest(),reportId=await save(env),other=await save(env);
  assert.equal((await printReport(env,reportId)).status,402);
  const order=await (await post(env,{plan:'report',reportId})).json();
  const msg=paid(order);
  await send(env,msg);
  const response=await printReport(env,reportId);
  assert.equal(response.status,200);
  assert.match(response.headers.get('Cache-Control'),/private, no-store/);
  const doc=await response.json();
  assert.match(doc.summary,/data-report-chart/);
  assert.equal(doc.detail.match(/class="export-area-page"/g).length,6);
  assert.equal(doc.detail.match(/class="export-answer-list"/g).length,6);
  assert.match(doc.detail,/Your four-week action plan/);
  const short=(await (await printReport(env,reportId,'consolidated')).json()).detail;
  assert.match(short,/Your four-week action plan/);
  assert.doesNotMatch(short,/class="export-area-page"/);
  assert.equal((await printReport(env,reportId,'unknown')).status,400);
  assert.equal((await printReport(env,other)).status,402);
  assert.equal((await printReport(env,reportId,'full','user_Bob')).status,404);
  await send(env,event('adjustment.created',{transaction_id:msg.data.id,action:'refund',type:'full',status:'approved'}));
  assert.equal((await printReport(env,reportId)).status,402);
  assert.equal((await app.fetch(request('/api/reports/'+reportId+'/export'),env)).status,200);
});

test('private launch only accepts the named tester, exact discount ID, single report and verified zero total',async()=>{
  const env={...envForTest(),PADDLE_LAUNCH_USER_ID:'user_Alice',PADDLE_LAUNCH_TEST_ONLY:'true',PADDLE_LAUNCH_DISCOUNT_ID:key('dsc')};
  const config=await (await app.fetch(request('/api/config'),env)).json();
  assert.equal(config.paddle.enabled,false);
  assert.equal(config.paddle.launchTest,true);
  assert.doesNotMatch(JSON.stringify(config),/dsc_|user_Alice|synthetic-only/);
  const reportId=await save(env);
  assert.equal((await post(env,{plan:'monthly'})).status,403);
  assert.equal((await post(env,{plan:'report',reportId},'user_Bob')).status,403);
  const order=await (await post(env,{plan:'report',reportId})).json();
  assert.equal(order.discountId,env.PADDLE_LAUNCH_DISCOUNT_ID);
  const msg=paid(order);
  msg.data.details.totals={grand_total:'0',total:'0',subtotal:'85',discount:'85'};
  msg.data.payments=[];
  msg.data.discount_id=key('dsc');
  await send(env,msg);
  assert.equal((await printReport(env,reportId)).status,402);
  msg.data.discount_id=order.discountId;
  for(const patch of [{discount:'84'},{subtotal:'0',discount:'0'},{total:'1'},{grand_total:'1'}]){
    const changed=structuredClone(msg);
    Object.assign(changed.data.details.totals,patch);
    await send(env,changed);
    assert.equal((await printReport(env,reportId)).status,402);
  }
  await send(env,msg,{secret:'wrong'});
  assert.equal((await printReport(env,reportId)).status,402);
  await send(env,msg);
  assert.equal((await printReport(env,reportId)).status,200);
  assert.equal((await post(env,{plan:'report',reportId})).status,409);
});

test('public production checkout needs a real capture even with the prior launch discount',async()=>{
 const env=envForTest(),reportId=await save(env);
 const config=await (await app.fetch(request('/api/config'),env)).json();
 assert.deepEqual(config.paddle,{enabled:true,environment:'live',origin:env.APP_ORIGIN});
 const order=await (await post(env,{plan:'report',reportId})).json();
 assert.equal(order.discountId,undefined);
 const free=paid(order);
 free.data.details.totals={grand_total:'0',total:'0',discount:'85',subtotal:'85'};
 free.data.discount_id=key('dsc');
 free.data.payments=[];
 await send(env,free);
 assert.equal((await printReport(env,reportId)).status,402);
 const msg=paid(order);
 await send(env,msg);
 assert.equal((await printReport(env,reportId)).status,200);
});

test('interactive report view verifies the owner, language and receipt before rendering and after refund',async()=>{
 const env=envForTest(),id=await save(env),other=await save(env);
 const view=(reportId,lang='en',user)=>app.fetch(request('/api/reports/'+reportId+'/view?lang='+lang,'GET',undefined,user),env);
 assert.deepEqual(await (await view(id)).json(),{active:false});
 assert.equal((await view(id,'invalid')).status,400);
 const order=await (await post(env,{plan:'report',reportId:id})).json();
 const msg=paid(order);
 await send(env,msg);
 const response=await view(id);
 assert.match(response.headers.get('Cache-Control'),/private, no-store/);
 const result=await response.json();
 assert.equal(result.active,true);
 assert.match(result.html,/data-consolidated-report/);
 assert.match((await (await view(id,'hi')).json()).html,/data-report-language="hi"/);
 assert.equal((await view(id,'en','user_Bob')).status,404);
 assert.deepEqual(await (await view(other)).json(),{active:false});
 await send(env,event('adjustment.created',{transaction_id:msg.data.id,action:'refund',type:'full',status:'approved'}));
 assert.deepEqual(await (await view(id)).json(),{active:false});
});

for (const currency of ['USD','INR']) {
  test(currency+' rejects a replay of the retired free subscription test and honors paid cancellations',async()=>{
    const {digest}=await import('../../worker/security.mjs');
    const discount=key('dsc');
    // A stale deployment setting must never reactivate the old exception.
    const env={...envForTest(),PADDLE_SUB_TEST_END:String((timestamp+3600)*1000),
      PADDLE_SUB_TEST_DIGEST:await digest(JSON.stringify(['user_Alice','monthly',discount]))};
    const order=await (await post(env,{plan:'monthly'})).json();
    assert.equal(order.discountId,undefined);
    const payment=currency==='INR'?inrPayment(order,'month'):paid(order,'month');
    const id=payment.data.subscription_id;
    const free=structuredClone(payment);
    const amount=currency==='INR'?'15588':'169';
    Object.assign(free.data,{id:key('txn'),origin:'web',payments:[],discount_id:discount});
    free.event_id=key('evt');
    free.data.details.totals={grand_total:'0',total:'0',subtotal:amount,discount:amount,currency_code:currency,credit:'0'};
    free.data.details.line_items=[{price_id:order.items[0].priceId,totals:{total:'0',discount:amount}}];
    await send(env,event('subscription.created',{id,status:'active'},-1));
    await send(env,free);
    assert.equal((await access(env)).active,false);
    await send(env,payment);
    assert.deepEqual(await access(env),{active:true,plan:'monthly',validUntil:timestamp+300});
    await send(env,event('subscription.updated',{id,status:'active',scheduled_change:{action:'cancel'}},1));
    assert.equal((await access(env)).active,true);
    await send(env,event('subscription.canceled',{id,status:'canceled'},2));
    await send(env,free);
    assert.equal((await access(env)).active,false);
  });
}

const listPage=async(env,path='history',user)=> (await app.fetch(request('/api/reports'+(path?'/'+path:''),'GET',undefined,user),env)).json();
test('the report list follows the same grants as view and print, preserving a purchase after cancellation',async()=>{
 const env=envForTest(),id=await save(env),other=await save(env);
 const statuses=async()=>Object.fromEntries((await listPage(env)).reports.map(r=>[r.id,r.access]));
 assert.deepEqual(await statuses(),{[id]:'locked',[other]:'locked'});
 const one=paid(await (await post(env,{plan:'report',reportId:id})).json());
 await send(env,one);
 assert.deepEqual(await statuses(),{[id]:'purchased',[other]:'locked'});
 const meta=await listPage(env,'');
 assert.equal(meta.reports.find(r=>r.id===id).access,'purchased');
 assert.doesNotMatch(JSON.stringify(meta),/answers|transaction_id|checkout_id|html/);
 const monthly=paid(await (await post(env,{plan:'monthly'})).json(),'month');
 await send(env,event('subscription.created',{id:monthly.data.subscription_id,status:'active'},-3));
 await send(env,monthly);
 assert.deepEqual(await statuses(),{[id]:'purchased',[other]:'subscription'});
 assert.equal((await listPage(env)).subscription,true);
 assert.deepEqual((await listPage(env,'history','user_Bob')).reports,[]);
 await send(env,event('subscription.canceled',{id:monthly.data.subscription_id,status:'canceled'}));
 assert.deepEqual(await statuses(),{[id]:'purchased',[other]:'locked'});
 await send(env,event('adjustment.created',{transaction_id:one.data.id,action:'refund',type:'full',status:'approved'}));
 assert.deepEqual(await statuses(),{[id]:'locked',[other]:'locked'});
});

test('owner-only report test coexists with public checkout, binds the order and requires a signed matching zero receipt',async()=>{
 const env=envForTest(),id=await save(env),other=await save(env);
 const otherId=(await (await app.fetch(request('/api/reports','POST',{
  clientId:crypto.randomUUID(),version:'innerly-workbook-v2',language:'en',answers:Array(36).fill(1),
  assessedAt:iso(-240),consent:CONSENT_VERSION},'user_Bob'),env)).json()).id;
 const body={plan:'report',reportId:id,testReport:true};
 const oldOrder=await (await post(env,{plan:'report',reportId:id})).json();
 assert.equal((await post(env,body)).status,403);
 Object.assign(env,{PADDLE_REPORT_TEST_ENABLED:'true',PADDLE_REPORT_TEST_USER_ID:'user_Alice',PADDLE_REPORT_TEST_DISCOUNT_ID:key('dsc')});
 const config=await (await app.fetch(request('/api/config'),env)).json();
 assert.deepEqual(config.paddle,{enabled:true,environment:'live',origin:env.APP_ORIGIN});
 assert.equal((await listPage(env)).reportTester,true);
 assert.equal((await listPage(env,'history','user_Bob')).reportTester,undefined);
 assert.equal((await post(env,{...body,reportId:otherId})).status,404);
 assert.equal((await post(env,{...body,reportId:otherId},'user_Bob')).status,403);
 const publicOrder=await (await post(env,{plan:'report',reportId:otherId},'user_Bob')).json();
 assert.equal(publicOrder.discountId,undefined);
 const order=await (await post(env,body)).json();
 assert.equal(order.discountId,env.PADDLE_REPORT_TEST_DISCOUNT_ID);
 assert.deepEqual(Object.keys(order.customData),['checkout_id']);
 const zero=o=>{
  const message=paid(o);
  message.data.payments=[];message.data.discount_id=order.discountId;
  message.data.details.totals={grand_total:'0',total:'0',discount:'100',subtotal:'100',credit:'0'};
  return message;
 };
 await send(env,zero(oldOrder));await send(env,zero(publicOrder));
 const msg=zero(order);
 await send(env,msg,{secret:'wrong'});
 for(const change of [d=>d.discount_id=key('dsc'),d=>d.details.totals.credit='1',d=>d.details.totals.total='5',d=>d.payments=[{status:'captured',amount:'1'}]]){
  const changed=structuredClone(msg);change(changed.data);await send(env,changed);
 }
 assert.equal((await access(env,id)).active,false);
 assert.equal((await access(env,otherId,'user_Bob')).active,false);
 await send(env,msg);await send(env,msg);
 env.PADDLE_REPORT_TEST_ENABLED='false';
 assert.equal((await post(env,{...body,reportId:other})).status,403);
 assert.equal((await access(env,id)).active,true);
 assert.equal((await access(env,other)).active,false);
 assert.equal((await printReport(env,id)).status,200);
 for(let i=0;i<2;i++){
  const view=await (await app.fetch(request('/api/reports/'+id+'/view'),env)).json();
  assert.equal(view.active,true);assert.match(view.html,/data-consolidated-report/);
 }
 assert.equal((await post(env,{plan:'report',reportId:id})).status,409);
 await send(env,event('adjustment.created',{transaction_id:msg.data.id,action:'refund',type:'full',status:'approved'}));
 assert.equal((await access(env,id)).active,false);
});

test('private report testing refuses client discounts, subscriptions and silent price changes',async()=>{
 const env={...envForTest(),PADDLE_REPORT_TEST_ENABLED:'true',PADDLE_REPORT_TEST_USER_ID:'user_Alice',PADDLE_REPORT_TEST_DISCOUNT_ID:key('dsc')};
 const id=await save(env),body={plan:'report',reportId:id,testReport:true};
 assert.equal((await post(env,{...body,discountId:env.PADDLE_REPORT_TEST_DISCOUNT_ID})).status,400);
 assert.equal((await post(env,{plan:'monthly',testReport:true})).status,403);
 assert.equal((await post(env,{plan:'report',reportId:id})).status,409);
});

test('the selected tester cannot accidentally start a paid one-report order without the discount binding', async()=>{
 const env={...envForTest(),PADDLE_REPORT_TEST_ENABLED:'true',PADDLE_REPORT_TEST_USER_ID:'user_Alice'};
 const reportId=await save(env);
 const me=async user=>(await app.fetch(request('/api/me','GET',undefined,user),env)).json();
 assert.equal((await me('user_Alice')).reportTestPending,true);
 assert.equal((await me('user_Bob')).reportTestPending,undefined);
 assert.equal((await post(env,{plan:'report',reportId})).status,503);
 assert.equal((await post(env,{plan:'report',reportId,testReport:true})).status,503);
 assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM paddle_checkouts').get().n,0);
 assert.equal((await post(env,{plan:'monthly'})).status,201);
});
