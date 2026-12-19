// The answer groups and the choice of priority come from the report. Only
// choose visual metaphors here. These are Sprout's adventures, not predictions.
export function flightFor(item){
 if(item.category==='support')return 'glide';
 if(item.category==='varies')return 'cloud';
 if([3,6,8,13,15].includes(item.index))return 'loop';
 if([1,7,9,10,11,18,19,20,21,22,23,27,32].includes(item.index))return 'fork';
 return 'wind';
}

const flights={
 wind:{color:'#fb846d',sky:'#c6d8f4',path:'M245 215 C320 206 390 243 390 154 S319 72 351 117',angle:35,
  air:'<path d="M249 117h53c47 0 22-47 7-23M229 132h58m-33 14h46c38 0 22 33 6 20M389 178h82"/>'},
 loop:{color:'#b199f1',sky:'#dacff4',path:'M245 215 C390 231 434 86 338 88 C233 91 258 208 321 174 Q368 151 351 117',angle:-37,
  air:'<path d="M374 63c-37-45-111-26-115 34m-9-17 9 17 16-13M430 113q10 37-23 67"/>'},
 cloud:{color:'#569cdb',sky:'#bfdaf5',path:'M245 215 C315 211 304 164 352 173 S394 67 351 117',angle:15,
  air:'<path fill="#fffef8" d="M245 155q-1-23 22-24-2-39 35-32 43-62 78 0 32-12 35 23 28-1 30 33Z"/><path d="M286 169h50m18 0h45"/>'},
 fork:{color:'#ef9e3f',sky:'#ffddae',path:'M245 215 Q356 202 311 156 T351 117',angle:-12,
  air:'<path d="M324 102Q308 63 271 49l7 19m-7-19 19-5M364 91q8-26 46-44l-23-4m23 4-9 19"/>'},
 glide:{color:'#58c698',sky:'#b9e5d9',path:'M245 215 Q302 174 351 117',angle:-12,
  air:'<path d="M255 179q37-14 56-44m-10 34 12-11M408 72l11-16m-2 28 18-6"/>'}
};

