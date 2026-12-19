import {gateCopy} from './report-gate-copy.mjs';
import {offerCopy} from './report-offer-copy.mjs';
import {paymentCopy} from './payment-copy.mjs';
import {mapKey} from './reflection-map-view.mjs?v=3';
import {checkinPanel} from './sprout-checkin.mjs';
import {comicPanel} from './sprout-scene.mjs';
import {siteCopy} from './site-copy.mjs';
import {reportSnapshot,escapeHTML as esc,icon} from './report-concept-view.mjs?v=highlights-1';
import {accessCopy} from './report-access-copy.mjs';
import {storyLine,storyPair,storyPriority} from './reflection-story.mjs';
import {workbookChoices,workbookQuestionsFor} from './innerly-v1-model.mjs';
import {answerInterpretation} from './answer-interpretations.mjs';
import {localizedGuidance} from './extended-copy.mjs';
import {fillAreaGuidance,reportAreaNames} from './six-area-report.mjs?v=reflection-map-5';
import {narrative} from './site-narrative.mjs';
import {questionUI} from './mental-language.mjs?v=languages-1';

const returnPrompt={
 en:'If you revisit this question in a few weeks, what might you notice?',
 hi:'कुछ हफ़्ते बाद इस सवाल पर लौटें, तो क्या अलग दिख सकता है?',
 es:'Si vuelves a esta pregunta en unas semanas, ¿qué podrías notar?',
 fr:'Que remarquerais-tu en revenant à cette question dans quelques semaines ?',
 de:'Was könnte dir auffallen, wenn du diese Frage in ein paar Wochen noch einmal liest?',
 pt:'Se voltar a esta pergunta daqui a algumas semanas, o que poderá perceber?',
 it:'Se torni a questa domanda fra qualche settimana, cosa potresti notare?',
 ru:'Что вы можете заметить, если вернётесь к этому вопросу через несколько недель?',
 zh:'几周后再看这个问题，你可能会注意到什么？',
 ja:'数週間後にこの質問を振り返ると、どんなことに気づくでしょうか？',
 ko:'몇 주 후 이 질문을 다시 보면 무엇을 알아차릴 수 있을까요?',
 ar:'إذا عدت إلى هذا السؤال بعد بضعة أسابيع، فماذا قد تلاحظ؟',
 ur:'چند ہفتوں بعد اس سوال پر واپس آئیں تو آپ کو کیا نظر آ سکتا ہے؟',
 id:'Jika kamu kembali ke pertanyaan ini beberapa minggu lagi, apa yang mungkin kamu sadari?',
 tr:'Birkaç hafta sonra bu soruya dönersen ne fark edebilirsin?',
 vi:'Nếu xem lại câu hỏi này sau vài tuần, bạn có thể nhận ra điều gì?',
 bn:'কয়েক সপ্তাহ পরে এই প্রশ্নে ফিরে এলে কী খেয়াল করতে পারেন?',
 mr:'काही आठवड्यांनी या प्रश्नाकडे पुन्हा पाहिलं तर काय जाणवेल?',
 ta:'சில வாரங்களுக்குப் பிறகு இந்தக் கேள்வியை மீண்டும் பார்க்கும்போது என்ன கவனிக்கக்கூடும்?',
 te:'కొన్ని వారాల తర్వాత ఈ ప్రశ్నను మళ్లీ చూస్తే మీరేం గమనించవచ్చు?'
};

