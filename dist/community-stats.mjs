import {INITIAL_ACTIVITY_EXAMPLE,subscribeActivityExample} from './activity-example.mjs?v=upward-1';
import {activityCopy} from './activity-copy.mjs?v=7';
import {ANALYTICS_CHOICE} from './analytics.mjs?v=languages-1';

const MINUTE=60_000;
const CHECKIN_GOAL=1_000_000;
const EXAMPLE_POSITIVE_FEEDBACK=920_000;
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
 let previous=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 return subscribeActivityExample(count=>{
  active.textContent=format.format(count);
  if(previous!==null&&previous!==count&&!reduced.matches){
   active.getAnimations().forEach(animation=>animation.cancel());
   active.animate([{opacity:.25,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'ease-out'});
  }
  previous=count;
 });
}

const statIcon=kind=>{
 const paths={people:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m3 10v-3a6 6 0 0 0-3-5"/>',activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',feedback:'<path d="M21 11a8 8 0 0 1-8 8H7l-5 3 1.5-6A8 8 0 1 1 21 11Z"/><path d="m8 11 3 3 5-6"/>',arrow:'<path d="M5 17 18 4M5 4h13v13"/>'};
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[kind]}</svg>`;
};
export function communityStatsMarkup(language){
 const {goal,feedbackExample,activityExample}=activityCopy(language);
 const numbers=new Intl.NumberFormat(language),compact=new Intl.NumberFormat(language,{notation:'compact',maximumFractionDigits:1});
 return `<section class="in-community-stats" data-community-stats data-nosnippet>
 <ul><li><div class="stat-card-top"><i class="stat-icon">${statIcon('people')}</i><span class="stat-trend" aria-hidden="true">${statIcon('arrow')}</span></div><strong data-checkin-goal aria-label="${numbers.format(CHECKIN_GOAL)} · ${goal}">${compact.format(CHECKIN_GOAL)}<small>+</small></strong><span class="stat-caption">${goal}</span></li>
 <li><div class="stat-card-top"><i class="stat-icon">${statIcon('activity')}</i><span class="stat-growth" aria-hidden="true"><i></i>${statIcon('arrow')}</span></div><strong data-activity-example>${numbers.format(INITIAL_ACTIVITY_EXAMPLE)}</strong><span class="stat-caption">${activityExample}</span></li>
 <li><div class="stat-card-top"><i class="stat-icon">${statIcon('feedback')}</i><span class="stat-trend" aria-hidden="true">${statIcon('arrow')}</span></div><strong data-feedback-example aria-label="${numbers.format(EXAMPLE_POSITIVE_FEEDBACK)} · ${feedbackExample}">${compact.format(EXAMPLE_POSITIVE_FEEDBACK)}</strong><span class="stat-caption">${feedbackExample}</span></li></ul>
 </section>`;
}
