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

// Same question order as the workbook. Ask, rather than assuming an event happened.
const prompts=[
 ['What changed your mood?', 'मन क्यों बदला?'],
 ['A feeling or a fact?', 'एहसास है या तथ्य?'],
 ['What made that feeling so strong?', 'भावना इतनी गहरी क्यों थी?'],
 ['Is the past colouring today?', 'क्या बीती बात आज पर असर डाल रही है?'],
 ['What can a disagreement teach you?', 'अनबन से क्या सीख सकते हैं?'],
 ['Is there more to the story?', 'क्या बात का दूसरा पहलू भी है?'],
 ['Does an old mistake keep coming back?', 'क्या पुरानी गलती बार-बार याद आती है?'],
 ['Could you see it another way?', 'क्या इसे अलग तरह से देख सकते हैं?'],
 ['How do you talk to yourself after a mistake?', 'गलती के बाद खुद से क्या कहते हैं?'],
 ['What could change your mind?', 'आपकी राय कब बदलती है?'],
 ['What if the worst is only one possibility?', 'क्या कुछ और भी हो सकता है?'],
 ['What else could you try?', 'और क्या आज़मा सकते हैं?'],
 ['Is there room for a pause?', 'क्या गुस्से में थोड़ा रुक पाते हैं?'],
 ['How soon do you want to reply?', 'जवाब देने की कितनी जल्दी होती है?'],
 ['Can you sit with a feeling?', 'क्या भावना को बस महसूस कर सकते हैं?'],
 ['What brings you back to your day?', 'मन फिर काम में कैसे लगता है?'],
 ['What helps you settle?', 'मन को सुकून किससे मिलता है?'],
 ['How do you tell someone you’re hurt?', 'चोट लगी तो कैसे बताएँगे?'],
 ['Who else might your choice affect?', 'आपके फैसले का असर और किस पर पड़ेगा?'],
 ['Does this decision need to be quick?', 'क्या फैसला अभी ज़रूरी है?'],
 ['What if you pick the wrong option?', 'अगर चुनाव गलत हुआ तो?'],
 ['Can you start before you’re sure?', 'नतीजा जाने बिना शुरुआत कर सकते हैं?'],
 ['Is it time to rethink a choice?', 'क्या फैसले पर फिर सोचने का समय है?'],
 ['What matters most in this choice?', 'इस चुनाव में सबसे ज़रूरी क्या है?'],
 ['What does the other person see?', 'सामने वाले को क्या दिखता है?'],
 ['Can you hear the feedback first?', 'क्या पहले पूरी बात सुन पाते हैं?'],
 ['How do you ask for what you need?', 'अपनी ज़रूरत कैसे बताते हैं?'],
 ['What did they mean by that?', 'उनकी बात का मतलब क्या था?'],
 ['What if your words hurt someone?', 'अगर आपकी बात से किसी को चोट लगी तो?'],
 ['How easy is it to say no?', 'मना करना कितना आसान है?'],
 ['Where do you start when a problem feels big?', 'बड़ी मुश्किल हो तो शुरुआत कहाँ से करें?'],
 ['What if it’s out of your hands?', 'और जो आपके बस में न हो?'],
 ['What if the plan changes?', 'अगर योजना बदल जाए तो?'],
 ['What do you need on a stressful day?', 'तनाव भरे दिन में आपको क्या चाहिए?'],
 ['Who could lend a hand?', 'किससे मदद ले सकते हैं?'],
 ['What could you take from a setback?', 'नाकाम कोशिश से क्या सीख सकते हैं?']
];