// Only the selected responses appear here. Never embed the report or its answer array.
function summaryStory(snapshot,version,language){
 const priority=storyPriority(snapshot);
 if(!priority)return '';
 const t=siteCopy(language),hi=language==='hi',native=hi||language==='en';
 const questions=workbookQuestionsFor(version),choices=workbookChoices(language);
 const [opening]=storyPair(snapshot,priority);
 // When both suggestions would be difficulties, give one some space.
 const pair=opening===priority||opening.category==='focus'&&priority.category==='focus'?[priority]:[opening,priority];
 const pages=[...pair,priority];
 const number=new Intl.NumberFormat(language);
 const headings={
  support:hi?'आपकी एक ताकत':'Something to lean on',
  focus:hi?'जहाँ मुश्किल हो सकती है':'What might feel harder',
  varies:hi?'हालात के साथ क्या बदलता है?':'What might depend on the moment'
 };
 const labels={support:t.strengths,focus:t.growth,varies:t.sometimes};
 const previous=questionUI(language,'Previous','Back','पीछे');
 const next=questionUI(language,'Next','Follow the plane','विमान के साथ चलें');
 return `<div class="snapshot-story" data-glimpse-source="${priority.id}" data-glimpse-area="${esc(reportAreaNames(version,language)[Math.floor(priority.index/6)])}">${pages.map((item,i)=>{
  const practice=i===pair.length;
  const guide=native?answerInterpretation(item,language):localizedGuidance(language,item.index,item.category);
  const same=i===1&&pair[0].category===item.category;
  const title=practice?t.nextStep:!native?labels[item.category]:same?(hi?'एक और झलक':'Another part of the picture'):headings[item.category];
  const text=practice?guide?.practice||narrative(language).step:native?storyLine(item,language):guide?.meaning||questions[item.index].texts[language];
  const forward=i===pair.length-1?t.nextStep:next;
  const source=`<strong><bdi>${item.id}</bdi> · ${esc(choices[item.value])}</strong>`;
  return `<section class="snapshot-page" aria-labelledby="snapshot-title-${i}" ${i?'hidden':''}>
   ${i===0?checkinPanel(7,language):comicPanel(practice?2:1,priority,language)}
   <div class="snapshot-copy">
    <h2 id="snapshot-title-${i}" tabindex="-1" aria-describedby="snapshot-line-${i}">${esc(title)}</h2>
    <p id="snapshot-line-${i}" ${practice?'data-localized-next-step':'data-area-meaning'}="${item.index}">${esc(text)}</p>
    ${practice?`<p class="snapshot-return">${esc(returnPrompt[language])}${source}</p>`:`<blockquote><p>“${esc(questions[item.index].texts[language])}”</p>${source}</blockquote>`}
    <div class="snapshot-turn">
     ${i?`<button type="button" data-glimpse="${i-1}" aria-label="${esc(previous)}">${icon('arrow')}</button>`:''}
     <span dir="ltr">${number.format(i+1)} / ${number.format(pages.length)}</span>
     ${practice?`<button type="button" data-glimpse="0" aria-label="${esc(accessCopy(language).summary)}">${icon('loop')}</button>`:`<button type="button" data-glimpse="${i+1}">${esc(forward)} ${icon('arrow')}</button>`}
    </div>
   </div>
  </section>`;
 }).join('')}</div>`;
}

// This illustration deliberately has no answer data, hidden prose or paid HTML.
// Removing the blur reveals only decorative paths and empty line shapes.
function previewArtwork(){
 return `<div class="teaser-paper" aria-hidden="true">
  <svg viewBox="0 0 300 154" fill="none" stroke-linecap="round">
   <path d="M20 20H118M20 34H74" stroke="#235b4b" stroke-width="7"/>
   <g class="teaser-soft">
    <circle cx="81" cy="98" r="36" stroke="#badbd0" stroke-width="21" stroke-dasharray="33 4.7"/>
    ${['#65af87','#f7b365','#82b8cd','#da8f9b','#75b190','#eabc64'].map((color,i)=>`<circle cx="81" cy="62" r="7" fill="${color}" transform="rotate(${60*i} 81 98)"/>`).join('')}
    ${[0,1,2].map(i=>`<g transform="translate(150 ${50+35*i})"><path d="M0 0H104M0 12H69" stroke="#76948b" stroke-width="7"/><circle cx="-16" r="5" fill="${['#88b579','#e0a36a','#ab95c7'][i]}"/></g>`).join('')}
   </g>
  </svg>
  <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v3"/></svg></span>
 </div>`;
}

