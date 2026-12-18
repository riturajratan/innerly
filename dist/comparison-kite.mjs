import {sproutScene,sproutReplay} from './sprout-scene.mjs';

// One kite, three poses. The weather describes the scene, never a score.
export function kiteScene(mode,locale){
 const landing=mode==='step',steady=mode==='same';
 const [x,y,angle]=landing?[306,164,-9]:steady?[307,105,0]:[334,91,18];
 const sky=landing?'#ffe0ad':steady?'#dcdaff':'#b9efe9';
 const kite=`<g transform="translate(${x} ${y}) rotate(${angle})">
  <g class="compare-kite">
   <path d="M0 79q19 19 0 42t-30 1" stroke-width="3"/>
   <path d="M-7 94l23 13 1-16-24 14Z" fill="#ff958a"/>
   <path d="M-14 116v22l14-10-24-4Z" fill="#ffda66"/>
   <path d="M0-67 61-10 0 79-61-10Z" fill="#fff8dd"/>
   <path d="M0-67 61-10H0ZM0-10V79L-61-10Z" fill="${steady?'#86dbca':'#ff927e'}"/>
   <path d="M0-67V79M-61-10H61"/>
   <circle cy="-10" r="23" fill="#fff9e6"/>
   <path d="M0 4C-28-13-9-30 0-18 9-30 28-13 0 4Z" fill="#ffbb43" stroke-width="2.5"/>
  </g>
 </g>`;
 const air=steady?'<path d="M242 43h-32m205 113h-36" stroke="#fff" stroke-width="7"/>':
 '<path class="sprout-trail" stroke-dasharray="5 10" d="M-10 112C70 26 182 8 221 50S173 127 187 66Q194 26 298 63"/>';
 const spool=`<g transform="translate(233 232) rotate(17)"><rect x="-14" y="-17" width="28" height="34" fill="#fff6e0"/><path d="M-19-17h38M-19 17h38" stroke-width="9"/><path stroke-width="6" stroke="#ffa76d" d="M-19-17h38M-19 17h38"/><path d="M-11 2 11-5m-22 13 22-6" stroke-width="2"/></g>`;
 const pen=`<g transform="translate(210 230) rotate(-22)"><g class="compare-pencil"><path d="M0-10h96l21 10-21 10H0Z" fill="#ffce58"/><path d="m96-10 21 10-21 10Z" fill="#fffefa"/><path d="M14-10v20m95-14v8"/></g></g>`;
 const string=`<path stroke-width="2.8" d="M235 229Q${steady?'316 174 307 95':'276 225 335 83'}"/>`;
 const paper=air+(landing?'':string)+kite+(landing?pen:spool);
 const pose=landing?2:0;
 return `<div class="story-art" data-scene="${pose}">${sproutScene(pose,'glide',{paper,skyColor:sky})}${sproutReplay(locale)}</div>`;
}
