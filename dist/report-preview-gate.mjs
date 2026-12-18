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

export function summaryMarkup(report,language='en',snapshot=reportSnapshot(report.answers,language,{allowSkips:true})){
 const t=siteCopy(language),copy=accessCopy(language);
 const {counts}=snapshot;
 const items=[['support',t.strengths],['focus',t.growth],['varies',t.sometimes]];
 const number=new Intl.NumberFormat(language);
 const date=new Intl.DateTimeFormat(language,{dateStyle:'long'}).format(new Date(report.createdAt));
 const story=summaryStory(snapshot,report.version,language);
 return `<section class="report-snapshot" data-free-summary>
  <div class="snapshot-heading"><h1>${esc(copy.summary)}</h1><time>${esc(date)}</time></div>
  ${story}
  <details class="snapshot-totals" ${story?'':'open'}>
   <summary>${esc(language==='en'?'Answers by group':language==='hi'?'समूह के अनुसार जवाब':t.history)} · ${number.format(counts.support+counts.focus+counts.varies)}</summary>
   <div class="snapshot-bar" aria-hidden="true">${items.map(([key])=>`<i class="${key}" style="flex:${counts[key]}"></i>`).join('')}</div>
   <dl>${items.map(([key,label])=>`<div><dt>${mapKey(key)}${esc(label)}</dt><dd>${number.format(counts[key])}</dd></div>`).join('')}</dl>
  </details>
  <p class="snapshot-limit">${esc(narrative(language).limits)}</p>
  <div class="snapshot-offer">
   <p>${esc(language==='hi'?'पूरी रिपोर्ट में सभी छह पहलुओं के जवाब और उन्हें समझने के लिए सुझाव देखें।':language==='en'?'Explore all six areas in the full report, with your answers and more ideas to try.':copy.caption)}</p>
   <div class="snapshot-actions"><button class="mh-primary" data-action="full-report">${esc(copy.view)} ${icon('arrow')}</button><button class="mh-secondary" data-action="print">${icon('print')}${esc(copy.download)}</button></div>
  </div>
  <p id="mh-report-status" role="status"></p>
  <button class="mh-link" data-action="history">${esc(t.reports)}</button>
 </section>`;
}

export function mountSummary(root,report,language='en'){
 const snapshot=reportSnapshot(report.answers,language,{allowSkips:true});
 root.innerHTML=summaryMarkup(report,language,snapshot);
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
