// Playback timing is independent of report data: only the caller edits sample answers.
export function createHomeReportDemo({step,onMode=()=>{},canRun=()=>true,autoplay=true,now=()=>Date.now(),setTimer=setTimeout,clearTimer=clearTimeout,interval=4000,idleDelay=5000,initialDelay=2000}){
 let enabled=autoplay,disposed=false,timer,mode,deadline=now()+initialDelay;
 const notify=(next,delay=0)=>{mode=next;onMode(next,delay);};
 const clear=()=>{if(timer!==undefined)clearTimer(timer);timer=undefined;};
 function schedule(delay){clear();if(!disposed&&enabled)timer=setTimer(tick,delay);}
 function tick(){
  timer=undefined;if(disposed||!enabled)return;
  if(!canRun()){if(mode!=='waiting')notify('waiting');schedule(1000);return;}
  if(now()<deadline){schedule(deadline-now());return;}
  notify('auto',interval);step();deadline=now()+interval;schedule(interval);
 }
 function interact(){
  if(disposed||!enabled)return;
  deadline=now()+idleDelay;notify('interacting',idleDelay);schedule(idleDelay);
 }
 function pause(){if(disposed)return;enabled=false;clear();notify('paused');}
 function play(){if(disposed)return;enabled=true;deadline=now()+initialDelay;notify('auto',initialDelay);schedule(initialDelay);}
 function refresh(){if(disposed||!enabled)return;schedule(Math.max(20,Math.min(1000,deadline-now())));}
 function destroy(){disposed=true;clear();}
 notify(enabled?'auto':'paused',enabled?initialDelay:0);
 if(enabled)schedule(initialDelay);
 return {interact,pause,play,refresh,destroy,get mode(){return mode;}};
}
