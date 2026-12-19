import {sproutScene,sproutReplay} from './sprout-scene.mjs';
import {historyCopy,historyMoment,frequencyChange} from './history-story-copy.mjs';
import {comparisonCopy} from './comparison-copy.mjs';
import {questionGuidance} from './innerly-v1-guidance.mjs';
import {answerInterpretation} from './answer-interpretations.mjs';
import {localizedGuidance,loadExtendedCopy} from './extended-copy.mjs';
import {siteCopy} from './site-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {interactions} from './locale-interaction.mjs';
import {questionUI} from './mental-language.mjs';
import {workbookChoices,workbookQuestionsFor} from './innerly-v1-model.mjs';
import {reportAreaNames} from './six-area-report.mjs?v=reflection-map-5';

const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const skies=['#b9ede5','#ffd9ab','#dcd7ff','#bce4fa','#ffcfd1','#cfeab8'];
const stamps=[
 '<circle r="12" fill="#ffce53"/><path d="M0-20v3M0 17v3M-20 0h3M17 0h3M-14-14l2 2m24 24 2 2m-28 0 2-2m24-24 2-2"/>',
 '<path d="m0-19 6 12 14 2-10 10 2 14L0 12l-12 7 2-14-10-10 14-2Z" fill="#ffdb61"/>',
 '<path d="M0 17C-40-5-14-27 0-11 14-27 40-5 0 17Z" fill="#ff91a6"/>',
 '<path fill="#a6d7ff" d="M-18 1 2-19 17-4 0 14Z"/><path d="M-18 1 17-4M2-19 0 14q5 5-8 8"/>',
 '<circle cx="-8" r="12" fill="#ffad83"/><circle cx="8" r="12" fill="#ffdf79"/>',
 '<path d="M0 18V0Q-19 2-18-15 0-15 0 0 0-15 18-15 19 2 0 0" fill="#8cd6a1"/>'
];
function postcards(page){
 const photo=(x,y,tilt,night)=>`<g transform="translate(${x} ${y}) rotate(${tilt})">
  <g class="memory-print">
   <rect x="-49" y="0" width="98" height="117" rx="5" fill="#fffcf3"/>
   <rect x="-40" y="10" width="80" height="78" rx="2" fill="${night?'#8886d5':'#ffb58e'}"/>
   <g transform="translate(2 39)" stroke-width="2.8">${night?'<path d="M-4-19a19 19 0 1 0 22 23Q-5 5-4-19Z" fill="#fff5c6"/><path d="M16-18v12m-6-6h12" stroke="#fff6bd"/>':stamps[page]}</g>
   <path d="M-40 66-20 52 1 69 21 59 40 73v15h-80Z" stroke-width="2.6" fill="${night?'#c5b5f7':'#a6dcc2'}"/>
   <path d="M-40 79q20 6 44-4t36-2v15h-80Z" stroke-width="2.6" fill="${night?'#a6d8f9':'#74c6bc'}"/>
   <path d="M-20 102h40" stroke-width="5" stroke="#c9c7bf"/>
  </g>
  <rect x="-7" y="-15" width="14" height="30" rx="3" fill="#ffcd67"/>
 </g>`;
 return `<path d="M-4 79Q84 4 174 61T368 43" stroke-dasharray="4 10" class="sprout-trail"/>
 <g transform="translate(351 43) rotate(-8)"><g class="memory-plane">
  <path d="M-46-15 48-19-8 26-14 3Z" fill="#fffef8"/><path d="M-14 3 48-19-1 12-8 26Z" fill="#72d9be"/><path d="M-1 12 22 21 48-19Z" fill="#fff"/>
 </g></g>
 <path d="M193 231Q225 60 466 101" stroke-width="4"/>
 ${photo(247,130,-13,false)}${photo(369,95,9,true)}`;
}
function scene(page,locale,reading=false){
 const pose=reading?[0,1,2,1,0,3][page]:0;
 const route=['glide','loop','wind','fork','glide','glide'][page];
 const paper=!reading||page===0||page===4?postcards(page):undefined;
 return `<div class="story-art" data-scene="${pose}">${sproutScene(pose,route,{skyColor:skies[page],paper})}${sproutReplay(locale)}</div>`;
}