export function reflectionStory(snapshot,version,language,priority,changed){
 if(!priority)return '';
 const hi=language==='hi',local=language!=='en'&&!hi;
 const t=siteCopy(language),n=narrative(language);
 const say=(en,hindi,fallback)=>local?fallback:hi?hindi:en;
 const [first,second]=storyPair(snapshot,priority);
 const questions=workbookQuestionsFor(version),choices=workbookChoices(language);
 const group=item=>({support:t.strengths,focus:t.growth,varies:t.sometimes})[item.category];
 const chapterNames=[
  first.category==='support'?say('Your strength','आपकी ताकत',group(first)):say('Your answer','आपका जवाब',group(first)),
  second.category==='focus'?say('The challenge','चुनौती',group(second)):say('Look closer','थोड़ा और',group(second)),
  say('Pick a step','कदम चुनें',t.nextStep),say('Your note','आपका नोट',t.compare)
 ];
 const guide=item=>localizedGuidance(language,item.index,item.category);
 const prompt=item=>local?(guide(item)?.title||group(item)):prompts[item.index][hi?1:0];
 const line=item=>{
  if(local)return guide(item)?.meaning||group(item);
  // Connect the two answers only when both are present in these groups.
  if(first.index===30&&first.category==='support'&&second.index===31&&second.category==='focus'){
   if(item===first)return say('You may find a first step even before you have the whole solution. What’s the smallest part you could tackle today?','पूरा हल न भी दिखे, तो शायद आप पहला कदम पहचान लेते हैं। आज कौन सा छोटा हिस्सा संभाल सकते हैं?');
   return say('Finding a next step and letting go of a worry are two different things. You may see what to do and still worry about the part you can’t change.','रास्ता दिखने पर भी चिंता रह सकती है। खासकर तब, जब बात ऐसी हो जिसे बदलना आपके हाथ में नहीं है।');
  }
  return storyLine(item,language);
 };
 const evidence=item=>`<button class="story-answer" type="button" data-source-question="${item.index}" aria-controls="report-answer-lab">
 <strong>${item.id} · ${esc(choices[item.value])} <span aria-hidden="true">↗</span></strong>
 <span>“${esc(questions[item.index].texts[language])}”</span></button>`;
 const action=nextStepAction(second.index,language);
 const steps=action?action.steps.map(esc):[`<span data-localized-next-step="${second.index}">${esc(local?guide(second)?.practice||n.step:answerInterpretation(second,language).practice)}</span>`];
 const source=`<button class="story-source" type="button" data-source-question="${second.index}" aria-controls="report-answer-lab">${esc(say('See the answer','जवाब देखें',t.view))} · ${second.id} ↗</button>`;
 const practice=`${action?`<p>${esc(second.step)}</p>`:''}<div class="story-practice">
 <small>${esc(say('Choose what to put on your note. It stays on this page only.','अपने नोट के लिए कदम चुनें। यह सिर्फ़ इस पेज पर रहेगा।',t.nextStep))}</small>
 ${steps.map(step=>`<label><input type="checkbox"><span>${step}</span></label>`).join('')}</div>${source}`;
 const reminder=`<div class="story-reminder" hidden><strong>${esc(say('I’d like to try…','मेरी छोटी सी कोशिश…',t.nextStep))}</strong><ul>${steps.map(step=>`<li hidden>${step}</li>`).join('')}</ul></div>
 <button class="story-source story-choose" type="button" data-story-page="2">${esc(say('Choose a step for your note','अपने नोट के लिए एक कदम चुनें',t.nextStep))} ↗</button>`;
 const recap=say('Come back in a few weeks. Would you give this answer again?','कुछ हफ़्तों बाद फिर आएँ। क्या तब भी आपका जवाब यही होगा?',n.compatible);
 const titles=[prompt(first),first===second?say('What could you try?', 'क्या आज़मा सकते हैं?',t.nextStep):prompt(second),
 action?.title||say('One small step','एक छोटी सी शुरुआत',t.nextStep),say('A note for your future self','आने वाले कल के लिए एक नोट',t.compare)];
 const insight=item=>`<p data-area-meaning="${item.index}">${esc(line(item))}</p>`;
 const bodies=[insight(first)+evidence(first),(first===second?`<p>${esc(local?n.step:second.step)}</p>`:insight(second))+evidence(second),
 practice,`${reminder}<p>${esc(recap)}</p>${evidence(second)}`];
 const dialogue=[
  say('A note for later!','एक नोट उड़ाएँ?',null),
  null, // Keep the dialogue specific to the flight path.
  say('What goes on our note?','नोट में क्या लिखें?',null),
  say('Open again later!','फिर मिलेंगे!',null)
 ];
 return `<div class="reflection-story" id="reflection-story" data-story>
 <div class="story-chapters">${chapterNames.map((name,i)=>`<button type="button" data-story-page="${i}" aria-controls="story-page-${i}" ${i===0?'aria-current="step"':''}><b>${i+1}</b> ${esc(name)}</button>`).join('')}</div>
 ${titles.map((title,i)=>`<section class="${i===2?'report-next-step ':''}story-page" ${i===2?`data-next-step-source="${second.index}"`:''} id="story-page-${i}" aria-labelledby="story-title-${i}" ${i?'hidden':''}>
 ${comicPanel(i,second,language,dialogue[i])}
 <div class="story-copy">
 <h2 tabindex="-1" id="story-title-${i}"${local&&(i===0||i===1&&first!==second)?` data-area-title="${i?second.index:first.index}"`:''}>${esc(title)}</h2>
 ${bodies[i]}
 <div class="story-controls">${i?`<button type="button" data-story-page="${i-1}" aria-label="${esc(chapterNames[i-1])}">←</button>`:''}
 ${i<3?`<button type="button" data-story-page="${i+1}">${esc(chapterNames[i+1])} <span aria-hidden="true">→</span></button>`:`<button type="button" data-story-page="0">↺ ${esc(say('Read again','फिर पढ़ें',chapterNames[0]))}</button>`}</div>
 </div></section>`).join('')}
 <div class="story-foot"><span>${esc(changed?say('Temporary preview. Saved answers stay unchanged.','अस्थायी झलक। सेव किए जवाब नहीं बदलेंगे।',n.limits):say('For personal reflection only. This isn’t a diagnosis.','केवल आत्मचिंतन के लिए। यह निदान नहीं है।',n.limits))}</span><a href="#six-areas">${esc(say('Explore the chart and answers','चार्ट और जवाब देखें',t.areas))} ↓</a></div></div>`;
}
