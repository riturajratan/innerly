const say=(language,en,hi)=>language==='hi'?hi:en;

export function homeGivingMarkup(language='en'){
 const petals=Array.from({length:8},(_,index)=>`<ellipse cx="180" cy="76" rx="31" ry="56" transform="rotate(${index*45} 180 180)" fill="${index<2?'#cb664e':index%2?'#b3c0a4':'#a3b496'}"/>`).join('');
 return `<section class="in-giving" id="our-commitment" aria-labelledby="in-giving-title">
  <div class="in-giving-copy">
   <p class="in-giving-eyebrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>${say(language,'A LITTLE GOOD, TOGETHER','मिलकर, थोड़ा अच्छा करें')}</p>
   <h2 id="in-giving-title">${say(language,'Care that reaches<br><span>beyond this space.</span>','देखभाल, जो पहुँचे<br><span>इस जगह से आगे।</span>')}</h2>
   <p class="in-giving-description">${say(language,'We commit <strong>25% of our revenue</strong> to charities supporting people living with depression and other mental health challenges.','हम अपने <strong>राजस्व का 25%</strong> उन चैरिटी संस्थाओं को देने के लिए प्रतिबद्ध हैं जो डिप्रेशन और मानसिक स्वास्थ्य की दूसरी चुनौतियों से जूझ रहे लोगों का साथ देती हैं।')}</p>
   <div class="in-giving-promise"><span aria-hidden="true">↗</span><p>${say(language,'An ongoing commitment.<br><strong>Because everyone deserves support.</strong>','एक निरंतर प्रतिबद्धता।<br><strong>क्योंकि हर किसी को सहारा मिलना चाहिए।</strong>')}</p></div>
  </div>
  <figure class="in-giving-visual">
   <svg class="in-giving-flower" viewBox="0 0 360 360" role="img" aria-label="${say(language,'25% of our revenue committed to mental health charities. Two of eight equal petals are highlighted.','हमारे राजस्व का 25% मानसिक स्वास्थ्य चैरिटी के लिए। आठ बराबर पंखुड़ियों में से दो को अलग रंग दिया गया है।')}">
    ${petals}
    <circle cx="180" cy="180" r="76" fill="#f7f5ec"/>
    <path d="M173 147c-7-9-19 0-12 8l19 18 19-18c7-8-5-17-12-8l-7 8Z" transform="translate(0 -19) scale(1)" fill="#cb664e"/>
    <text x="180" y="207" text-anchor="middle" class="in-giving-percent">25<tspan class="in-giving-percent-sign">%</tspan></text>
    <text x="180" y="230" text-anchor="middle" class="in-giving-revenue">${say(language,'OF OUR REVENUE','हमारे राजस्व का')}</text>
   </svg>
   <figcaption><i aria-hidden="true"></i>${say(language,'Dedicated to mental health support','मानसिक स्वास्थ्य सहायता के लिए समर्पित')}</figcaption>
  </figure>
 </section>`;
}
