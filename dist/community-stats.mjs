import {subscribePublicActivity} from './public-activity.mjs?v=2';
import {activityCopy} from './activity-copy.mjs?v=5';
import {secondaryCopy} from './site-secondary-copy.mjs';
import {ANALYTICS_CHOICE} from './analytics.mjs?v=languages-1';

const MINUTE=60_000;
const CHECKIN_GOAL=1_000_000;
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
 const totals={
  active:section.querySelector('[data-total-active]'),
  positiveFeedback:section.querySelector('[data-total-positive]'),
 };
 const format=new Intl.NumberFormat(language);
 return subscribePublicActivity(stats=>{
  for(const [kind,element] of Object.entries(totals)){
   const value=stats?.[kind];
   element.textContent=value==null?'—':format.format(value);
  }
 });
}

export function communityStatsMarkup(language){
 const {recent}=secondaryCopy(language);
 const {goal,positiveFeedback}=activityCopy(language);
 const milestone=new Intl.NumberFormat(language).format(CHECKIN_GOAL);
 return `<section class="in-community-stats" data-community-stats data-nosnippet>
 <ul><li><strong data-checkin-goal>${milestone}</strong><span>${goal}</span></li>
 <li><strong data-total-active>—</strong><span>${recent}</span></li>
 <li><strong data-total-positive>—</strong><span>${positiveFeedback}</span></li></ul>
 </section>`;
}
