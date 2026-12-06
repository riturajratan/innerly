import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHomeReportDemo} from '../dist/home-report-demo.mjs';
function fixture(){
 let time=0,next=0,visible=true,steps=0;
 const timers=new Map(),modes=[];
 const demo=createHomeReportDemo({step:()=>steps++,onMode:mode=>modes.push(mode),canRun:()=>visible,now:()=>time,setTimer:(callback,delay)=>{const id=++next;timers.set(id,{callback,at:time+delay});return id;},clearTimer:id=>timers.delete(id)});
 function advance(ms){const target=time+ms;while(true){const due=[...timers].sort((a,b)=>a[1].at-b[1].at).find(([,task])=>task.at<=target);if(!due)break;time=due[1].at;timers.delete(due[0]);due[1].callback();}time=target;}
 return {demo,advance,set visible(value){visible=value;},get steps(){return steps;},get timers(){return timers.size;},modes};
}
test('automatic sample playback waits for visibility and advances at a readable pace',()=>{
 const f=fixture();f.visible=false;f.advance(10000);assert.equal(f.steps,0);
 f.visible=true;f.demo.refresh();f.advance(20);assert.equal(f.steps,1);
 f.advance(3999);assert.equal(f.steps,1);f.advance(1);assert.equal(f.steps,2);
});
test('every user interaction pauses playback for five seconds then automatically resumes',()=>{
 const f=fixture();f.advance(2000);assert.equal(f.steps,1);
 f.demo.interact();assert.equal(f.demo.mode,'interacting');
 f.advance(3000);f.demo.interact();f.advance(4999);assert.equal(f.steps,1);
 f.advance(1);assert.equal(f.steps,2);assert.equal(f.demo.mode,'auto');
 f.advance(4000);assert.equal(f.steps,3);
});
test('an explicit pause stays paused until Play and cleanup cancels future changes',()=>{
 const f=fixture();f.demo.pause();f.demo.interact();f.advance(30000);
 assert.equal(f.steps,0);assert.equal(f.demo.mode,'paused');assert.equal(f.timers,0);
 f.demo.play();f.advance(2000);assert.equal(f.steps,1);
 f.demo.destroy();f.advance(30000);assert.equal(f.steps,1);assert.equal(f.timers,0);
 f.demo.play();f.demo.interact();assert.equal(f.timers,0);
});
test('hidden or motion-paused playback cannot overwrite a sample answer after an idle timeout',()=>{
 const f=fixture();f.demo.interact();f.visible=false;f.advance(15000);assert.equal(f.steps,0);
 f.visible=true;f.demo.refresh();f.advance(20);assert.equal(f.steps,1);
});
