import {localizedReportMarkup} from './localized-views.mjs?v=six-areas-1';
import {siteCopy} from './site-copy.mjs';

const say=(l,en,hi)=>l==='hi'?hi:en;
export function sampleReportMarkup({report,language='en',preset='mixed'}){
 const choices=[['mixed',say(language,'Everyday mix','रोज़मर्रा के मिले-जुले जवाब')],['sometimes',say(language,'Mostly sometimes','अधिकतर कभी-कभी')],['varied',say(language,'Varied responses','अलग-अलग जवाब')]];
 const sampleControls=`<div class="six-preview-controls">${choices.map(([id,name])=>`<button class="mh-secondary" data-sample-preset="${id}" aria-pressed="${id===preset}">${name}</button>`).join('')}</div>`;
 return localizedReportMarkup(report,language,{sample:true,sampleControls})
  .replace('data-locale-print','data-action="print"')
  .replace(`<h1>${siteCopy(language).sample}</h1>`,`<h1>${siteCopy(language).sample}</h1><p>${say(language,'Fictional responses.','काल्पनिक जवाब।')}</p>`);
}