// Short balloon lettering, in panel order with alternative middle scenes.
const words={
 en:['A note for future me!','Whoa! I can’t steer the wind!','Back in the same loop!','Where did the sky go?','Which way do I go?','Look at it glide!','I can fold one wing.','What if I try a new fold?','One fold at a time.','I’ll try this way.','Let’s keep that fold.','Dear future me… how did it go?','Replay scene'],
 hi:['मेरे कल के नाम!','अरे! हवा मेरे बस में नहीं!','फिर वही चक्कर!','आसमान कहाँ गया?','किधर जाऊँ?','वाह, क्या उड़ान है!','एक पंख तो मोड़ सकता हूँ।','नया मोड़ आज़माऊँ?','एक बार में एक मोड़।','इस तरफ़ चलूँगा।','यही मोड़ रहने दूँ।','कल के दोस्त, कैसा रहा?','दृश्य फिर देखें'],
 es:['¡Para mi yo del futuro!','¡Vaya viento!','¡Otra vuelta!','¿Y el cielo?','¿Por dónde?','¡Cómo planea!','Doblaré un ala.','¿Otro pliegue?','Un pliegue a la vez.','Probaré por aquí.','Así está bien.','¿Cómo te fue?','Repetir escena'],
 fr:['Pour mon moi de demain !','Quel vent !','Encore un tour !','Où est le ciel ?','Par où aller ?','Ça plane !','Je plie une aile.','Un autre pli ?','Un pli à la fois.','Par ici !','Je garde ce pli.','Alors, ça a été ?','Rejouer la scène'],
 de:['Post an mein Zukunfts-Ich!','Was für ein Wind!','Wieder im Kreis!','Wo ist der Himmel?','Wohin jetzt?','Es gleitet!','Ein Flügel zuerst.','Anders falten?','Falte für Falte.','Hier entlang!','So bleibt es.','Wie lief es?','Szene wiederholen'],
 it:['Al mio io di domani!','Che vento!','Un altro giro!','Dov’è il cielo?','Da che parte?','Come plana!','Piego un’ala.','Un’altra piega?','Una piega alla volta.','Provo di qua.','Va bene così.','Com’è andata?','Rivedi la scena'],
 pt:['Para o meu eu do futuro!','Que vento!','Outra volta!','Cadê o céu?','Por onde?','Está planando!','Vou dobrar uma asa.','Outra dobra?','Uma dobra por vez.','Vou por aqui.','Fica assim.','Como foi?','Repetir cena'],
 zh:['写给未来的我！','风好大！','又绕回来了！','天空去哪了？','往哪边飞？','滑翔啦！','我能折一边机翼。','换个折法？','一次折一下。','试试这边。','就这样折。','后来怎么样了？','重播场景'],
 ja:['未来の自分へ！','すごい風！','また一周！','空はどこ？','どっちかな？','滑ってる！','翼を折ろう。','折り方を変える？','ひと折りずつ。','こっちにしよう。','このままで。','どうだった？','もう一度見る'],
 ko:['미래의 나에게!','바람이 세다!','또 제자리야!','하늘이 어디 갔지?','어느 쪽이지?','잘 난다!','날개를 접어 볼까.','다르게 접을까?','한 번에 한 번씩.','이쪽으로 가자.','이대로 두자.','어땠어?','장면 다시 보기'],
 ar:['رسالة إلى نفسي غدًا!','يا لها من رياح!','دورة أخرى!','أين السماء؟','أيّ طريق؟','إنها تحلّق!','سأطوي جناحًا.','طيّة جديدة؟','طيّة تلو الأخرى.','سأجرّب هذا الطريق.','سأبقيها هكذا.','كيف سارت الأمور؟','إعادة المشهد'],
 ur:['کل کے لیے خط!','کتنی تیز ہوا!','پھر وہی چکر!','آسمان کہاں گیا؟','کس طرف؟','کیا اڑان ہے!','ایک پر موڑوں گا۔','نیا موڑ؟','ایک وقت میں ایک موڑ۔','یہ راستہ آزماؤں گا۔','یہی ٹھیک ہے۔','کیسا رہا؟','منظر دوبارہ دیکھیں'],
 ru:['Письмо себе в будущее!','Какой ветер!','Снова по кругу!','Где же небо?','Куда лететь?','Как летит!','Согну крыло.','Другой сгиб?','Сгиб за сгибом.','Попробую сюда.','Оставлю так.','Как всё прошло?','Повторить сцену'],
 id:['Untuk diriku kelak!','Anginnya kencang!','Berputar lagi!','Mana langitnya?','Ke mana?','Meluncur!','Kulipat satu sayap.','Lipatan baru?','Satu per satu.','Coba lewat sini.','Begini saja.','Bagaimana tadi?','Putar ulang adegan'],
 tr:['Gelecekteki bana!','Ne rüzgâr ama!','Yine aynı tur!','Gökyüzü nerede?','Hangi yöne?','Süzülüyor!','Bir kanadı katlayayım.','Başka bir kat?','Tek tek katlayayım.','Bu yolu deneyeyim.','Böyle kalsın.','Nasıl geçti?','Sahneyi tekrarla'],
 vi:['Gửi mình mai sau!','Gió mạnh quá!','Lại một vòng!','Bầu trời đâu rồi?','Đi lối nào?','Lướt nhẹ quá!','Gấp một cánh thôi.','Thử nếp mới nhé?','Từng nếp một.','Thử lối này.','Cứ để thế này.','Mọi chuyện sao rồi?','Xem lại cảnh'],
 bn:['আগামীর আমাকে চিঠি!','কী হাওয়া!','আবার সেই পাক!','আকাশ কোথায়?','কোন দিকে যাব?','কী সুন্দর উড়ছে!','একটা ডানা ভাঁজ করি।','নতুন ভাঁজ?','একবারে এক ভাঁজ।','এদিকে দেখি।','এভাবেই থাক।','কেমন গেল?','আবার দেখুন'],
 mr:['उद्याच्या मला पत्र!','केवढा वारा!','पुन्हा तेच वळण!','आकाश कुठे गेलं?','कोणत्या दिशेला?','वा, काय उड्डाण!','एक पंख दुमडूया.','नवी घडी?','एकावेळी एक घडी.','इथून जाऊया.','हीच घडी ठेवूया.','कसं झालं?','पुन्हा पाहा'],
 ta:['நாளைய எனக்கு!','என்ன காற்று!','மீண்டும் ஒரு சுற்று!','வானம் எங்கே?','எந்த வழி?','பறக்கிறதே!','ஒரு சிறகை மடிப்பேன்.','புது மடிப்பு?','ஒரு மடிப்பு வீதம்.','இந்த வழி போவோம்.','இப்படியே இருக்கட்டும்.','எப்படி இருந்தது?','மீண்டும் பார்'],
 te:['రేపటి నాకు లేఖ!','ఎంత గాలి!','మళ్లీ అదే చుట్టు!','ఆకాశం ఎక్కడ?','ఏ దారి?','భలే ఎగురుతోంది!','ఒక రెక్క మడత పెడతా.','కొత్త మడత?','ఒక్కో మడత.','ఇటు చూద్దాం.','ఇలాగే ఉంచుదాం.','ఎలా జరిగింది?','మళ్లీ చూడండి']
};

