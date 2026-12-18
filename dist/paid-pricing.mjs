import {paymentCopy} from './payment-copy.mjs';
import {journeyCopy} from './journey-copy.mjs';
import {accessCopy} from './report-access-copy.mjs';
const labels={
 en:'Choose',
 hi:'चुनें',
 zh:'选择',
 es:'Elegir',
 fr:'Choisir',
 ar:'اختر',
 bn:'বেছে নিন',
 pt:'Escolher',
 ru:'Выбрать',
 ur:'منتخب کریں',
 id:'Pilih',
 de:'Auswählen',
 ja:'選択',
 mr:'निवडा',
 te:'ఎంచుకోండి',
 tr:'Seç',
 ta:'தேர்ந்தெடு',
 vi:'Chọn',
 ko:'선택',
 it:'Scegli'
};
export function enablePricing(doc,language,config,origin,preview=false) {
 const demo=preview && (config?.launchTest===true || config?.enabled===true);
 if((config?.enabled!==true && !demo) || config.origin!==origin)return;
 const cards=[...doc.querySelectorAll('.plan')];
 const plans={'$1':'report','$2':'monthly','$19':'yearly'};
 const prices=cards.map(card=>card.querySelector('.price')?.textContent.trim());
 if(cards.length!==3||new Set(prices).size!==3||prices.some(price=>!Object.hasOwn(plans,price)))return;
 const choose=labels[language]||labels.en,{caption}=accessCopy(language);
 doc.querySelector('.intro p:last-child')?.remove();
 doc.querySelector('.notice').textContent=demo?
   (language!=='en'?paymentCopy(language).preview:'Checkout preview only. No payment or subscription will start.') : caption;
 doc.querySelector('.plans').setAttribute('aria-label',doc.querySelector('.intro .eyebrow').textContent);
 doc.querySelector('.details p:first-child')?.remove();
 cards.forEach((card,index)=>{
   const plan=plans[prices[index]];
   card.querySelector('h3')?.remove();
   const link=doc.createElement('a');
   link.className='buy-plan';
   link.href=(demo?'/checkout?preview=':'/checkout?plan=')+plan;
   link.textContent=(demo?journeyCopy(language).preview:choose)+' · '+card.querySelector('h2').textContent;
   // Checkout accepts only its plan parameter. Pass the site language via the existing preference.
   link.addEventListener?.('click',()=>{try{localStorage.setItem('innerly-language',language);}catch{}});
   card.append(link);
 });
}
