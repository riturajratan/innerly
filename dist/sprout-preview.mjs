import {comicPanel,sproutActor} from './sprout-scene.mjs';
import {storyLine} from './reflection-story.mjs';
import {questionGuidance} from './innerly-v1-guidance.mjs';
import {questionnaireLocale,workbookQuestions} from './innerly-v1-model.mjs';
import {answerInterpretation} from './answer-interpretations.mjs';
import {siteCopy} from './site-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {loadExtendedCopy,localizedGuidance} from './extended-copy.mjs';

const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const topicQuestions={memories:3,overthinking:6,stress:16,feelings:0,focus:15,work:29,relationships:26,decisions:20,hopes:21,rest:33};
// Greeting, invitation, preview notice, change answer, launch, final reflection.
const copy={
 en:['Hi, I’m Sprout!','Try one question with me','Practice question · Answer isn’t saved','Change answer','Fly the plane','A question for later'],
 hi:['नमस्ते, मैं स्प्राउट हूँ!','मेरे साथ एक सवाल आज़माएँ','उदाहरण का सवाल · जवाब सेव नहीं होगा','जवाब बदलें','विमान उड़ाएँ','बाद में सोचने के लिए एक सवाल'],
 es:['¡Hola, soy Sprout!','Prueba una pregunta conmigo','Vista previa · No se guarda tu respuesta','Cambiar respuesta','Lanzar el avión','¿Qué podrías notar la próxima vez?'],
 fr:['Salut, moi c’est Sprout !','Essaie une question avec moi','Aperçu · Réponse non enregistrée','Changer de réponse','Lancer l’avion','Que remarqueras-tu la prochaine fois ?'],
 de:['Hallo, ich bin Sprout!','Probiere eine Frage mit mir aus','Vorschau · Keine Speicherung','Antwort ändern','Flugzeug starten','Was könnte dir nächstes Mal auffallen?'],
 it:['Ciao, sono Sprout!','Prova una domanda con me','Anteprima · Risposta non salvata','Cambia risposta','Fai volare l’aereo','Cosa potresti notare la prossima volta?'],
 pt:['Olá, sou Sprout!','Experimente uma pergunta comigo','Prévia · A resposta não é salva','Mudar resposta','Lançar o avião','O que você pode notar da próxima vez?'],
 zh:['你好，我是 Sprout！','跟我一起试答一题','故事预览 · 不保存回答','更改回答','放飞纸飞机','下次你可能会注意到什么？'],
 ja:['こんにちは、Sproutです！','一緒に一問試してみよう','プレビュー · 回答は保存されません','回答を変更','紙飛行機を飛ばす','次は何に気づくでしょう？'],
 ko:['안녕하세요, Sprout예요!','함께 한 문항을 풀어 봐요','미리보기 · 답변은 저장되지 않아요','답변 바꾸기','종이비행기 날리기','다음에는 무엇을 발견할까요?'],
 ar:['مرحبًا، أنا سبراوت!','جرّب معي سؤالًا','معاينة · لن تُحفظ إجابتك','تغيير الإجابة','أطلق الطائرة','ماذا قد تلاحظ في المرة القادمة؟'],
 ur:['سلام، میں سپراؤٹ ہوں!','میرے ساتھ ایک سوال آزمائیں','جھلک · جواب محفوظ نہیں ہوگا','جواب بدلیں','جہاز اڑائیں','اگلی بار آپ کیا محسوس کر سکتے ہیں؟'],
 ru:['Привет, я Спраут!','Попробуем один вопрос?','Пример · Ответ не сохраняется','Изменить ответ','Запустить самолётик','Что вы заметите в следующий раз?'],
 id:['Hai, aku Sprout!','Coba satu pertanyaan bersamaku','Pratinjau · Jawaban tidak disimpan','Ubah jawaban','Terbangkan pesawat','Apa yang mungkin kamu sadari nanti?'],
 tr:['Merhaba, ben Sprout!','Birlikte bir soru deneyelim','Ön izleme · Yanıtın kaydedilmez','Yanıtı değiştir','Uçağı uçur','Bir dahaki sefere ne fark edebilirsin?'],
 vi:['Chào bạn, mình là Sprout!','Thử một câu hỏi cùng mình','Bản xem thử · Không lưu câu trả lời','Đổi câu trả lời','Phóng máy bay','Lần tới bạn có thể nhận ra điều gì?'],
 bn:['আমি স্প্রাউট!','আমার সঙ্গে একটা প্রশ্ন চেষ্টা করুন','নমুনা · উত্তর সংরক্ষণ করা হবে না','উত্তর বদলান','বিমান ওড়ান','পরের বার কী খেয়াল করতে পারেন?'],
 mr:['नमस्कार, मी स्प्राउट!','माझ्यासोबत एक प्रश्न सोडवा','झलक · उत्तर जतन होणार नाही','उत्तर बदला','विमान उडवा','पुढच्या वेळी काय जाणवेल?'],
 ta:['வணக்கம், நான் ஸ்ப்ரவுட்!','ஒரு கேள்வியை முயற்சிக்கலாம்','முன்னோட்டம் · பதில் சேமிக்கப்படாது','பதிலை மாற்று','விமானத்தைப் பறக்க விடு','அடுத்த முறை என்ன கவனிப்பீர்கள்?'],
 te:['నేను స్ప్రౌట్!','నాతో ఒక ప్రశ్న ప్రయత్నించండి','నమూనా · జవాబు సేవ్ కాదు','జవాబు మార్చండి','విమానం ఎగరేయండి','మరోసారి ఏం గమనించవచ్చు?']
};