export function comicPanel(page,item,language,caption=null){
 const route=flightFor(item),copy=words[language]||words.en;
 const branch=['wind','loop','cloud','fork','glide'].indexOf(route);
 const line=caption??copy[[0,1+branch,6+branch,11][page]];
 return `<div class="story-art" data-flight="${route}" data-scene="${page}">
 ${sproutScene(page,route)}
 <span class="sprout-bubble">${line}</span>
 ${sproutReplay(language)}
 </div>`;
}

export function sproutReplay(language){
 const copy=words[language]||words.en;
 return `<button class="sprout-replay" type="button" aria-label="${copy[12]}" title="${copy[12]}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg></button>`;
}

// Flight paths meet at the same coordinates across cuts. A static pose is
// provided for print, reduced motion and engines without CSS motion paths.
export function sproutScene(page=0,route='wind',{paper,skyColor}={}){
 const flight=flights[route];
 const sky=skyColor||['#bde8e9',flight.sky,'#ffe4af','#ffbfaa'][page];
 const path=['M235 254 Q279 227 245 215',flight.path,'M351 117 Q370 235 245 215','M245 215 C282 191 268 111 337 100 S390 119 390 66'][page];
 const angle=[4,flight.angle,-5,-14][page];
 const bank=[17,4-flight.angle,flight.angle+5,9][page];
 const pose=['translate(245 215)','translate(351 117)','translate(245 215)','translate(390 66)'][page];
 const night=page===3;

 return `<svg class="sprout-scene" viewBox="0 0 460 330" aria-hidden="true" focusable="false" fill="none" stroke="#262433" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
 <g stroke="none">
 <path fill="${sky}" d="M0 0h460v330H0z"/>
 <circle cx="${night?294:375}" cy="${night?185:74}" r="${night?74:48}" fill="#fff5b9"/>
 <g class="sprout-clouds" fill="#fffef6" opacity=".86">
 <path d="M-31 164h139q-1-19-24-17-6-30-37-24-27-40-54-4Z"/>
 <path d="M264 129q6-18 35-14 12-32 42-14 28-43 62-5 29-18 41 12 28-6 43 21Z"/>
 </g>
 <path fill="${night?'#ba88a1':'#86c3b6'}" d="M0 192Q90 135 209 221Q265 245 460 162V330H0Z"/>
 <path fill="${night?'#e8a084':'#bedc98'}" d="M0 230Q130 192 237 238T460 202V330H0Z"/>
 <path fill="#fff0c4" d="M0 285Q116 243 265 273T460 243V330H0Z"/>
 <ellipse class="sprout-shadow" cx="142" cy="294" rx="72" ry="9" fill="#3d3138" opacity=".17"/></g>
 <g stroke="#446650" stroke-width="3">
 <path d="M31 263q2-26-14-36m14 28q4-19 18-21M358 278q-1-31 18-47m-18 35q-4-22-21-28"/>
 <path fill="#fff4ab" d="M16 228q-16 0-9-11 3-13 12-6 10-2 8 9-1 8-11 8ZM377 235q-13 3-12-9-6-9 5-11 10-12 14 1 15 9-7 19Z"/>
 <path d="M67 305l-6-7m10 5 4-7M307 297l-8-7m12 5 4-9M412 243l-3-6m8 6 6-7"/></g>
${page===1?`<g class="sprout-weather" stroke="#595470" stroke-width="3">${flight.air}</g>`:''}
${page%2?`<path class="sprout-trail" stroke-dasharray="4 9" stroke-width="2.8" d="${path}"/>`:''}
 <g class="sprout-sparks" fill="#fffcce" stroke-width="2.6">
 <path d="M50 175q14 0 15-17 2 17 14 17-13 1-14 17-1-16-15-17ZM302 199q10 0 12-14 1 13 12 14-12 2-12 14-2-13-12-14Z"/>
${page===0?'<path d="M247 163v-17m21 24 10-14m-57 13-9-13" stroke-width="4"/>':''}
${page===2?'<path d="M258 166l2-16m16 26 12-10m-50 0-6-12" stroke-width="4"/>':''}
 </g>
 ${sproutActor(page,route)}
 ${paper??`<g class="sprout-plane" transform="${pose}" style="--flight-path:path('${path}');--bank:${bank}deg">
 <g transform="rotate(${angle})"><g class="sprout-bank" stroke-width="3.4">
 <path fill="#fffefa" d="M-59-22 64-25-9 30-18 2Z"/>
 <path d="M-18 2 64-25-2 12-9 30Z" fill="${flight.color}"/>
 <g class="sprout-wing"><path d="M-2 12 29 25 64-25Z" fill="#fffefa"/>
 <path d="M14 11 31 18 46-4Z" fill="${flight.color}" stroke="none"/></g>
 <path class="sprout-stamp stamp-star" fill="#ffcd3f" stroke-width="2.1" d="m-31-32 6 10 12 2-8 9 1 13-11-6-11 6 2-13-9-9 12-2Z"/>
 <path class="sprout-stamp stamp-heart" fill="#ff8196" stroke-width="2.1" d="M3-20C-10-36-23-15 3-4 29-16 16-35 3-20Z"/>
 </g></g></g>`}</svg>`;
}

