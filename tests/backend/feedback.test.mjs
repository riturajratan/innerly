import {feedbackEnvironment as environment,verifyFixture} from './feedback-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../../worker/app.mjs';
import {request,timestamp} from './helpers.mjs';
const body={turnstileToken:'fixture-token',id:'feedback_test_123',name:'Example Reader',email:'reader@example.com',message:'I love the clear reflection report.',kind:'love',testimonialConsent:true};
test('guest feedback is saved once, records explicit consent and remains unpublished',async()=>{
 const env=environment(),app=createApp({now:()=>timestamp,fetcher:verifyFixture});
 const call=value=>app.fetch(request('/api/feedback','POST',value),env);
 assert.equal((await call(body)).status,201);assert.equal((await call(body)).status,201);
 const rows=env.DB.sqlite.prepare('SELECT * FROM feedback').all();assert.equal(rows.length,1);assert.equal(rows[0].message,body.message);assert.equal(rows[0].review_status,'new');assert.equal(rows[0].testimonial_consent,1);assert.equal(rows[0].consented_at,timestamp);
 assert.equal((await call({...body,message:'Changed content must not replace consent.'})).status,409);
 assert.equal((await app.fetch(request('/api/feedback','GET'),env)).status,401);
});
test('feedback rejects invalid consent, origin and excessive requests',async()=>{
 const env=environment(),app=createApp({now:()=>timestamp,fetcher:verifyFixture});
 const invalid=request('/api/feedback','POST',{...body,kind:'problem'});
 invalid.headers.set('CF-Connecting-IP','192.0.2.7');
 assert.equal((await app.fetch(invalid,env)).status,400);
 const cross=request('/api/feedback','POST',body);cross.headers.set('origin','https://other.example');assert.equal((await app.fetch(cross,env)).status,403);
 for(let i=0;i<5;i++)assert.equal((await app.fetch(request('/api/feedback','POST',{...body,id:`feedback_${i}_123`,message:body.message+i,testimonialConsent:false}),env)).status,201);
 assert.equal((await app.fetch(request('/api/feedback','POST',body),env)).status,429);
 const row=env.DB.sqlite.prepare('SELECT * FROM feedback LIMIT 1').get();assert.equal(row.testimonial_consent,0);assert.equal(row.consent_version,null);
 assert.throws(()=>env.DB.sqlite.prepare("UPDATE feedback SET review_status='approved'").run());
});

test('Slack failure preserves feedback, scheduled retry delivers once without mentions or email',async()=>{
 const env=environment();env.SLACK_SIGNUP_WEBHOOK_URL='https://hooks.slack.com/services/TEST/TEST/TEST';
 let time=timestamp,available=false,calls=0,payload;
 const app=createApp({now:()=>time,fetcher:async(url,options)=>{if(url.includes("siteverify"))return verifyFixture(url,options);calls++;payload=JSON.parse(options.body);return new Response(available?'ok':'unavailable',{status:available?200:503});}});
 const input={...body,name:'<!channel>',message:'<@U123> This is synthetic feedback with *formatting*.'};
 assert.equal((await app.fetch(request('/api/feedback','POST',input),env)).status,201);
 let row=env.DB.sqlite.prepare('SELECT * FROM feedback').get();assert.equal(row.slack_sent_at,null);assert.equal(row.slack_attempts,1);assert.equal(calls,1);
 assert.ok(!JSON.stringify(payload).includes(body.email));assert.equal(payload.blocks[2].text.type,'plain_text');assert.equal(payload.blocks[1].fields[1].type,'plain_text');
 await app.scheduled({},env);assert.equal(calls,1);
 available=true;time+=301;await app.scheduled({},env);
 row=env.DB.sqlite.prepare('SELECT * FROM feedback').get();assert.equal(row.slack_sent_at,time);assert.equal(calls,2);
 await app.fetch(request('/api/feedback','POST',input),env);await app.scheduled({},env);assert.equal(calls,2);
});