export function historyHero(data,locale,{signedIn,hasReports}){
 const t=siteCopy(locale),copy=historyCopy(locale),n=narrative(locale);
 const count=data.rows.length,en=locale==='en';
 const pair=count>1;
 const title=pair?(en?'What changed between tests?':locale==='hi'?'दोनों बार के जवाबों में क्या बदला?':copy.returning):count?copy.returning:copy.cover;
 const explore=pair?(en?'Compare six answers':locale==='hi'?'छह जवाबों की तुलना करें':t.history):(en||locale==='hi'?copy.open:t.history);
 const description=count>1?copy.two:count?copy.one:!en?n.saved:signedIn
  ?'Start with how you feel today. After two check-ins with the same questions and language, Sprout can show your answers side by side.'
  :'Sign in to revisit your reports with Sprout. Take the test again when you’re ready to see which answers have changed and which feel familiar.';
 return `<div class="history-book">
  <div class="memory-art">${scene(0,locale)}</div>
  <div class="memory-content">
   <h1>${esc(t.reports)}</h1>
   <div data-memory-cover>
    <h2>${esc(title)}</h2>
    <p>${esc(description)}</p>
   </div>
   ${count?`<div class="memory-reader" hidden>
     <div class="memory-page" tabindex="-1" aria-live="polite" aria-atomic="true"></div>
     <div class="memory-nav">
      <button type="button" data-memory="prev" aria-label="${esc(questionUI(locale,'Previous','Previous','पिछला'))}">←</button>
      <bdi></bdi>
      <button type="button" data-memory="next"></button>
      <button type="button" data-memory="close">${esc(t.close)}</button>
     </div>
    </div>`:''}
   <div class="memory-actions">
    ${signedIn?'':`<button class="memory-start" data-cloud-action="signin">${en?'Sign in to my reports':esc(t.signIn)} <span aria-hidden="true">→</span></button>`}
    ${count?`<button type="button" class="memory-start" data-memory="open">${esc(explore)} <span aria-hidden="true">→</span></button>`:''}
    <button class="${signedIn&&!count?'memory-start':'memory-secondary'}" data-action="new-test">${esc(hasReports?copy.again:t.start)} <span aria-hidden="true">→</span></button>
   </div>
   ${count>1?`<a href="#report-comparison">${esc(en?'Compare all 36 answers':locale==='hi'?'सभी 36 जवाबों की तुलना करें':t.compare)} ↓</a>`:''}
   ${!signedIn&&en?'<small>Sign in with Google or email</small>':''}
  </div>
 </div>`;
}

// Use a stable question per area, independent of answer values and direction.
export function memoryPage({rows,version,language,from,to},locale,page){
 const index=page*6;
 const question=workbookQuestionsFor(version)[index];
 const choices=workbookChoices(language);
 const sameDay=from!==to&&new Date(from.createdAt).toDateString()===new Date(to.createdAt).toDateString();
 const dates=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:sameDay?'short':undefined});
 const words=interactions(locale);
 const reports=rows.length===1?[from]:[from,to];
 const direction=['ar','ur'].includes(language)?'rtl':'ltr';
 const t=siteCopy(locale),comparison=comparisonCopy(locale);
 const item=questionGuidance({index,id:question.id,value:to.answers[index]},locale);
 const moment=historyMoment(locale,page);
 const guide=moment?answerInterpretation(item,locale):localizedGuidance(locale,index,item.category);
 const area=reportAreaNames(version,locale)[page];
 const label=reports.length===1?(moment?area:t.history):from.answers[index]===item.value?comparison.same:comparison.changed;
 const title=moment?.[0]||area;
 const change=frequencyChange(locale,page,from.answers[index],item.value);
 const evidence=locale==='en'?'See the question':locale==='hi'?'सवाल देखें':t.questions;
 return `<strong>${esc(label)}</strong>
  <h2>${esc(title)}</h2>
  <p class="memory-meaning" data-reading>${esc(change||guide?.meaning||narrative(locale).step)}</p>
  <dl>${reports.map((r,i)=>`<div>
   <dt>${reports.length>1?esc(i?words.to:words.from):esc(t.date)}
    <time datetime="${esc(r.createdAt)}">${esc(dates.format(new Date(r.createdAt)))}</time></dt>
   <dd lang="${language}" dir="${direction}">${esc(choices[r.answers[index]])}</dd>
  </div>`).join('')}</dl>
  <details class="memory-source"><summary>${esc(evidence)} · <bdi>${esc(question.id)}</bdi></summary>
   <p lang="${language}" dir="${direction}">${esc(question.texts[language])}</p></details>
  <div class="memory-try"><strong>${esc(t.nextStep)}</strong>
   <p data-memory-step>${esc(moment?.[1]||guide?.practice||narrative(locale).step)}</p></div>`;
}

