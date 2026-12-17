import {accessCopy} from './report-access-copy.mjs';

const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Checkout links contain no account, report identifier or answers.
export function purchaseOptions(reportId,language='en',intent='view',createdAt) {
 const hi=language==='hi',copy=accessCopy(language);
 const date=createdAt&&!Number.isNaN(Date.parse(createdAt))?new Intl.DateTimeFormat(language,{dateStyle:'long',timeStyle:'short'}).format(new Date(createdAt)):null;
 const plans=[['report',copy.once,'$1'],['monthly',copy.monthly,'$2'],['yearly',copy.yearly,'$19']];
 return `<section class="report-offer"><h2>${intent==='pdf'?copy.download:copy.view}</h2>
 <p>${copy.caption}</p>
 ${date?`<div class="report-purchase-target"><span>${hi?'चुनी हुई रिपोर्ट':'Selected check-in'}</span><strong>${esc(date)}</strong><small>${hi?'एक बार का भुगतान केवल इसी रिपोर्ट के लिए है। पिछली रिपोर्ट के लिए My reports में वह रिपोर्ट खोलें।':'A one-time payment unlocks this report only. For an earlier report, open it in My reports.'}</small></div>`:''}
 <div class="report-plans">${plans.map(([plan,label,price])=>`<a data-plan="${plan}" href="/checkout?plan=${plan}"><span>${label}</span><bdi>${price} →</bdi></a>`).join('')}</div>
 <small>${hi?'$1 सिर्फ़ इस रिपोर्ट के लिए एक बार। मासिक और सालाना प्लान में सभी रिपोर्ट शामिल हैं। सदस्यता रद्द करने तक रिन्यू होती है। कीमतें USD में हैं। टैक्स लग सकता है।':'Pay once for this report or subscribe for all reports. Subscriptions renew until cancelled. Prices in USD. Taxes may apply.'}</small>
 <small><a href="/refund">${hi?'रिफ़ंड और रद्द करना':'Refunds and cancellation'}</a> · <a href="https://paddle.net/" target="_blank" rel="noopener noreferrer">${hi?'खरीद प्रबंधित करें':'Manage a purchase'}</a></small></section>`;
}

// Navigation hints only. Both the view and PDF endpoints recheck the receipt.
export function rememberSelection(storage,reportId,intent,plan){
 storage.setItem('kym-selection',JSON.stringify({reportId,intent,plan,created:Date.now()}));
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
    return paid(result.html);
   }
   return paid(mode=>api('/reports/'+id+'/print?mode='+encodeURIComponent(mode)));
  }
  if (!paddle.enabled) return production?closed():free();
  return offer();
 } catch(error) { return unavailable(error.message); }
}