export function sproutActor(page,route){
 const hands=[
 ['M100 234Q74 239 70 212','M189 227Q212 259 235 236'],
 ['M100 234Q72 226 69 202','M189 227Q219 220 222 188'],
 ['M100 234Q133 264 214 228','M189 227Q213 249 236 237'],
 ['M100 234Q72 223 71 190','M189 227Q214 223 221 192']
 ][page];
 const tilt=[2,-10,8,-9][page];
 const surprised=page===1&&route!=='glide';
 const night=page===3;
 return `<g class="sprout-actor" stroke-width="5">
 <path class="sprout-feet" d="M123 268l-7 24h-13M164 267l9 25h14"/>
 <g transform="rotate(${tilt} 144 224)">
 <g class="sprout-stem"><path d="M144 166q-3-34-23-35"/>
 <path fill="#75c780" d="M142 144q-36 3-44-31 40-5 44 31ZM143 149q-8-44 32-47-4 41-32 47Z" stroke-width="4"/></g>
 <path fill="#ffbf39" d="M144 149C109 149 99 193 93 229 86 274 116 281 145 281 186 281 207 268 195 221 186 186 178 150 144 149Z"/>
 <path d="M113 196q5-21 21-30" stroke="#ffec9a" stroke-width="8"/>
 <g transform="translate(${page===2?9:5} ${page%2?-5:6})"><g class="sprout-face">
 <path class="sprout-eyes" d="M137 204v9m36-9v9" stroke-width="8"/>
 <path d="M124 223h7m47 0h6" stroke="#f17d56" stroke-width="8"/>
 ${surprised?'<ellipse cx="156" cy="225" rx="5" ry="6" fill="#fff"/><path d="m129 192 8-4m32-1 9 4" stroke-width="3"/>':night?'<path d="M145 220q11 29 22 0z" fill="#fff"/>':'<path d="M149 221q7 11 15 0" stroke-width="3.5"/>'}
 </g></g></g>
 <path class="sprout-arm-back" d="${hands[0]}"/>
 <path class="sprout-arm-front" d="${hands[1]}"/>
 </g>`;
}
