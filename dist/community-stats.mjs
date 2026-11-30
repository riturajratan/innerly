import {demoActiveCount,demoCommunityTotals,demoInterval} from './activity-demo.mjs';
import {activityCopy,activitySampleNote} from './activity-copy.mjs?v=3';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {ANALYTICS_CHOICE} from './analytics.mjs?v=languages-1';

const MINUTE=60_000;
let token=null, lastPulse=0;

export function pulseCheckinActivity(){
 if(document.hidden||location.origin!=='https://knowyourmind.ai')return;
 try{
  const now=Date.now();
  if(localStorage.getItem(ANALYTICS_CHOICE)!=='yes'||now-lastPulse<MINUTE)return;
  // Expire the browser's random value across inactive stretches too.
  if(!token||now-lastPulse>=5*MINUTE)token=crypto.randomUUID().replaceAll('-','');
  lastPulse=now;
  fetch('/api/metrics/checkin/presence',{
   method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
   headers:{'X-Checkin-Presence':token},
  }).catch(()=>{});
 }catch{}
}

export function mountCommunityStats(root,language){
 const section=root.querySelector('[data-community-stats]');
 if(!section)return ()=>{};
 const active=section.querySelector('[data-total-active]');
 const format=new Intl.NumberFormat(language);
 function update(){if(!document.hidden)active.textContent=format.format(demoActiveCount());}
 const timer=setInterval(update,demoInterval);
 document.addEventListener('visibilitychange',update);
 update();
 return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update);};
}

export function communityStatsMarkup(language){
 const c=secondaryCopy(language);
 const format=new Intl.NumberFormat(language);
 return `<section class="in-community-stats" data-community-stats data-nosnippet aria-describedby="kym-activity-context">
 <ul><li><strong data-total-completed>${format.format(demoCommunityTotals.completed)}</strong><span>${c.complete}</span></li>
 <li><strong data-total-active>${format.format(demoActiveCount(0))}</strong><span>${activityCopy(language)[2]}</span></li>
 <li><strong data-total-positive>${format.format(demoCommunityTotals.positiveFeedback)}</strong><span>${activityCopy(language)[0]}</span></li></ul>
 <p id="kym-activity-context" class="in-community-note">${activitySampleNote(language)}</p>
 </section>`;
}
