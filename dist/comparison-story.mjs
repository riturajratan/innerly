import {escapeHTML as esc,reportSnapshot} from './report-concept-view.mjs';
import {workbookQuestionsFor,workbookChoices} from './innerly-v1-model.mjs';
import {reportAreaNames,fillAreaGuidance} from './six-area-report.mjs?v=reflection-map-5';
import {storyLine} from './reflection-story.mjs';
import {answerInterpretation} from './answer-interpretations.mjs';
import {siteCopy} from './site-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {questionUI,languageDirection} from './mental-language.mjs';
import {interactions} from './locale-interaction.mjs';
import {comparisonCopy,changeLine} from './comparison-copy.mjs';
import {kiteScene} from './comparison-kite.mjs';

// The caller supplies comparisonData's compatible, chronologically ordered pair.
// Compare exact frequencies. The later report's existing category guides the
// first practice, including for reverse-worded items and unchanged answers.
export function storyGroups({from,to},locale){
 const snapshot=reportSnapshot(to.answers,locale);
 const groups={changed:[],same:[]};
 for(const item of snapshot.items){
  groups[from.answers[item.index]===item.value?'same':'changed'].push(item);
 }
 const rank={focus:0,varies:1,support:2};
 for(const list of Object.values(groups))list.sort((a,b)=>rank[a.category]-rank[b.category]||a.index-b.index);
 return {snapshot,groups};
}

export function comparisonStory({changed},locale){
 const c=comparisonCopy(locale),t=siteCopy(locale),number=new Intl.NumberFormat(locale);
 const group=(key,total)=>`<button type="button" data-difference="${key}" aria-pressed="false" aria-controls="comparison-page" ${total?'':'disabled'}>
  <span>${esc(c[key])}</span><b>${number.format(total)}</b></button>`;
 const nav=(key,label,arrow)=>`<button type="button" data-turn="${key}" aria-label="${esc(label)}">${arrow}</button>`;
 return `<div class="compare-story">
  <div class="compare-switch">
   ${group('changed',changed)}${group('same',36-changed)}
  </div>
  <div class="compare-panel">
   <div class="compare-art">${kiteScene(changed?'changed':'same',locale)}</div>
   <div class="compare-body">
    <div id="comparison-page" aria-live="polite" aria-atomic="true" tabindex="-1"><p class="compare-intro">${esc(c.intro)}</p></div>
    <div class="compare-nav" hidden>
     <div class="compare-turns">
      ${nav('prev',questionUI(locale,'Previous','Previous','पिछला'),'←')}<bdi></bdi>
      ${nav('next',questionUI(locale,'Next','Next','अगला'),'→')}
     </div>
     <button type="button" data-practice aria-controls="comparison-page">${esc(c.step)}</button>
     <button type="button" data-hide-comparison>${esc(t.close)}</button>
    </div>
   </div>
  </div>
  <p class="compare-note">${esc(c.note)}</p>
 </div>`;
}

export function comparisonPage({from,to,version,language},item,locale,practice){
 const {index,category}=item;
 const c=siteCopy(locale),words=interactions(locale);
 const question=workbookQuestionsFor(version)[index].texts[language];
 const direction=languageDirection(language),labels=workbookChoices(language);
 const area=reportAreaNames(version,locale)[Math.floor(index/6)];
 const sameDay=new Date(from.createdAt).toDateString()===new Date(to.createdAt).toDateString();
 const dates=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:sameDay?'short':undefined});
 const pair=[from,to].map((row,i)=>`<div>
  <dt>${esc(i?words.to:words.from)} <time datetime="${esc(row.createdAt)}">${esc(dates.format(new Date(row.createdAt)))}</time></dt>
  <dd lang="${language}" dir="${direction}">${esc(labels[row.answers[index]])}</dd>
 </div>`).join('');
 const editorial=locale==='en'||locale==='hi';
 const meaning=locale==='en'&&item.value!==from.answers[index]
  ?changeLine(item,from.answers[index])
  :editorial?storyLine(item,locale):{focus:c.growth,support:c.strengths,varies:c.sometimes}[category];
 const action=editorial?answerInterpretation(item,locale).practice:narrative(locale).step;
 return `<strong class="compare-topic">${esc(area)} · <bdi>${item.id}</bdi></strong>
  <h3 lang="${language}" dir="${direction}">${esc(question)}</h3>
  <dl class="compare-pair">${pair}</dl>
  ${practice?`<div class="compare-practice"><strong>${esc(c.nextStep)}</strong><p data-area-practice="${index}">${esc(action)}</p></div>`:
    `<p data-area-meaning="${index}">${esc(meaning)}</p>`}`;
}

