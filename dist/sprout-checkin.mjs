import {sproutScene,sproutReplay} from './sprout-scene.mjs';
import {validQuestionResponse,completeFlow} from './checkin-flow.mjs?v=languages-1';

// Sprout only sees progress. The meaning of a response belongs in the report.
const lines={
 en:['A note for future me!','First, a crease…','Corners to the middle!','There’s the nose!','One wing…','And the other!','Ready for takeoff!','Off it goes!'],
 hi:['मेरे कल के नाम!','पहले एक तह…','कोने बीच में!','नोक बन गई!','एक पंख…','और दूसरा भी!','उड़ने को तैयार!','ये उड़ा!'],
 es:['¡Para mi yo del futuro!','Un pliegue…','¡Esquinas al centro!','¡Ya tiene punta!','Un ala…','¡Y la otra!','¡Listo para volar!','¡Allá va!'],
 fr:['Pour mon futur moi !','Un premier pli…','Les coins au centre !','Voilà la pointe !','Une aile…','Et l’autre !','Prêt à décoller !','Il s’envole !'],
 de:['Post an mein Zukunfts-Ich!','Erst ein Knick…','Ecken zur Mitte!','Da ist die Spitze!','Ein Flügel…','Und der andere!','Startklar!','Los geht’s!'],
 pt:['Para meu eu do futuro!','Uma dobra…','Cantos ao centro!','Olha a ponta!','Uma asa…','E a outra!','Pronto para voar!','Lá vai!'],
 it:['Per il mio io futuro!','Una piega…','Angoli al centro!','Ecco la punta!','Un’ala…','E l’altra!','Pronto al decollo!','E via!'],
 zh:['写给未来的我！','先折一道…','两角向中间折！','机头折好了！','一边机翼…','另一边也好了！','准备起飞！','飞起来了！'],
 ja:['未来の自分へ！','まず折り目を…','角を真ん中へ！','先ができた！','片方の翼…','もう片方も！','離陸準備完了！','飛んだ！'],
 ko:['미래의 나에게!','먼저 접고…','모서리를 가운데로!','앞부분 완성!','날개 하나…','다른 쪽도!','이륙 준비 완료!','날아간다!'],
 ru:['Письмо себе в будущее!','Первый сгиб…','Уголки к центру!','Вот и нос!','Одно крыло…','И второе!','Готов к взлёту!','Полетел!'],
 ar:['رسالة إلى نفسي غدًا!','طيّة أولى…','الزوايا إلى الوسط!','ها هي المقدّمة!','جناح…','والآخر!','جاهزة للإقلاع!','ها هي تطير!'],
 ur:['کل کے لیے خط!','پہلی تہہ…','کونے درمیان میں!','نوک بن گئی!','ایک پَر…','اور دوسرا!','اڑنے کو تیار!','یہ اڑا!'],
 id:['Untuk diriku kelak!','Lipatan pertama…','Sudut ke tengah!','Ini ujungnya!','Satu sayap…','Dan satunya lagi!','Siap terbang!','Terbang!'],
 tr:['Gelecekteki bana!','İlk kat…','Köşeler ortaya!','İşte burnu!','Bir kanat…','Ve diğeri!','Kalkışa hazır!','Uçtu!'],
 vi:['Gửi mình mai sau!','Nếp gấp đầu tiên…','Gấp góc vào giữa!','Có mũi rồi!','Một cánh…','Và cánh kia!','Sẵn sàng cất cánh!','Bay rồi!'],
 bn:['আগামীর আমাকে চিঠি!','প্রথম ভাঁজ…','কোণগুলো মাঝখানে!','ডগা তৈরি!','একটা ডানা…','আর অন্যটা!','ওড়ার জন্য তৈরি!','উড়ল!'],
 mr:['उद्याच्या मला पत्र!','पहिली घडी…','कोपरे मध्यावर!','टोक तयार!','एक पंख…','आणि दुसरा!','उड्डाणाला तयार!','हे उडालं!'],
 ta:['நாளைய எனக்கு!','முதல் மடிப்பு…','மூலைகள் நடுவில்!','முனை தயார்!','ஒரு சிறகு…','மற்றொன்றும்!','பறக்கத் தயார்!','பறக்கிறது!'],
 te:['రేపటి నాకు లేఖ!','మొదటి మడత…','మూలలు మధ్యకు!','ముక్కు సిద్ధం!','ఒక రెక్క…','మరో రెక్క!','ఎగరడానికి సిద్ధం!','ఎగిరింది!']
};

