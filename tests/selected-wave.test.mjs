import {test} from 'node:test';
import assert from 'node:assert/strict';
import {thoughtWaveRoute} from '../dist/planning.mjs';
import {thoughtTopics} from '../dist/thought-waves-view.mjs';
test('each thought chip has an exact incoming or outgoing branch and skull ring',()=>{
 assert.equal(thoughtTopics.length,10);
 for(const topic of thoughtTopics){
  const route=thoughtWaveRoute(topic.strand);assert.ok(route,topic.key);
  assert.equal(route.kind,topic.strand<6?'incoming':'outgoing');
  assert.equal(route.index,topic.strand<6?topic.strand:topic.strand-6);
  assert.equal(route.radius,[29,52,76,101][route.index%4]);
 }
 for(const invalid of [-1,15,1.5,NaN,undefined])assert.equal(thoughtWaveRoute(invalid),null);
});
