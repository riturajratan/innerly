// The selection is a navigation hint. The server checks the owner again for
// checkout, and the receipt again for every rendering of either PDF format.
export function purchaseOptions(reportId,language='en') {
 const hi=language==='hi';
 const title=hi?'रिपोर्ट डाउनलोड करें':'Download your report';
 const help=hi?'स्क्रीन पर आपकी रिपोर्ट मुफ़्त है। PDF के लिए एक विकल्प चुनें।':'Reading your report stays free. Choose an option for PDF downloads.';
 const plans=[['report',hi?'यह रिपोर्ट · $1 एक बार':'This report · $1 once'],['monthly',hi?'सभी रिपोर्ट · $2 प्रति माह':'All reports · $2 monthly'],['yearly',hi?'सभी रिपोर्ट · $19 प्रति वर्ष':'All reports · $19 yearly']];
 return `<h2>${title}</h2><p>${help}</p><div class="mh-account-actions">${plans.map(([plan,label])=>`<a class="${plan==='report'?'mh-primary':'mh-secondary'}" href="/checkout?plan=${plan}">${label}</a>`).join('')}</div>
 <p>${hi?'कीमतें USD में हैं। टैक्स अलग से लग सकता है। सदस्यता रद्द करने तक अपने आप रिन्यू होती है।':'Prices in USD. Tax may apply. Subscriptions renew until you cancel.'}</p><p><a href="/refund">Refunds and cancellation</a> · <a href="https://paddle.net/" target="_blank" rel="noopener noreferrer">Manage a purchase</a></p>`;
}

export async function downloadAccess({api,config,report,free,paid,offer,save,unavailable}) {
 if(!config) return unavailable('Could not check payment status. Please reconnect and try again.');
 const paddle=config.paddle;
 if(!paddle?.enabled&&!paddle?.launchTest) return free();
 if(!report.cloudId) return paddle.enabled?save():free();
 const id=encodeURIComponent(report.cloudId);
 try {
  const result=await api('/billing/paddle/access?report='+id);
  if (result.active===true) return paid(mode=>api('/reports/'+id+'/print?mode='+encodeURIComponent(mode)));
  if (!paddle.enabled) return free();
  return offer();
 } catch(error) { return unavailable(error.message); }
}