const folds=[
 '<rect x="-40" y="-47" width="80" height="96" rx="4"/><path stroke="#54827b" d="M-23-13h44m-44 15h35m-35 15h21"/><path fill="#ffb075" d="M12 22q9-15 16-3 3 8-16 19-19-11-16-19 7-12 16 3Z"/>',
 '<path d="M-44-49 0-41 44-49V41L0 49-44 41Z"/><path fill="#c5e5df" d="M0-41 44-49V41L0 49Z"/><path stroke-dasharray="4 6" d="M0-34V41"/>',
 '<path d="M0-57 48-9V44H-48V-9Z"/><path d="M0-57 48-9H-48Z" fill="#91d7bc"/><path d="M0-57V44"/>',
 '<path d="M-54-38 2-38 67 0 2 38H-54Z"/><path d="M-54-38 67 0-54 38Z" fill="#a7e4ce"/><path d="M-54 0H67"/>',
 '<path d="M-59-22 64-25-9 30-18 2Z"/><path d="M-18 2 64-25-9 30Z" fill="#58c698"/>'
];
const skies=['#bde8e9','#c7dafe','#e0d4fc','#ffe5ae','#ffd6bb','#ffc4af','#bde8e9'];
const poses=[0,2,2,0,2,0,0,3];
const stars=[[228,130],[267,110],[309,103],[350,114],[385,141],[406,179]];

export function checkinPanel(step,language,{questions=false}={}){
 const pose=poses[step];
 const paper=folds[step]&&`<g transform="translate(255 213) rotate(${[-9,6,-6,-16,4][step]})"><g class="fold-sheet" fill="#fffef9">${folds[step]}</g></g>`;
 return `<div class="story-art checkin-comic" data-fold="${step}" data-scene="${pose}" data-flight="glide">
 <div class="checkin-frame">
 ${sproutScene(pose,'glide',{paper,skyColor:skies[step]})}
 ${questions&&step<6?`<svg class="checkin-stars" viewBox="0 0 460 330" aria-hidden="true">${stars.map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="6" fill="#fffef9" stroke="#52605d" stroke-width="2"/><path d="M0-16 5-6 16-5 8 3 10 15 0 9-10 15-8 3-16-5-5-6Z" fill="#ffcb42" stroke="#262433" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}</svg>`:''}
 </div>
 <span class="sprout-bubble">${(lines[language]||lines.en)[step]}</span>
 ${sproutReplay(language)}
 </div>`;
}

export function companionProgress(answers,index){
 const area=Math.floor(index/6);
 const step=index===answers.length-1&&completeFlow(answers)?6:area;
 const answered=stars.map((_,i)=>{
  const question=area*6+i;
  return validQuestionResponse(answers[question],question);
 });
 return {step,answered};
}

export function updateCompanion(container,answers,index,language){
 const {step,answered}=companionProgress(answers,index);
 // Keep the same DOM while navigating a chapter so the scene never
 // restarts on focus, and only the newly answered question lights up.
 if(container.firstElementChild?.dataset.fold!==String(step)){
  container.innerHTML=checkinPanel(step,language,{questions:true});
 }
 container.querySelectorAll('.checkin-stars g').forEach((star,i)=>{
  star.classList.toggle('lit',answered[i]);
 });
}