export const sproutPrompt=language=>copy[language][1];
export function sproutInvite(language){
 const [greeting,invite]=copy[language];
 return `<button class="sprout-invite" type="button" aria-haspopup="dialog" data-meet-sprout>
 <svg viewBox="25 78 235 236" aria-hidden="true" stroke="#262433" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">
 <ellipse cx="142" cy="296" rx="76" ry="9" fill="#33473b" opacity=".16" stroke="none"/>
 <path d="M45 153q13 0 15-19 2 19 16 19-14 0-16 20-2-20-15-20Z" fill="#fff4bb" stroke-width="4"/>
 <path d="M224 162l8-14m2 24 15-5M49 198l-11-8"/>
 ${sproutActor(3,'glide')}</svg>
 <span><strong data-sprout-topic aria-live="polite">${esc(greeting)}</strong>${esc(invite)} <b aria-hidden="true">→</b></span></button>`;
}

// Only the current preview is kept, and only until the dialog closes.
export function bindSproutPreview(root,language){
 const invite=root.querySelector('[data-meet-sprout]');
 if(!invite)return;
 const explorer=invite.closest('[data-mind-explorer]');
 const [,inviteText,notice,change,fly,closing]=copy[language];
 const t=siteCopy(language),locale=questionnaireLocale(language);
 const native=language==='en'||language==='hi';
 const topics=[...explorer.querySelectorAll('[data-mind-topic]')];
 function openPreview(){
  const dialog=document.createElement('dialog');
  dialog.className='sprout-preview';
  dialog.setAttribute('aria-label',inviteText);
  const options=topics.map(button=>`<option value="${button.dataset.mindTopic}">${esc(button.textContent.trim())}</option>`).join('');
  let topic=explorer.dataset.activeTopic,answer=null;
  const render=(page,focus=true)=>{
   const index=topicQuestions[topic],question=locale.questions[index];
   const item=answer===null?null:questionGuidance({index,id:workbookQuestions[index].id,value:answer},language);
   const guide=item&&(native?answerInterpretation(item,language):localizedGuidance(language,index,item.category));
   const takeaway=item&&(native?storyLine(item,language):guide?.meaning||narrative(language).step);
   const insight=language==='en'?'What your answer suggests':language==='hi'?'आपका जवाब क्या संकेत देता है':t.history;
   const title=[question,insight,t.nextStep,closing][page];
   const source=item?`<p class="sp-source">“${esc(question)}” <strong>${esc(locale.choices[answer])}</strong></p>`:'';
   const next=label=>`<button type="button" class="sp-next" data-sp-next="${page+1}">${esc(label)} <span aria-hidden="true">→</span></button>`;
   const begin=`<button type="button" class="sp-begin" data-action="begin">${esc(language==='en'?'Start My Test':t.start)} <span aria-hidden="true">→</span></button>`;
   let body;
   if(page===0){
    body=`<div class="sp-choices" role="group" aria-labelledby="sp-question">${locale.choices.slice(0,5).map((choice,i)=>`<button type="button" data-sp-answer="${i}">${esc(choice)}</button>`).join('')}</div>`;
   }else if(page===1){
    body=`${source}<p class="sp-meaning">${esc(takeaway)}</p>${next(t.nextStep)}`;
   }else if(page===2){
    body=`<p class="sp-meaning">${esc(guide?.practice||narrative(language).step)}</p>${next(fly)}`;
   }else{
    body=`<p class="sp-meaning">${esc(native?item.step:guide?.meaning||narrative(language).step)}</p>${source}`;
   }
   dialog.innerHTML=`<header><span>${esc(notice)}</span><button type="button" data-sp-close aria-label="${esc(t.close)}">×</button></header>
    <div class="sp-layout">
    <div class="sp-scene">${comicPanel(page,item||{category:'support'},language)}
     <div aria-hidden="true" class="sp-track">${[0,1,2,3].map(i=>`<i class="${i===page?'current':''}"></i>`).join('')}</div></div>
    <div class="sp-text">
    ${page===0?`<select aria-label="${esc(t.questions)}" aria-describedby="sp-question" data-sp-topic>${options}</select>`:''}
    <h2 id="sp-question" tabindex="-1" aria-live="polite">${esc(title)}</h2>
    ${body}
    ${page?`<div class="sp-actions"><button type="button" data-sp-reset>${esc(change)}</button>${begin}</div>`:''}
    </div></div>`;
   if(!page)dialog.querySelector('select').value=topic;
   if(focus)dialog.querySelector(page?'h2':'select').focus({preventScroll:true});
   dialog.scrollTop=0;
  };
  dialog.addEventListener('change',event=>{
   if(!event.target.matches('[data-sp-topic]'))return;
   topic=event.target.value;
   dialog.querySelector('h2').textContent=locale.questions[topicQuestions[topic]];
  });
  dialog.addEventListener('click',event=>{
   const button=event.target.closest('button');
   if(!button)return;
   if(button.matches('[data-sp-close],[data-action="begin"]'))dialog.close();
   else if(button.hasAttribute('data-sp-answer')){
    answer=Number(button.dataset.spAnswer);
    render(1);
   }else if(button.hasAttribute('data-sp-next'))render(Number(button.dataset.spNext));
   else if(button.hasAttribute('data-sp-reset')){answer=null;render(0)}
  });
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  render(0,false);
  root.append(dialog);
  dialog.showModal();
  dialog.querySelector('select').focus({preventScroll:true});
  if(!native)loadExtendedCopy(language).then(()=>{
   // Update late translations without moving focus or replaying the scene.
   if(!dialog.open||answer===null)return;
   const index=topicQuestions[topic],item=questionGuidance({index,id:workbookQuestions[index].id,value:answer},language);
   const guide=localizedGuidance(language,index,item.category);
   if(guide)dialog.querySelector('.sp-meaning').textContent=dialog.querySelector('[data-scene="2"]')?guide.practice:guide.meaning;
  });
 }
 invite.addEventListener('click',openPreview);
 root.querySelector('[data-topic-preview]')?.addEventListener('click',openPreview);
}
