import {INITIAL_ACTIVITY_EXAMPLE,subscribeActivityExample} from './activity-example.mjs';
import {activityCopy} from './activity-copy.mjs?v=5';
import {ANALYTICS_CHOICE} from './analytics.mjs?v=languages-1';

const MINUTE=60_000;
const CHECKIN_GOAL=1_000_000;
const EXAMPLE_POSITIVE_FEEDBACK=92_000_000_000;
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
 const active=section.querySelector('[data-activity-example]');
 const format=new Intl.NumberFormat(language);
 return subscribeActivityExample(count=>{active.textContent=format.format(count);});
}

export function communityStatsMarkup(language){
 const {goal,positiveFeedback,takingTest,testData}=activityCopy(language);
 const numbers=new Intl.NumberFormat(language);
 return `<section class="in-community-stats" data-community-stats data-nosnippet>
 <ul><li><strong data-checkin-goal>${numbers.format(CHECKIN_GOAL)}</strong><span>${goal}</span></li>
 <li><strong data-activity-example>${numbers.format(INITIAL_ACTIVITY_EXAMPLE)}</strong><span>${testData} · ${takingTest}</span></li>
 <li><strong data-feedback-example>${numbers.format(EXAMPLE_POSITIVE_FEEDBACK)}</strong><span>${testData} · ${positiveFeedback}</span></li></ul>
 </section>`;
}
