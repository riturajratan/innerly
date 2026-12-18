import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mindMomentMarkup, mindTopicCopy} from '../dist/mind-topic-explorer.mjs';
import {thoughtLettering} from '../dist/thought-lettering.mjs';
import {thoughtTopics} from '../dist/thought-waves-view.mjs';
import {languages} from '../dist/languages.mjs';

test('each thought has a distinct illustrated word across its three examples',()=>{
 const words = new Set();
 for(const {key} of thoughtTopics){
  const art = thoughtLettering(key);
  const word = art.match(/role="img" aria-label="([a-z]+)"/i)?.[1];
  assert.ok(word,key);
  assert.match(art,/type="button" class="tw-replay"/);
  assert.doesNotMatch(art,/undefined|NaN|<image|<script/);
  words.add(word);
  mindTopicCopy[key].moments.forEach((row,index)=>{
   const scene=mindMomentMarkup(key,index,'en');
   assert.ok(scene.includes(art));
   for(const field of [2,4,6]) assert.ok(scene.includes(row[field]),row[field]);
  });
 }
 assert.equal(words.size,thoughtTopics.length);
 assert.equal(thoughtLettering('unknown'),'');
});

test('translated examples keep their existing illustrations and local prompts',()=>{
 for(const {code} of languages){
  if(code==='en')continue;
  const scene=mindMomentMarkup('relationships',0,code);
  assert.match(scene,/in-conversation/);
  assert.doesNotMatch(scene,/thought-word|tw-replay|undefined/);
 }
});