function previewOffer(language,state){
 const c=gateCopy(language),pay=paymentCopy(language),access=accessCopy(language);
 const [map,,plan]=offerCopy(language).chapters;
 if(state==='checking')return `<p role="status">${esc(siteCopy(language).loading)}</p>`;
 if(state==='pending'||state==='error')return `<div class="snapshot-offer"><p role="status">${esc(state==='pending'?pay.pending:pay.failed)}</p>
  <button class="mh-secondary" data-action="retry-report">${esc(pay.check)}</button></div>`;
 const subscribed=state==='subscription';
 return `<section class="snapshot-offer report-teaser">
  ${previewArtwork()}
  <div><h2>${esc(c.inside)}</h2>
  <ul><li>${esc(map[0])}</li><li>${esc(plan[0])}</li></ul>
  <p>${esc(subscribed?c.subscription:access.caption)}</p>
  <div class="snapshot-actions"><button class="mh-primary" data-action="full-report">${esc(subscribed?access.view:state==='test'?c.test+' · $0':pay.choose)} ${icon('arrow')}</button><button class="mh-secondary" data-action="print">${icon('print')}${esc(access.download)}</button></div>
  </div></section>`;
}

export function summaryMarkup(report,language='en',snapshot=reportSnapshot(report.answers,language,{allowSkips:true}),state='locked'){
 const t=siteCopy(language),copy=accessCopy(language);
 const {counts}=snapshot;
 const items=[['support',t.strengths],['focus',t.growth],['varies',t.sometimes]];
 const number=new Intl.NumberFormat(language);
 const date=new Intl.DateTimeFormat(language,{dateStyle:'long'}).format(new Date(report.createdAt));
 const story=summaryStory(snapshot,report.version,language);
 return `<section class="report-snapshot" data-free-summary>
  <div class="snapshot-heading"><span class="summary-tag">${esc(gateCopy(language).free)}</span><h1>${esc(copy.summary)}</h1><time>${esc(date)}</time></div>
  <div class="snapshot-totals">
   <strong>${esc(t.history)} · ${number.format(counts.support+counts.focus+counts.varies)}</strong>
   <div class="snapshot-bar" aria-hidden="true">${items.map(([key])=>`<i class="${key}" style="flex:${counts[key]}"></i>`).join('')}</div>
   <dl>${items.map(([key,label])=>`<div><dt>${mapKey(key)}${esc(label)}</dt><dd>${number.format(counts[key])}</dd></div>`).join('')}</dl>
  </div>
  ${story}
  <p class="snapshot-limit">${esc(narrative(language).limits)}</p>
  ${previewOffer(language,state)}
  <p id="mh-report-status" role="status"></p>
  <button class="mh-link" data-action="history">${esc(t.reports)}</button>
 </section>`;
}

export function mountSummary(root,report,language='en',state='locked'){
 const snapshot=reportSnapshot(report.answers,language,{allowSkips:true});
 root.innerHTML=summaryMarkup(report,language,snapshot,state);
 const summary=root.querySelector('[data-free-summary]');
 fillAreaGuidance(summary,snapshot,language);
 const pages=summary.querySelectorAll('.snapshot-page');
 summary.addEventListener('click',event=>{
  const button=event.target.closest('[data-glimpse]');
  if(!button)return;
  const page=pages[Number(button.dataset.glimpse)];
  pages.forEach(other=>other.hidden=other!==page);
  page.querySelector('h2').focus({preventScroll:true});
  const top=page.getBoundingClientRect().top;
  const header=document.querySelector('.mh-header')?.getBoundingClientRect().bottom||0;
  if(top<header)window.scrollBy({top:top-header-12,behavior:'instant'});
 });
}