export function bindHistoryBook(root,data,locale){
 const book=root.querySelector('.history-book');
 const open=book?.querySelector('[data-memory="open"]');
 if(!open)return;
 const comparison=root.querySelector('#report-comparison .comparison-selectors');
 if(comparison){
  const revisit=document.createElement('button');
  revisit.type='button';
  revisit.className='mh-secondary memory-revisit';
  revisit.textContent=open.textContent.replace('→','').trim()+' ↑';
  revisit.addEventListener('click',()=>{
   open.click();
   book.scrollIntoView({block:'start',behavior:'instant'});
  });
  root.querySelector('#report-comparison').append(revisit);
 }
 const cover=book.querySelector('[data-memory-cover]'),reader=book.querySelector('.memory-reader');
 const number=new Intl.NumberFormat(locale);
 let page=0;
 book.addEventListener('click',event=>{
  const action=event.target.closest('[data-memory]')?.dataset.memory;
  if(!action)return;
  const closed=action==='close'||(action==='next'&&page===5);
  page=action==='open'||closed?0:Math.max(0,page+(action==='next'?1:-1));
  book.querySelector('.memory-actions').hidden=!closed;
  const link=book.querySelector('.memory-content>a');
  if(link)link.hidden=!closed;
  reader.hidden=closed;
  cover.hidden=open.hidden=!closed;
  book.querySelector('.memory-art').innerHTML=scene(page,locale,!closed);
  reader.querySelector('.memory-page').innerHTML=closed?'':memoryPage(data,locale,page);
  reader.querySelector('.memory-nav bdi').textContent=number.format(page+1)+' / '+number.format(6);
  reader.querySelector('[data-memory="prev"]').disabled=page===0;
  const next=reader.querySelector('[data-memory="next"]');
  const forward=locale==='ar'||locale==='ur'?' ←':' →';
  next.textContent=page===5?siteCopy(locale).close+' ✓':questionUI(locale,'Next','Next','अगला')+forward;
  reader.querySelector('[data-memory="close"]').hidden=page===5;
  if(closed){open.focus();book.scrollIntoView({block:'start',behavior:'instant'});return;}
  const content=reader.querySelector('.memory-page');
  content.focus({preventScroll:true});
  book.scrollIntoView({block:'start',behavior:'instant'});
  if(!historyMoment(locale,page)){
   const index=page*6,meaning=content.querySelector('[data-reading]');
   loadExtendedCopy(locale).then(()=>{
    if(!meaning.isConnected)return;
    const item=questionGuidance({index,id:workbookQuestionsFor(data.version)[index].id,value:data.to.answers[index]},locale);
    const guide=localizedGuidance(locale,index,item.category);
    if(guide){
     meaning.textContent=guide.meaning;
     content.querySelector('[data-memory-step]').textContent=guide.practice;
    }
   });
  }
 });
}
