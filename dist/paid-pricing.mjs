const labels={
 en:['Choose','Read your report for free. Sign in to download a PDF. Taxes may apply at checkout.'],
 hi:['चुनें','रिपोर्ट मुफ़्त पढ़ें। PDF डाउनलोड करने के लिए साइन इन करें। भुगतान पर टैक्स लग सकता है।'],
 zh:['选择','免费阅读报告。登录后即可购买 PDF 下载。结账时可能会加收税费。'],
 es:['Elegir','Lee tu informe gratis. Inicia sesión para descargar el PDF. Pueden aplicarse impuestos.'],
 fr:['Choisir','Consultez votre rapport gratuitement. Connectez-vous pour télécharger le PDF. Des taxes peuvent s’appliquer.'],
 ar:['اختر','اقرأ تقريرك مجانًا. سجّل الدخول لتنزيل ملف PDF. قد تُضاف ضرائب عند الدفع.'],
 bn:['বেছে নিন','বিনামূল্যে রিপোর্ট পড়ুন। PDF ডাউনলোড করতে সাইন ইন করুন। কর প্রযোজ্য হতে পারে।'],
 pt:['Escolher','Leia o relatório gratuitamente. Inicie sessão para baixar o PDF. Podem ser aplicados impostos.'],
 ru:['Выбрать','Читайте отчёт бесплатно. Войдите, чтобы скачать PDF. При оплате могут начисляться налоги.'],
 ur:['منتخب کریں','رپورٹ مفت پڑھیں۔ PDF ڈاؤن لوڈ کرنے کے لیے سائن ان کریں۔ ادائیگی پر ٹیکس لگ سکتا ہے۔'],
 id:['Pilih','Baca laporan secara gratis. Masuk untuk mengunduh PDF. Pajak mungkin berlaku.'],
 de:['Auswählen','Lesen Sie Ihren Bericht kostenlos. Melden Sie sich für den PDF-Download an. Steuern können anfallen.'],
 ja:['選択','レポートの閲覧は無料です。PDF のダウンロードにはログインしてください。決済時に税金が加算される場合があります。'],
 mr:['निवडा','अहवाल विनामूल्य वाचा. PDF डाउनलोड करण्यासाठी साइन इन करा. कर लागू होऊ शकतो.'],
 te:['ఎంచుకోండి','నివేదికను ఉచితంగా చదవండి. PDF డౌన్‌లోడ్ కోసం సైన్ ఇన్ చేయండి. పన్నులు వర్తించవచ్చు.'],
 tr:['Seç','Raporunu ücretsiz oku. PDF indirmek için oturum aç. Ödeme sırasında vergi uygulanabilir.'],
 ta:['தேர்ந்தெடு','அறிக்கையை இலவசமாகப் படிக்கலாம். PDF பதிவிறக்க உள்நுழையவும். வரி விதிக்கப்படலாம்.'],
 vi:['Chọn','Đọc báo cáo miễn phí. Đăng nhập để tải PDF. Thuế có thể được cộng khi thanh toán.'],
 ko:['선택','보고서는 무료로 읽을 수 있습니다. PDF를 다운로드하려면 로그인하세요. 결제 시 세금이 부과될 수 있습니다.'],
 it:['Scegli','Leggi il tuo rapporto gratis. Accedi per scaricare il PDF. Al pagamento potrebbero aggiungersi imposte.']
};
export function enablePricing(doc,language,config,origin,preview=false) {
 const demo=preview && (config?.launchTest===true || config?.enabled===true);
 if((config?.enabled!==true && !demo) || config.origin!==origin)return;
 const cards=[...doc.querySelectorAll('.plan')];
 const plans={'$1':'report','$2':'monthly','$19':'yearly'};
 const prices=cards.map(card=>card.querySelector('.price')?.textContent.trim());
 if(cards.length!==3||new Set(prices).size!==3||prices.some(price=>!Object.hasOwn(plans,price)))return;
 const [choose,caption]=labels[language]||labels.en;
 doc.querySelector('.intro p:last-child')?.remove();
 doc.querySelector('.notice').textContent=demo?
   (language==='hi'?'सिर्फ़ प्रीव्यू। कोई भुगतान या सदस्यता शुरू नहीं होगी।':'Checkout preview only. No payment or subscription will start.') : caption;
 doc.querySelector('.plans').setAttribute('aria-label',doc.querySelector('.intro .eyebrow').textContent);
 doc.querySelector('.details p:first-child')?.remove();
 cards.forEach((card,index)=>{
   const plan=plans[prices[index]];
   card.querySelector('h3')?.remove();
   const link=doc.createElement('a');
   link.className='buy-plan';
   link.href=(demo?'/checkout?preview=':'/checkout?plan=')+plan;
   link.textContent=(demo?(language==='hi'?'प्रीव्यू':'Preview'):choose)+' · '+card.querySelector('h2').textContent;
   card.append(link);
 });
}
