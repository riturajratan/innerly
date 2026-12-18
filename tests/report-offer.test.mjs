import {test} from 'node:test';
import assert from 'node:assert/strict';
import {purchaseOptions} from '../dist/report-purchase.mjs';
import {languages} from '../dist/languages.mjs';
import {conceptSampleReport,sampleProfiles} from '../dist/report-concept-view.mjs';
import {summaryMarkup} from '../dist/report-preview-gate.mjs';

test('Sprout follows the question already highlighted in the free summary',()=>{
 const report=conceptSampleReport(sampleProfiles.busy.answers);
 const [,glimpseSource,glimpseArea]=summaryMarkup(report).match(/data-glimpse-source="([^"]+)" data-glimpse-area="([^"]+)"/);
 const html=purchaseOptions(report.id,'en','view',report.createdAt,{glimpseSource,glimpseArea});
 assert.match(html,/<bdi>Q07<\/bdi> · Thinking patterns/);
 assert.equal(html.includes(report.id),false);
 assert.equal(html.includes(report.answers.join(',')),false);
 assert.deepEqual([...html.matchAll(/href="(\/checkout[^"]+)"/g)].map(m=>m[1]),[
  '/checkout?plan=report','/checkout?plan=monthly','/checkout?plan=yearly'
 ]);
});

test('an absent or invalid reference leaves a general invitation without a made-up question',()=>{
 for(const source of [undefined,'Q00','Q37','<script>']){
  const reference=source?{glimpseSource:source,glimpseArea:'invalid area'}:undefined;
  const html=purchaseOptions('private','en','view',undefined,reference);
  assert.doesNotMatch(html,/offer-source|invalid area|<script>|>Q\d\d<|Find this question/);
  assert.match(html,/data-discovery="0" aria-expanded="true"/);
 }
});

test('view and PDF offers include three scenes and the same prices in every language',()=>{
 for(const {code,dir} of languages)for(const intent of ['view','pdf']){
  const html=purchaseOptions('private',code,intent);
  assert.ok(html.includes(`class="report-offer" dir="${dir}"`),code);
  assert.doesNotMatch(html,/undefined|\[object Object\]/,code);
  assert.equal(html.match(/data-discovery=/g).length,3,code);
  assert.equal(html.match(/data-offer-art=/g).length,3,code);
  assert.deepEqual([...html.matchAll(/<bdi>(\$\d+)<\/bdi>/g)].map(m=>m[1]),['$1','$2','$19'],code);
 }
});
