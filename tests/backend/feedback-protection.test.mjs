import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../../worker/app.mjs';
import {feedbackEnvironment,verifyFixture} from './feedback-fixture.mjs';
import {request,timestamp} from './helpers.mjs';

const sample = {
  id:'note_example_001', name:'Example', email:'reader@example.com',
  message:'A helpful suggestion.', kind:'idea', testimonialConsent:false,
  turnstileToken:'fixture-token', website:'',
};

function setup(fetcher=verifyFixture) {
  const env=feedbackEnvironment();
  let time=timestamp;
  const app=createApp({fetcher,now:()=>time});
  const send=(fields={},ip='192.0.2.1',photo=false)=>{
    const value={...sample,...fields};
    let req;
    if(photo){
      const body=new FormData();
      for(const [key,val] of Object.entries(value))body.set(key,String(val));
      body.set('photo',new File([Uint8Array.of(137,80,78,71,13,10,26,10,0,0,0,0)],'test.png'));
      req=new Request(env.APP_ORIGIN+'/api/feedback',{method:'POST',body,headers:{Origin:env.APP_ORIGIN}});
    }else req=request('/api/feedback','POST',value);
    req.headers.set('CF-Connecting-IP',ip);
    return app.fetch(req,env);
  };
  const count=table=>env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM '+table).get().n;
  return {env,app,send,count,advance:seconds=>{time+=seconds;}};
}

test('only a configured public key is disclosed, test credentials fail closed on public sites',async()=>{
  const {env,app,send}=setup();
  const config=async()=> (await app.fetch(request('/api/config'),env)).json();
  assert.equal((await config()).feedbackSiteKey,env.TURNSTILE_SITE_KEY);
  assert.ok(!JSON.stringify(await config()).includes(env.TURNSTILE_SECRET_KEY));
  for(const key of ['', '1x0000000000000000000000000000000AA']){
    env.TURNSTILE_SECRET_KEY=key;
    assert.equal((await config()).feedbackSiteKey,null);
    assert.equal((await send()).status,503);
  }
});

test('honeypot, invalid tokens and failed verification cannot save, upload, or notify',async()=>{
  let calls=0,uploads=0;
  const {env,send,count}=setup(async(url,opts)=>{
    calls++;
    assert.equal(url,'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    assert.equal(opts.redirect,'manual');
    assert.equal(opts.method,'POST');
    assert.deepEqual(Object.fromEntries(opts.body),{secret:'fixture-secret',response:'fixture-token'});
    return Response.json({success:false,'error-codes':['timeout-or-duplicate']});
  });
  env.FEEDBACK_MEDIA={put:async()=>{uploads++;}};
  env.SLACK_SIGNUP_WEBHOOK_URL='https://hooks.slack.com/services/TEST/TEST/TEST';
  assert.equal((await send({website:'spam'})).status,400);
  assert.equal((await send({website:'spam'},undefined,true)).status,400);
  assert.equal((await send({turnstileToken:undefined})).status,403);
  assert.equal((await send({turnstileToken:'x'.repeat(2049)})).status,403);
  assert.equal(calls,0);
  assert.equal((await send({},undefined,true)).status,403);
  assert.equal(calls,1);
  assert.equal(uploads,0);
  assert.equal(count('feedback'),0);
  assert.equal(count('feedback_guard'),0);
});

test('wrong origin host, unrelated action, malformed result or provider outages fail closed',async()=>{
  const valid={success:true,hostname:'knowyourmind.ai',action:'feedback'};
  for(const [reply,status] of [
    [()=>Response.json({...valid,hostname:'other.example'}),403],
    [()=>Response.json({...valid,action:'login'}),403],
    [()=>Response.json({...valid,success:'true'}),403],
    [()=>new Response('broken'),503],
    [()=>Response.json(valid,{status:503}),503],
    [()=>{throw new Error('timeout');},503],
  ]){
    const {send,count}=setup(reply);
    assert.equal((await send()).status,status);
    assert.equal(count('feedback'),0);
  }
});

test('normalized duplicates share a 24-hour window by email or IP and simultaneous writes save once',async()=>{
  const {env,app,advance,send,count}=setup();
  const first=await Promise.all([send(),send({id:'another_note_123'})]);
  assert.deepEqual(first.map(r=>r.status).sort(),[201,409]);
  const changed={id:'changed_note_123',message:'Ａ  helpful\n SUGGESTION.\u200b'};
  assert.equal((await send({...changed,email:'READER@example.com'},'192.0.2.2')).status,409);
  assert.equal((await send({...changed,email:'other@example.com'})).status,409);
  assert.equal((await send({...changed,email:'other@example.com'},'192.0.2.2')).status,201);
  const guards=JSON.stringify(env.DB.sqlite.prepare('SELECT * FROM feedback_guard').all());
  for(const value of ['192.0.2.1',sample.email,sample.message,sample.turnstileToken])assert.ok(!guards.includes(value));
  advance(86400);
  await app.scheduled({},env);
  assert.equal(count('feedback_guard'),0);
  assert.equal(count('rate_limits'),0);
  assert.equal(count('feedback'),2);
  assert.equal((await send({id:'new_day_note'})).status,201);
});

test('rolling daily quota counts saved messages once, with accurate wait and recovery',async()=>{
  const {send,count,advance}=setup();
  for(let i=0;i<20;i++){
    const note={id:'message_'+i,message:sample.message+i};
    assert.equal((await send(note)).status,201);
    if(i===0)assert.equal((await send(note)).status,201);
    advance(60);
  }
  const response=await send();
  assert.equal(response.status,429);
  assert.equal((await response.json()).error,'feedback_daily_limit');
  assert.equal(response.headers.get('Retry-After'),String(86400-1200));
  assert.equal(count('feedback'),20);
  advance(86400-1200);
  assert.equal((await send()).status,201);
});

test('photo storage failures release reservations, retries do not overwrite photos',async()=>{
  const {env,send,count}=setup();
  let puts=0;
  env.FEEDBACK_MEDIA={put:async()=>{if(++puts===1)throw new Error('offline');},delete:async()=>{}};
  const photo=()=>send({},undefined,true);
  assert.equal((await photo()).status,500);
  assert.equal(count('feedback_guard'),0);
  assert.equal((await photo()).status,201);
  assert.equal((await photo()).status,201);
  assert.equal(puts,2);
  assert.equal(count('feedback_guard'),1);
  assert.equal(count('feedback'),1);
});
