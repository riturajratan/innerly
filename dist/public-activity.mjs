const REFRESH_MS=30_000;
const listeners=new Set();
let stats=null,checkedAt=0,request=null,timer=null;

function count(value){
 return Number.isSafeInteger(value)&&value>=0?value:null;
}

function refresh(){
 if(document.hidden||document.body.classList.contains('mh-in-checkin')||request||Date.now()-checkedAt<REFRESH_MS)return;
 checkedAt=Date.now();
 request=fetch('/api/checkin-stats',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)})
  .then(async response=>{
   if(!response.ok)return null;
   const data=await response.json();
   return {completed:count(data?.completed),active:count(data?.active),positiveFeedback:count(data?.positiveFeedback)};
  })
  .catch(()=>null)
  .then(result=>{
   stats=result;
   for(const listener of listeners)listener(stats);
  })
  .finally(()=>request=null);
}

export function subscribePublicActivity(listener){
 listeners.add(listener);
 listener(Date.now()-checkedAt<REFRESH_MS?stats:null);
 if(!timer){
  timer=setInterval(refresh,REFRESH_MS);
  document.addEventListener('visibilitychange',refresh);
 }
 refresh();
 return ()=>{
  listeners.delete(listener);
  if(listeners.size)return;
  clearInterval(timer);
  timer=null;
  document.removeEventListener('visibilitychange',refresh);
 };
}
