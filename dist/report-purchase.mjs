import {gateCopy} from './report-gate-copy.mjs';
import {languageHref} from './site-copy.mjs';
import {accessCopy} from './report-access-copy.mjs';
import {offerCopy} from './report-offer-copy.mjs';
import {offerScenes} from './sprout-offer.mjs';

const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Checkout links contain no account, report identifier or answers.
export function purchaseOptions(reportId,language='en',intent='view',createdAt,reference,reportTester=false) {
 const hi=language==='hi',en=language==='en',copy=accessCopy(language),offer=offerCopy(language);
 const date=createdAt&&!Number.isNaN(Date.parse(createdAt))?new Intl.DateTimeFormat(language,{dateStyle:'long',timeStyle:'short'}).format(new Date(createdAt)):null;
 const plans=[['report',reportTester?gateCopy(language).test:copy.once,reportTester?'$0':'$1'],['monthly',copy.monthly,'$2'],['yearly',copy.yearly,'$19']];
 const title=intent==='pdf'?copy.download:en?'Where does your story go next?':hi?'आपकी कहानी में आगे क्या है?':copy.view;
 const scope=hi?'एक बार का भुगतान सिर्फ़ इसी रिपोर्ट के लिए है। पिछली रिपोर्ट के लिए उसे “मेरी रिपोर्ट” में खोलें।':en?'Pay once for this report only. For an earlier report, open it in My reports.':'';
 const number=new Intl.NumberFormat(language);
 const source=reference?.glimpseSource;
 const area=reference?.glimpseArea;
 const clue=area&&/^Q(?:0[1-9]|[12][0-9]|3[0-6])$/.test(source)
  ?`<strong class="offer-source"><bdi>${source}</bdi> · ${esc(area)}</strong>`:'';
 if(clue){
  if(en)offer.chapters[0][1]='Find this question on your six-area map. What stands out when you see the other five answers in the same area?';
  if(hi)offer.chapters[0][1]='छह पहलुओं के नक्शे पर यह सवाल ढूँढें। उसी पहलू के बाकी पाँच जवाबों के साथ पढ़ने पर क्या दिखता है?';
 }
 return `<section class="report-offer" dir="${['ar','ur'].includes(language)?'rtl':'ltr'}">
 <h2 id="offer-title">${esc(title)}</h2><p class="offer-intro">${esc(copy.caption)}</p>
 <div class="offer-discover">
  <div class="offer-illustrations">${offerScenes(language,source)}</div>
  <div class="offer-questions">${offer.chapters.map(([question,description],i)=>`<div class="offer-question">
   <button type="button" data-discovery="${i}" aria-expanded="${i===0}" aria-disabled="${i===0}" aria-controls="offer-detail-${i}"><span aria-hidden="true">${number.format(i+1)}</span>${esc(question)}<i aria-hidden="true"></i></button>
   <p id="offer-detail-${i}" ${i?'hidden':''}>${i===0?clue:''}${esc(description)}</p>
  </div>`).join('')}</div>
 </div>
 ${date?`<div class="report-purchase-target"><span>${esc(offer.selected)}</span> <strong>${esc(date)}</strong></div>`:''}
 <div class="report-plans">${plans.map(([plan,label,price],i)=>`<a data-plan="${plan}" href="/checkout?plan=${plan}">
  <span>${esc(label)}</span><bdi>${price}</bdi><small>${esc(i===0?offer.once:offer.all)}</small><i aria-hidden="true">→</i>
 </a>`).join('')}</div>
 <footer>${reportTester?`<p>${esc(gateCopy(language).verifyZero)}</p>`: ''}${scope&&date?`<p>${esc(scope)}</p>`:''}<p>${esc(offer.terms)}</p>
 <div><a href="${languageHref('/refund',language)}">${esc(offer.refund)}</a> · <a href="https://paddle.net/" target="_blank" rel="noopener noreferrer">${esc(offer.manage)}</a></div></footer>
 </section>`;
}

// Navigation hints only. Both the view and PDF endpoints recheck the receipt.
export function rememberSelection(storage,reportId,intent,plan,testReport=false){
 storage.setItem('kym-selection',JSON.stringify({reportId,intent,plan,created:Date.now(),...(testReport?{testReport:true}:{})}));
}
export function takeSelection(storage,plan){
 try{
  const raw=storage.getItem('kym-selection');
  storage.removeItem('kym-selection');
  const value=JSON.parse(raw);
  const matches=plan==='signin'?/^signin-(report|monthly|yearly)$/.test(value?.plan):value?.plan===plan;
  if(matches&&['view','pdf'].includes(value.intent)&&typeof value.reportId==='string'&&
     value.created<=Date.now()&&Date.now()-value.created<1800000)return value;
 }catch{}
 return null;
}

export async function downloadAccess({api,config,report,free,paid,offer,save,unavailable,intent='pdf',language='en',production=false}) {
 if(!config?.paddle) return unavailable('Could not check payment status. Please reconnect and try again.');
 const paddle=config.paddle;
 const closed=()=>unavailable('Checkout is temporarily unavailable. Please try again later.');
 if(!paddle.enabled&&production&&!report.cloudId)return closed();
 if(!paddle.enabled&&!paddle.launchTest&&!production) return free();
 if(!report.cloudId) return paddle.enabled?save():free();
 const id=encodeURIComponent(report.cloudId);
 try {
  const viewing=intent==='view';
  const result=await api(viewing?'/reports/'+id+'/view?lang='+encodeURIComponent(language):'/billing/paddle/access?report='+id);
  if(result.active===true){
   if(viewing){
    if(!result.html) return unavailable('Please reopen the report.');
    return paid(result.html,result.access);
   }
   return paid(mode=>api('/reports/'+id+'/print?mode='+encodeURIComponent(mode)));
  }
  if (!paddle.enabled) return production?closed():free();
  return offer();
 } catch(error) { return unavailable(error.message); }
}
