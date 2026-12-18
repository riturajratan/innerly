import {sproutScene,sproutReplay} from './sprout-scene.mjs';

// The only personal detail in the drawings is a question number the reader
// already saw in the summary. The illustrations never model a scored result.
function offerArt(source){
 const mark=/^Q(?:0[1-9]|[12][0-9]|3[0-6])$/.test(source)
  ?`<text text-anchor="middle" y="8" font-family="system-ui,sans-serif" font-size="23" font-weight="750" fill="#202737" stroke="none">${source}</text>`
  :'<path fill="#ffcc4d" d="M0-18 6-6 19-5 10 5 12 18 0 12-12 18-10 5-19-5-6-6Z"/>';
 const flight=`<path class="sprout-trail" stroke-dasharray="4 10" stroke-width="3" d="M35 123C73 60 171 108 227 80S203 13 204 52Q208 78 313 55"/>
 <g transform="translate(335 49) rotate(-7) scale(.72)"><g class="offer-plane" fill="#fffefa" stroke-width="4">
 <path d="M-59-22 64-25-9 30-18 2Z"/><path fill="#69d5b1" d="M-18 2 64-25-2 12-9 30Z"/><path d="M-2 12 29 25 64-25Z"/>
 </g></g>`;
 const page=`<g transform="rotate(-7 296 181)"><rect x="224" y="106" width="145" height="149" rx="8" fill="#fffdf2"/>
 <path d="M246 137h98m-98 22h69m-69 21h83m-83 22h59m-59 21h89" stroke="#6d968d" stroke-width="6"/></g>`;
 const drawings=[
  `<g class="offer-map">
   <path fill="#fff9df" d="m202 136 64-24 65 22 67-27-8 130-66 25-63-23-65 23Z"/>
   <path fill="#abdfcc" d="m266 112 65 22-7 128-63-23Z"/>
   <path fill="#e8eea4" stroke="none" d="m204 224 57-27 1 37-62 23Zm129-64 56-41-3 73-56 21Z"/>
   <path d="M218 226c-6-42 70-55 73-16s-51-3-13-30 58 10 79-5" stroke-dasharray="5 8"/>
   <circle cx="218" cy="226" r="8" fill="#ffbd4a"/>
   <g class="offer-pin"><path d="M360 178q-37-30-37-54a37 37 0 0 1 74 0q0 24-37 54Z" fill="#ffc652"/>
   <g transform="translate(360 124)">${mark}</g></g>
   </g>`,
  `${page}<g class="offer-lens"><path d="m275 194-51 46" stroke-width="20"/><path d="m275 194-51 46" stroke="#f69874" stroke-width="12"/>
   <circle cx="319" cy="160" r="66" fill="#85c9bc"/><circle cx="319" cy="160" r="55" fill="#f4ffff"/>
   <path d="M283 140q10-21 33-22" stroke="#b4e5df" stroke-width="8"/>
   <g transform="translate(319 160) scale(1.42)">${mark}</g></g>`,
  `<g transform="rotate(5 300 176)">
   <rect x="221" y="104" width="172" height="144" rx="13" fill="#fffdf1"/>
   <path d="M221 145v-28q0-13 13-13h146q13 0 13 13v28Z" fill="#ffa18a"/>
   <path d="M249 94v23m38-23v23m38-23v23m38-23v23" stroke-width="8"/>
   <path fill="#ff8a95" d="M307 161c-15-19-27 2 0 20 27-18 15-39 0-20Z"/>
   ${[0,1,2,3].map(i=>`<g transform="translate(${237+i*38} 193)"><rect width="27" height="32" rx="5" stroke-width="2.5" fill="${['#b7ebcf','#ffe09a','#c4dffb','#e5ceff'][i]}"/><text x="13.5" y="23" text-anchor="middle" fill="#262433" stroke="none" font-family="system-ui,sans-serif" font-size="19" font-weight="700">${i+1}</text></g>`).join('')}
   </g><g class="offer-pencil" transform="translate(213 237) rotate(-28)"><path fill="#ffcf56" d="M0-8h94l23 8-23 8H0Z"/><path fill="#fffdf0" d="m94-8 23 8-23 8Z"/><path d="M15-8V8m95-8h6"/></g>`
 ];
 return drawings.map(art=>flight+art);
}

export function offerScenes(language,source){
 return offerArt(source).map((paper,i)=>`<div class="story-art offer-art" data-scene="${i===1?2:0}" data-offer-art="${i}" ${i?'hidden':''}>
  ${sproutScene(i===1?2:0,'glide',{paper,skyColor:['#bcf0e4','#dfd7ff','#ffdfae'][i]})}
  ${sproutReplay(language)}
 </div>`).join('');
}

export function bindOffer(offer){
 const controls=offer.querySelectorAll('[data-discovery]');
 const drawings=offer.querySelectorAll('[data-offer-art]');
 for(const control of controls)control.addEventListener('click',()=>{
  controls.forEach((button,i)=>{
   const active=control===button;
   button.setAttribute('aria-expanded',String(active));
   button.setAttribute('aria-disabled',String(active));
   button.nextElementSibling.hidden=!active;
   drawings[i].hidden=!active;
  });
 });
}
