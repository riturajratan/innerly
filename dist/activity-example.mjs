const COUNTS=[25,29,30,35,39,42,45,49,52,55];
const INTERVAL_MS=5000;
const listeners=new Set();
let index=0,timer;

export const INITIAL_ACTIVITY_EXAMPLE=COUNTS[0];

export function subscribeActivityExample(listener){
 listeners.add(listener);
 listener(COUNTS[index]);
 if(!timer&&index<COUNTS.length-1)timer=setInterval(()=>{
  if(document.hidden||document.body.classList.contains('mh-in-checkin'))return;
  index++;
  for(const update of listeners)update(COUNTS[index]);
  if(index===COUNTS.length-1){clearInterval(timer);timer=undefined;}
 },INTERVAL_MS);

 return ()=>{
  listeners.delete(listener);
  if(listeners.size)return;
  clearInterval(timer);
  timer=undefined;
  index=0;
 };
}