export function bindComparison(root,data,locale){
 const section=root.querySelector('#report-comparison');
 const story=section?.querySelector('.compare-story');
 if(!story||data.rows.length<2)return;
 const {snapshot,groups}=storyGroups(data,locale);
 const number=new Intl.NumberFormat(locale);
 const page=story.querySelector('#comparison-page'),art=story.querySelector('.compare-art');
 const intro=page.innerHTML,nav=story.querySelector('.compare-nav'),step=nav.querySelector('[data-practice]');
 const initial=data.changed?'changed':'same';
 const positions={changed:0,same:0};
 let current=null,practice=false;
 function show(key,tryStep=false){
  current=key;
  practice=tryStep;
  story.classList.toggle('is-practice',practice);
  for(const button of story.querySelectorAll('[data-difference]')){
   button.setAttribute('aria-pressed',String(button.dataset.difference===key));
  }
  nav.hidden=!key;
  art.innerHTML=kiteScene(practice?'step':key||initial,locale);
  if(!key){page.innerHTML=intro;return;}
  const list=groups[key],position=positions[key],item=list[position];
  page.innerHTML=comparisonPage(data,item,locale,practice);
  fillAreaGuidance(page,snapshot,locale);
  nav.querySelector('.compare-turns').hidden=list.length===1;
  nav.querySelector('bdi').textContent=number.format(position+1)+' / '+number.format(list.length);

  step.textContent=practice?siteCopy(locale).history:comparisonCopy(locale).step;
 }
 story.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {difference,turn}=button.dataset;
  if(difference){show(difference);return;}
  if(!current)return;
  if(turn){
   const length=groups[current].length;
   positions[current]=(positions[current]+(turn==='next'?1:-1)+length)%length;
   show(current);
  }
  if(button===step){
   show(current,!practice);
   story.querySelector('.compare-body').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  if(button.hasAttribute('data-hide-comparison')){
   const previous=current;
   show(null);
   story.querySelector(`[data-difference="${previous}"]`).focus();
  }
 });

 // Make every row in the evidence table a direct route back to its practice.
 const words=interactions(locale);
 const rows=section.querySelectorAll('tbody tr');
 rows.forEach((row,index)=>{
  const th=row.querySelector('th');
  row.cells[1].dataset.label=words.from;
  row.cells[2].dataset.label=words.to;
  const button=document.createElement('button');
  button.type='button';
  button.className='compare-source';
  button.textContent=th.textContent;
  button.lang=data.language;
  button.dir=languageDirection(data.language);
  button.setAttribute('aria-controls','comparison-page');
  button.addEventListener('click',()=>{
   const key=data.from.answers[index]===data.to.answers[index]?'same':'changed';
   positions[key]=groups[key].findIndex(item=>item.index===index);
   show(key);
   page.focus({preventScroll:true});
   story.scrollIntoView({block:'start',behavior:'instant'});
  });
  th.replaceChildren(button);
 });
 root.querySelector('a[href="#report-comparison"]')?.addEventListener('click',event=>{
  // A hash navigation invokes the app router, rebuilding the reader on arrival.
  event.preventDefault();
  if(!current)show(initial);
  section.tabIndex=-1;
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start',behavior:'instant'});
 });

}
