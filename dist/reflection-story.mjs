import {currentProfile} from './current-profile.mjs';
import {comicPanel} from './sprout-scene.mjs';
import {siteCopy} from './site-copy.mjs';
import {narrative} from './site-narrative.mjs';
import {answerInterpretation} from './answer-interpretations.mjs';
import {localizedGuidance} from './extended-copy.mjs';
import {nextStepAction} from './next-step-copy.mjs?v=2';
import {workbookChoices,workbookQuestionsFor} from './innerly-v1-model.mjs';

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
// Helpful direction of each statement, including reverse-worded ones.
// The existing response group determines how the description is framed.
const topics=[
 'Tracing a change in your mood back to its cause','Telling feelings and facts apart','Making sense of a strong reaction',
 'Recognising when the past colours the present','Learning from a disagreement','Checking your first impression',
 'Letting a past mistake rest','Seeing a disappointment from another angle','Being kind to yourself after a mistake',
 'Changing your mind when you learn something new','Keeping an uncertain outcome open','Trying another approach',
 'Pausing before reacting in anger','Giving yourself time to respond when upset','Sitting with a feeling before trying to fix it',
 'Returning to everyday tasks after an upset','Finding something that helps you settle','Expressing hurt without blame',
 'Thinking through who a choice might affect','Slowing down before a quick decision','Making a choice despite the fear of getting it wrong',
 'Taking a step without knowing the outcome','Reconsidering a decision','Letting your priorities guide a choice',
 'Listening for another point of view','Hearing feedback before defending yourself','Putting a need into words',
 'Asking what someone meant','Acknowledging when you’ve hurt someone','Saying no to an uncomfortable request',
 'Spotting a first step in a difficult problem','Letting go of a worry that’s outside your control','Adjusting when plans change',
 'Making room for everyday needs under stress','Asking for help when things feel difficult','Taking a lesson from a setback'
];

// Use the same response for the free glimpse, full story and printout.
// Earlier workbook versions allowed skips. Never interpret a skipped item.
export function storyPriority(snapshot){
 const complete=snapshot.items.every(item=>item.category!=='unanswered');
 return (complete&&currentProfile(snapshot).priority)||snapshot.areas.find(area=>area.next)?.next;
}

export function storyPair(snapshot,priority){
 const other=item=>item.index!==priority.index&&item.category!=='unanswered';
 const nearby=snapshot.areas[Math.floor(priority.index/6)].items.filter(other);
 const available=snapshot.items.filter(other);
 const opening=nearby.find(item=>item.category==='support')||available.find(item=>item.category==='support')||nearby[0]||available[0]||priority;
 return [opening,priority];
}

export function storyLine(item,language){
 if(language==='hi')return answerInterpretation(item,language).meaning;
 const topic=topics[item.index];
 if(item.category==='support')return `${topic} may be a strength you can draw on.`;
 if(item.category==='varies')return `${topic} may come more easily in some situations than others.`;
 return `${topic} might take a little more effort.`;
}

