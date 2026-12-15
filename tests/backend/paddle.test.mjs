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
    await send(env,msg);
    assert.equal((await access(env)).active,false);
    const active=event('subscription.created',{id,status:'active',scheduled_change:{action:'cancel'}},-1);
    await send(env,active);
    assert.deepEqual(await access(env),{active:true,plan,validUntil:timestamp+300});
    assert.equal((await access(env,'','user_Bob')).active,false);
    const expiredApp=createApp({now:()=>timestamp+301,authenticateUser:async()=>'user_Alice'});
    assert.equal((await (await expiredApp.fetch(request('/api/billing/paddle/access'),env)).json()).active,false);
    await send(env,event('subscription.canceled',{id,status:'canceled'}));
    await send(env,active);
    assert.equal((await access(env)).active,false);
  });
}
