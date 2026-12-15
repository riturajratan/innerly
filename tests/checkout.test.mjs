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
