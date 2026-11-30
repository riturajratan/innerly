const COUNTS=[24,25,29];
const INTERVAL_MS=5000;
const listeners=new Set();
let index=0,timer;

export const INITIAL_ACTIVITY_EXAMPLE=COUNTS[0];

export function subscribeActivityExample(listener){
 listeners.add(listener);
 listener(COUNTS[index]);
 if(!timer)timer=setInterval(()=>{
  if(document.hidden||document.body.classList.contains('mh-in-checkin'))return;
  index=(index+1)%COUNTS.length;
  for(const update of listeners)update(COUNTS[index]);
 },INTERVAL_MS);

 return ()=>{
  listeners.delete(listener);
  if(listeners.size)return;
  clearInterval(timer);
  timer=undefined;
  index=0;
 };
}
