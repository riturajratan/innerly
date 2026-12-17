import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseAppRoute,appRoutePath} from '../dist/app-routes.mjs';
import {authReturnUrl} from '../dist/clerk-config.mjs';
import {createApp} from '../worker/app.mjs';

test('app routes identify views and individual report IDs without embedding answers',()=>{
 for(const [path,route] of [['/',{view:'home'}],['/check-in',{view:'quiz'}],['/my-reports/',{view:'history'}],['/report/old-report_123',{view:'report',reportId:'old-report_123'}]]) assert.deepEqual(parseAppRoute(path),route);
 for(const path of ['/report/','/report/a/b','/report/%2F','/faq'])assert.equal(parseAppRoute(path),null);
 assert.equal(appRoutePath('report',{id:'old-report_123'}),'/report/old-report_123');
 assert.equal(appRoutePath('report',{id:'../bad'}),null);
 assert.equal(appRoutePath('quiz'),'/check-in');
});

test('direct app URLs serve the app shell with private search and cache headers',async()=>{
 const seen=[],app=createApp(),env={ASSETS:{fetch:async req=>{seen.push(new URL(req.url).pathname);return new Response('<html><head><title>Site</title></head><body>App</body></html>',{headers:{'Content-Type':'text/html'}});}}};
 for(const path of ['/check-in','/my-reports','/report/older-report']){
  const response=await app.fetch(new Request('https://knowyourmind.ai'+path+'?lang=hi'),env,{});
  assert.equal(response.status,200);assert.equal(seen.at(-1),'/');
  assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');
  assert.match(response.headers.get('Cache-Control'),/no-store/);
  assert.match(await response.text(),/<head><base href="\/">/);
 }
});

test('sign-in from a report route returns safely to the site root for state restoration',()=>{
 assert.equal(authReturnUrl('https://knowyourmind.ai/report/older-report?redirect=https://evil.example','hi'),'https://knowyourmind.ai/?lang=hi');
 assert.equal(authReturnUrl('https://knowyourmind.ai/check-in','en'),'https://knowyourmind.ai/?lang=en');
});