export function reflectionStory(snapshot,version,language,priority,changed){
 if(!priority)return '';
 const hi=language==='hi',local=language!=='en'&&!hi;
 const t=siteCopy(language),n=narrative(language);
 const say=(en,hindi,fallback)=>local?fallback:hi?hindi:en;
 const [first,second]=storyPair(snapshot,priority);
 const questions=workbookQuestionsFor(version),choices=workbookChoices(language);
 const group=item=>({support:t.strengths,focus:t.growth,varies:t.sometimes})[item.category];
 const chapterNames=[say('What stands out','पहली झलक',group(first)),say('A closer look','ज़रा और देखें',group(second)),say('Try a step','एक कदम',t.nextStep),say('Check back','फिर मिलें',t.compare)];
 const action=nextStepAction(second.index,language);
 const reminder=action?`<div class="story-reminder" hidden><strong>You chose to try</strong><ul>${action.steps.map(step=>`<li hidden>${esc(step)}</li>`).join('')}</ul></div>`:'';
 const evidence=item=>`<button class="story-answer" type="button" data-source-question="${item.index}" aria-controls="report-answer-lab">
 <span>“${esc(questions[item.index].texts[language])}”</span><strong>${item.id} · ${esc(choices[item.value])} <span aria-hidden="true">↗</span></strong></button>`;
 const guide=item=>localizedGuidance(language,item.index,item.category);
 const line=item=>`<p data-area-meaning="${item.index}">${esc(local?guide(item)?.meaning||group(item):storyLine(item,language))}</p>`;
 const recap=say('What would you ask your future self about this answer? Come back in a few weeks, if you like, and see what still feels true.','चाहें तो कुछ हफ़्तों बाद फिर आएँ। क्या आपका जवाब वही होगा? देखें कि क्या बदला और क्या अब भी वैसा ही लगता है।',n.compatible);
 const titles=[
 first.category==='support'?say('Something to lean on','एक सहारा',group(first)):say('Start with one answer','एक जवाब से शुरुआत',group(first)),
 second.category==='focus'?say('Where it might get tricky','जहाँ मुश्किल हो सकती है',group(second)):say('What feels familiar?','क्या जाना-पहचाना लगता है?',group(second)),
 action?.title||t.nextStep,say('Leave a page for later','अगला पन्ना फिर कभी',t.compare)];
 const practice=action?`<p>${esc(second.step)}</p><div class="story-practice"><small>Pick a step to stamp Sprout’s note. Your picks last for this preview.</small>${action.steps.map(step=>`<label><input type="checkbox">${esc(step)}</label>`).join('')}</div>`:
 `<p data-localized-next-step="${second.index}">${esc(local?guide(second)?.practice||n.step:answerInterpretation(second,language).practice)}</p>`;
 const bodies=[line(first)+evidence(first),(first===second?`<p>${esc(local?n.step:second.step)}</p>`:line(second))+evidence(second),
 practice+`<button class="story-source" type="button" data-source-question="${second.index}" aria-controls="report-answer-lab">${esc(say('See the answer behind this step','इस कदम का आधार देखें',t.view))} · ${second.id} ↗</button>`,
 `${reminder}<p>${esc(recap)}</p>${evidence(second)}`];
 return `<div class="reflection-story" id="reflection-story" data-story>
 <div class="story-chapters">${chapterNames.map((name,i)=>`<button type="button" data-story-page="${i}" aria-controls="story-page-${i}" ${i===0?'aria-current="step"':''}><b>${i+1}</b> ${esc(name)}</button>`).join('')}</div>
 ${titles.map((title,i)=>`<section class="${i===2?'report-next-step ':''}story-page" ${i===2?`data-next-step-source="${second.index}"`:''} id="story-page-${i}" aria-labelledby="story-title-${i}" ${i?'hidden':''}>
 ${comicPanel(i,second,language)}
 <div class="story-copy">
 <h2 tabindex="-1" id="story-title-${i}">${esc(title)}</h2>
 ${bodies[i]}
 <div class="story-controls">${i?`<button type="button" data-story-page="${i-1}" aria-label="${esc(chapterNames[i-1])}">←</button>`:''}
 ${i<3?`<button type="button" data-story-page="${i+1}">${esc(chapterNames[i+1])} <span aria-hidden="true">→</span></button>`:`<button type="button" data-story-page="0">↺ ${esc(say('Read again','फिर पढ़ें',chapterNames[0]))}</button>`}</div>
 </div></section>`).join('')}
 <div class="story-foot"><span>${esc(changed?say('Temporary preview. Saved answers stay unchanged.','अस्थायी झलक। सेव किए जवाब नहीं बदलेंगे।',n.limits):say('For personal reflection only. This isn’t a diagnosis.','केवल आत्मचिंतन के लिए। यह निदान नहीं है।',n.limits))}</span><a href="#six-areas">${esc(say('Explore the chart and answers','चार्ट और जवाब देखें',t.areas))} ↓</a></div></div>`;
}
