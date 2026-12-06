import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {applySiteTheme} from '../scripts/render-site-theme.mjs';

test('theme injection is repeatable and preserves page content, metadata and application scripts',()=>{
 const source='<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>Privacy</title><link rel="canonical" href="https://example.test/privacy"><link rel="stylesheet" href="legal.css"></head><body><main>Private answers</main><script type="module" src="app.mjs"></script></body></html>';
 const html=applySiteTheme(source);
 assert.equal(applySiteTheme(html),html);
 assert.match(html,/<html lang="hi" data-site-theme="sage">/);
 assert.match(html,/<title>Privacy<\/title>/);
 assert.match(html,/<link rel="canonical" href="https:\/\/example.test\/privacy">/);
 assert.match(html,/<main>Private answers<\/main>/);
 assert.match(html,/<script type="module" src="app.mjs"><\/script>/);
 assert.ok(html.indexOf('charset=')<html.indexOf('site-theme.js'));
 assert.ok(html.indexOf('site-theme.js')<html.indexOf('legal.css'));
 assert.ok(html.indexOf('legal.css')<html.indexOf('site-theme.css'));
});

test('every generated HTML entry has the shared theme exactly once',async()=>{
 const directory=new URL('../dist/',import.meta.url),files=(await readdir(directory)).filter(name=>name.endsWith('.html'));
 for(const required of ['index.html','faq.html','privacy.html','terms.html','report-preview.html','report-demo.html','cloud-account.html'])assert.ok(files.includes(required));
 for(const file of files){
  const html=await readFile(new URL(file,directory),'utf8');
  assert.equal((html.match(/src="site-theme\.js\?v=2"/g)||[]).length,1,file);
  assert.equal((html.match(/href="site-theme\.css\?v=12"/g)||[]).length,1,file);
  assert.match(html,/data-site-theme="sage"/,file);
  if(file==='report-preview.html')assert.ok(html.indexOf('class="public-footer kym-footer"')>html.indexOf('</main>'),'the site footer stays outside the report inspector');
  assert.doesNotMatch(html,/home-palette\.(?:js|css)/,file);
 }
});
