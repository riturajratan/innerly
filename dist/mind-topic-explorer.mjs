import {thoughtLettering} from './thought-lettering.mjs';
import {thoughtTopics} from './thought-waves-view.mjs?v=all-languages-1';
import {homeTopicTranslations} from './home-topic-translations.mjs?v=1';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pair=(en,hi)=>[en,hi];
// Everyday examples: these selections do not change questionnaire answers.
export const mindTopicCopy={
 memories:{title:pair('The past, on your mind?','क्या पुरानी बातें मन में हैं?'),description:pair('A familiar memory. An old mistake. Something you miss. Give it a little space, without getting lost in it.','कोई पुरानी याद। एक गलती। किसी की कमी। उसे समझने के लिए थोड़ी जगह दें।'),context:pair('A moment from yesterday, or years ago.','कल की बात हो या बरसों पुरानी।'),moments:[
 ['An old mistake','पुरानी गलती','I wish I had done it differently.','काश मैंने कुछ और किया होता।','What keeps coming back?','कौन-सी बात लौटती है?','What can I learn, rather than replay?','दोहराने के बजाय क्या सीख सकता/सकती हूँ?'],
 ['Missing someone','किसी की याद','I miss how things used to be.','पुराने दिनों की याद आती है।','What do I miss most?','सबसे ज़्यादा किसकी कमी है?','How could I honour that connection today?','आज उस जुड़ाव को कैसे जगह दूँ?'],
 ['A familiar reaction','पुरानी प्रतिक्रिया','Why did that affect me so much?','इस बात का इतना असर क्यों हुआ?','What did this remind me of?','इससे क्या याद आया?','What belongs to now, and what belongs to then?','कौन-सी बात आज की है और कौन पुरानी?']]},
 overthinking:{title:pair('Thoughts going in circles?','क्या सोच बार-बार लौटती है?'),description:pair('Replaying conversations. Imagining the worst. Looking for certainty. Start with one thought at a time.','बातों को दोहराना। बुरे की आशंका। पक्के जवाब की तलाश। एक विचार से शुरुआत करें।'),context:pair('When another thought follows every answer.','जब हर जवाब के बाद एक और विचार आए।'),moments:[
 ['Replaying a conversation','बातचीत दोहराना','Did I say the wrong thing?','क्या मैंने कुछ गलत कहा?','What am I replaying?','मैं क्या दोहरा रहा/रही हूँ?','What do I know, and what am I guessing?','क्या पता है और क्या अनुमान है?'],
 ['Expecting the worst','बुरे की आशंका','What if everything goes wrong?','अगर सब गलत हो गया तो?','Which outcome am I imagining?','मैं कौन-सा नतीजा सोच रहा/रही हूँ?','What is one other possible outcome?','एक और संभव नतीजा क्या है?'],
 ['Needing certainty','पक्का जवाब चाहिए','I need to figure it all out first.','पहले सब समझना ज़रूरी है।','What am I trying to control?','मैं क्या नियंत्रित करना चाहता/चाहती हूँ?','What small step is possible without certainty?','बिना निश्चितता कौन-सा छोटा कदम संभव है?']]},
 stress:{title:pair('Too much on your mind?','क्या मन पर बहुत बोझ है?'),description:pair('Too many demands. A full day. Very little space for yourself. Notice where the pressure is coming from.','बहुत-सी ज़िम्मेदारियाँ। भरा हुआ दिन। अपने लिए कम जगह। देखें दबाव कहाँ से आ रहा है।'),context:pair('Everyday demands, at home or outside.','घर और बाहर की रोज़मर्रा की ज़िम्मेदारियाँ।'),moments:[
 ['Too much at once','सब एक साथ','I cannot keep up with everything.','सब सँभालना मुश्किल लग रहा है।','What needs my attention first?','सबसे पहले किस पर ध्यान चाहिए?','What can wait until later?','क्या बाद के लिए छोड़ सकता/सकती हूँ?'],
 ['Always available','हर समय उपलब्ध','Everyone needs something from me.','सबको मुझसे कुछ चाहिए।','Where am I stretched thin?','कहाँ अपनी क्षमता से अधिक कर रहा/रही हूँ?','What boundary could give me some space?','कौन-सी सीमा थोड़ी जगह दे सकती है?'],
 ['No time for myself','खुद के लिए समय नहीं','My own needs keep coming last.','अपनी ज़रूरतें पीछे रह जाती हैं।','What have I been putting off?','अपनी कौन-सी ज़रूरत टाल रहा/रही हूँ?','What is one manageable act of care today?','आज अपना खयाल रखने का छोटा तरीका क्या है?']]},
 feelings:{title:pair('A feeling you cannot quite name?','क्या भावना को नाम देना मुश्किल है?'),description:pair('A sudden reaction. A quiet heaviness. More than one feeling at once. You can begin by noticing.','अचानक प्रतिक्रिया। मन का भारीपन। कई भावनाएँ साथ। शुरुआत ध्यान देने से करें।'),context:pair('There is room for more than one feeling.','एक से अधिक भावनाओं के लिए भी जगह है।'),moments:[
 ['Hard to describe','कहना मुश्किल','I do not know what I am feeling.','समझ नहीं आता कैसा लग रहा है।','What do I notice in my body?','शरीर में क्या महसूस हो रहा है?','Which word comes closest to this feeling?','कौन-सा शब्द इस भावना के करीब है?'],
 ['Reacting quickly','जल्दी प्रतिक्रिया','I reacted before I could think.','सोचने से पहले प्रतिक्रिया दे दी।','What happened just before?','ठीक पहले क्या हुआ था?','What might help me pause next time?','अगली बार रुकने में क्या मदद होगी?'],
 ['Keeping it inside','मन में रखना','It is easier to say I am fine.','ठीक हूँ कहना आसान लगता है।','What am I leaving unsaid?','क्या अनकहा रह गया?','Who feels safe enough to share a little with?','किससे थोड़ी बात करना सहज होगा?']]},
 focus:{title:pair('Finding it hard to focus?','क्या ध्यान लगाना मुश्किल है?'),description:pair('A wandering mind. Constant interruptions. A task you keep returning to. Find a smaller place to begin.','भटकता ध्यान। बार-बार रुकावट। अधूरा काम। शुरुआत के लिए छोटा हिस्सा चुनें।'),context:pair('One thing at a time is a place to start.','एक समय पर एक बात से शुरुआत करें।'),moments:[
 ['Mind wandering','ध्यान भटकना','I read it, but nothing goes in.','पढ़ता/पढ़ती हूँ, पर समझ नहीं आता।','Where does my attention go?','ध्यान कहाँ चला जाता है?','What is one small task I can return to?','किस छोटे काम पर लौट सकता/सकती हूँ?'],
 ['Constant interruptions','बार-बार रुकावट','I keep switching between things.','एक काम से दूसरे पर जाता/जाती हूँ।','What keeps interrupting me?','कौन-सी बात बार-बार रोकती है?','What could I set aside for ten minutes?','दस मिनट के लिए क्या अलग रख दूँ?'],
 ['Not sure where to start','शुरुआत समझ नहीं आती','The task feels too big.','काम बहुत बड़ा लगता है।','Which part feels unclear?','कौन-सा हिस्सा स्पष्ट नहीं है?','What is the smallest first action?','सबसे छोटा पहला कदम क्या है?']]},
 work:{title:pair('Work following you home?','क्या काम मन से नहीं निकलता?'),description:pair('An unfinished task. A difficult conversation. The pressure to do more. Explore what work brings up for you.','अधूरा काम। मुश्किल बातचीत। और करने का दबाव। देखें काम मन में क्या लाता है।'),context:pair('Work, study, or responsibilities you carry.','नौकरी, पढ़ाई या रोज़ की ज़िम्मेदारियाँ।'),moments:[
 ['Unable to switch off','काम से अलग नहीं हो पाता','My workday ends, but my mind keeps going.','काम खत्म होता है, सोच नहीं।','What am I still carrying?','कौन-सी बात अभी साथ है?','What could mark the end of my day?','दिन का काम पूरा होने का संकेत क्या हो?'],
 ['Comparing myself','दूसरों से तुलना','Everyone else seems ahead.','बाकी सब आगे लगते हैं।','What am I comparing?','मैं किस बात की तुलना कर रहा/रही हूँ?','What would progress look like for me?','मेरे लिए आगे बढ़ना कैसा दिखेगा?'],
 ['A difficult conversation','मुश्किल बातचीत','I keep putting off that conversation.','वह बात बार-बार टालता/टालती हूँ।','What feels difficult to say?','क्या कहना मुश्किल है?','What is one clear sentence I could begin with?','किस साफ़ वाक्य से शुरुआत करूँ?']]},
 relationships:{title:pair('Relationships on your mind?','क्या रिश्ते मन पर भारी हैं?'),description:pair('Feeling unheard. Growing apart. The same argument. Start by understanding your own feelings and responses.','अनसुनी बातें। बढ़ती दूरियाँ। वही पुरानी बहस। शुरुआत अपनी भावनाओं और प्रतिक्रियाओं को समझने से करें।'),context:pair('With a partner, family or friends.','पार्टनर, परिवार या दोस्तों के साथ।'),moments:[
 ['I don’t feel heard','मेरी बात अनसुनी लगती है','I wish they understood me.','काश वे मेरी बात समझ पाते।','What stays unsaid?','क्या अनकहा रह जाता है?','What do I need them to understand?','मैं उन्हें अपनी कौन-सी बात समझाना चाहता/चाहती हूँ?'],
 ['We feel distant','हमारे बीच दूरी लगती है','We talk. But something feels missing.','बात होती है। फिर भी कुछ कमी है।','What am I assuming?','मैं क्या मानकर चल रहा/रही हूँ?','What could I ask instead of guessing?','अंदाज़ा लगाने के बजाय क्या पूछूँ?'],
 ['The same argument','वही बहस बार-बार','Why do we end up here again?','हम फिर उसी बात पर क्यों उलझते हैं?','What happens before I react?','मेरी प्रतिक्रिया से पहले क्या होता है?','What feeling am I trying to express?','मैं कौन-सी भावना ज़ाहिर करने की कोशिश कर रहा/रही हूँ?']]},
 decisions:{title:pair('A decision on your mind?','क्या कोई फ़ैसला मन में है?'),description:pair('Too many options. A fear of getting it wrong. A choice you keep delaying. Make room for what matters to you.','बहुत-से विकल्प। गलत होने का डर। टलता फ़ैसला। अपने लिए ज़रूरी बातों को जगह दें।'),context:pair('Big choices, or the small ones that add up.','बड़े फ़ैसले, या रोज़ के छोटे चुनाव।'),moments:[
 ['Afraid of choosing wrong','गलत चुनाव का डर','What if I regret this?','अगर बाद में पछतावा हुआ तो?','What matters most in this choice?','इस चुनाव में सबसे ज़रूरी क्या है?','What information would actually help?','कौन-सी जानकारी मदद करेगी?'],
 ['Putting it off','फ़ैसला टालना','I will decide when I feel ready.','तैयार लगने पर फ़ैसला करूँगा/करूँगी।','What am I waiting for?','मैं किसका इंतज़ार कर रहा/रही हूँ?','Which small part can I clarify today?','आज कौन-सा छोटा हिस्सा स्पष्ट करूँ?'],
 ['Too many opinions','बहुत-सी राय','Everyone has a different answer.','सबकी अलग राय है।','Which voice am I listening to most?','किसकी बात सबसे ज़्यादा सुन रहा/रही हूँ?','What fits my own values and needs?','मेरी ज़रूरत और मूल्यों से क्या मेल खाता है?']]},
 hopes:{title:pair('Thinking about what comes next?','क्या आगे की सोच रहे हैं?'),description:pair('A new possibility. An uncertain future. A goal that feels far away. Bring the next step a little closer.','नई संभावना। अनिश्चित भविष्य। दूर लगता लक्ष्य। अगले कदम को थोड़ा करीब लाएँ।'),context:pair('There is room to hope and feel uncertain.','उम्मीद और अनिश्चितता साथ रह सकती हैं।'),moments:[
 ['A goal feels far away','लक्ष्य दूर लगता है','I want to get there, but how?','वहाँ पहुँचना है, पर कैसे?','What does this goal mean to me?','यह लक्ष्य मेरे लिए क्या मायने रखता है?','What small action could I take this week?','इस हफ़्ते कौन-सा छोटा कदम उठाऊँ?'],
 ['Plans changing','योजनाएँ बदलना','This is not how I pictured it.','मैंने ऐसा नहीं सोचा था।','What has changed?','क्या बदल गया है?','What possibility is still open to me?','कौन-सी संभावना अभी खुली है?'],
 ['Starting again','नई शुरुआत','Is it too late to try?','क्या कोशिश करने में देर हो गई?','What is holding me back?','कौन-सी बात रोक रही है?','What would a gentle first attempt look like?','एक सहज पहली कोशिश कैसी होगी?']]},
 rest:{title:pair('Need a little room to rest?','क्या थोड़ा आराम चाहिए?'),description:pair('A full mind at bedtime. Guilt about slowing down. Feeling tired even after a break. Notice what rest means for you.','सोते समय भी विचार। धीमा होने पर अपराधबोध। ब्रेक के बाद भी थकान। देखें आपके लिए आराम क्या है।'),context:pair('A pause can begin with something small.','विराम की शुरुआत छोटी हो सकती है।'),moments:[
 ['Mind busy at bedtime','सोते समय भी विचार','My body is tired. My mind is not.','शरीर थका है, मन नहीं।','What thoughts follow me into bed?','कौन-सी सोच बिस्तर तक आती है?','What could I write down and return to tomorrow?','क्या लिखकर कल के लिए छोड़ दूँ?'],
 ['Guilt about resting','आराम पर अपराधबोध','I should be doing something useful.','मुझे कुछ उपयोगी करना चाहिए।','What do I tell myself about rest?','आराम के बारे में खुद से क्या कहता/कहती हूँ?','What would I say to a tired friend?','थके दोस्त से क्या कहूँगा/कहूँगी?'],
 ['Still feeling tired','थकान बाकी है','I took a break, but I still feel drained.','ब्रेक लिया, फिर भी थकान है।','What kind of pause did I need?','किस तरह का विराम चाहिए था?','Would quiet, connection or less stimulation help?','क्या शांति, साथ या कम शोर मदद करेगा?']]}
};

const zhThoughts={memories:'一段回忆又浮现在脑海里。',overthinking:'我的思绪停不下来。',stress:'眼前的事情让我有些喘不过气。',feelings:'我有些说不清自己的感受。',focus:'我很难把注意力放在一件事上。',work:'工作的压力一直留在心里。',relationships:'我和在乎的人之间似乎有了距离。',decisions:'我不确定该怎么选择。',hopes:'我会担心未来会发生什么。',rest:'我感到疲惫，需要休息。'};
export function mindMomentMarkup(topic='relationships',moment=0,language='en'){
 const translated=homeTopicTranslations[language];
 if(translated){const index=Math.max(0,thoughtTopics.findIndex(item=>item.key===topic));return `<div class="in-conversation"><span class="in-person in-person-one" aria-hidden="true"><i></i></span><p>“${esc(translated[10+index])}”</p><span class="in-person in-person-two" aria-hidden="true"><i></i></span></div><div class="in-reflection-path"><div><span>01</span><p><small>${esc(translated[29])}</small>${esc(translated[30])}</p></div><span class="in-path-arrow" aria-hidden="true">→</span><div><span>02</span><p><small>${esc(translated[31])}</small>${esc(translated[32])}</p></div></div>`;}
 if(language==='zh')return `<div class="in-conversation"><span class="in-person in-person-one" aria-hidden="true"><i></i></span><p>“${esc(zhThoughts[topic]||zhThoughts.relationships)}”</p><span class="in-person in-person-two" aria-hidden="true"><i></i></span></div><div class="in-reflection-path"><div><span>01</span><p><small>留意</small>此刻我注意到了什么？</p></div><span class="in-path-arrow" aria-hidden="true">→</span><div><span>02</span><p><small>思考</small>现在有什么小事可以帮助我？</p></div></div>`;
 const n=language==='hi'?1:0,c=mindTopicCopy[topic]||mindTopicCopy.relationships,row=c.moments[moment]||c.moments[0];
 const quote = `<p>“${esc(row[2+n])}”</p>`;
 const scene = language==='en'
   ? `<div class="illustrated-thought">${thoughtLettering(topic)}${quote}</div>`
   : `<div class="in-conversation"><span class="in-person in-person-one" aria-hidden="true"><i></i></span>${quote}<span class="in-person in-person-two" aria-hidden="true"><i></i></span></div>`;
 return `${scene}<div class="in-reflection-path"><div><span>01</span><p><small>${n?'ध्यान दें':'NOTICE'}</small>${esc(row[4+n])}</p></div><span class="in-path-arrow" aria-hidden="true">→</span><div><span>02</span><p><small>${n?'खुद से पूछें':'REFLECT'}</small>${esc(row[6+n])}</p></div></div>`;
}
export function mindTopicPanelMarkup(topic='relationships',language='en'){
 const translated=homeTopicTranslations[language];
 if(translated){const index=Math.max(0,thoughtTopics.findIndex(item=>item.key===topic));return `<div class="in-relationship-heading"><div><p class="in-eyebrow">${esc(translated[25])}</p><h2>${esc(translated[index])}</h2></div><p>${esc(translated[26])}</p></div><div class="in-relationship-board"><div class="in-relationship-side"><p>${esc(translated[27])}</p><p class="in-relationship-context">${esc(translated[28])}</p></div><div class="in-relationship-content"><div id="mind-moment" aria-live="polite" aria-atomic="true">${mindMomentMarkup(topic,0,language)}</div><p class="in-fine">${esc(translated[33])}</p></div></div>`;}
 if(language==='zh'){const label=thoughtTopics.find(item=>item.key===topic)?.label[2]||'感到疏远';return `<div class="in-relationship-heading"><div><p class="in-eyebrow">给自己一点理解</p><h2>${esc(label)}</h2></div><p>花一点时间，留意这个想法带来的感受。</p></div><div class="in-relationship-board"><div class="in-relationship-side"><p>可以从这里开始</p><p class="in-relationship-context">每个人的体验都不一样，按照自己的节奏来。</p></div><div class="in-relationship-content"><div id="mind-moment" aria-live="polite" aria-atomic="true">${mindMomentMarkup(topic,0,language)}</div><p class="in-fine">这些只是反思示例，不会被保存或计分。</p></div></div>`;}
 const n=language==='hi'?1:0,c=mindTopicCopy[topic]||mindTopicCopy.relationships;
 return `<div class="in-relationship-heading"><div><p class="in-eyebrow">${n?'एक विचार। थोड़ी और समझ।':'ONE THOUGHT. A LITTLE MORE UNDERSTANDING.'}</p><h2>${esc(c.title[n])}</h2></div><p>${esc(c.description[n])}</p></div><div class="in-relationship-board"><div class="in-relationship-side"><p>${n?'क्या अपनी बात लगती है?':'WHAT FEELS FAMILIAR?'}</p><div class="in-relationship-tabs" role="group" aria-label="${n?'कोई अनुभव चुनें':'Choose a familiar moment'}">${c.moments.map((row,index)=>`<button type="button" data-mind-moment="${index}" aria-pressed="${index===0}" aria-controls="mind-moment"><span>${esc(row[n])}</span><span aria-hidden="true">→</span></button>`).join('')}</div><p class="in-relationship-context">${esc(c.context[n])}</p></div><div class="in-relationship-content"><div id="mind-moment" aria-live="polite" aria-atomic="true">${mindMomentMarkup(topic,0,language)}</div><p class="in-fine">${n?'समझने के लिए उदाहरण। ये चुनाव सेव नहीं होते, न इनका स्कोर बनता है।':'Examples to explore. These choices aren’t saved or scored.'}</p></div></div>`;
}
export function mindTopicExplorerMarkup(language='en',{intro='',visual='',actions=''}={}){
 const n=language==='zh'?2:language==='hi'?1:0, translated=homeTopicTranslations[language];
 return `<section id="mind-explorer" class="mind-explorer" data-mind-explorer data-active-topic="relationships" aria-label="${esc(translated?.[20]||(n===2?'探索此刻的思绪':n?'मन में चल रहे विषय देखें':'Explore what is on your mind'))}"><div class="in-hero in-hero-waves mind-wave-stage">${intro}${visual}</div><div id="mind-topic-chips" class="mind-wave-chip-tray"><div class="mind-chip-heading"><span>${esc(translated?.[21]||(n===2?'今天什么让你有共鸣？':n?'आज क्या अपनी बात लगती है?':'What feels familiar today?'))}</span><span>${esc(translated?.[22]||(n===2?'选择一个想法':n?'एक विषय चुनें':'Pick a thought to explore'))} ↘</span></div><p class="mind-chip-swipe">${esc(translated?.[23]||(n===2?'滑动查看更多':n?'सभी विषय देखने के लिए स्वाइप करें':'Swipe to see all topics'))} <span aria-hidden="true">↔</span></p><div class="mind-topic-chips" role="group" aria-label="${esc(translated?.[24]||(n===2?'思绪主题':n?'विचारों के विषय':'Thought topics'))}">${thoughtTopics.map(topic=>`<button type="button" data-mind-topic="${topic.key}" aria-pressed="${topic.key==='relationships'}" aria-controls="mind-topic-panel">${esc(translated?.[thoughtTopics.indexOf(topic)]||topic.label[n])}<span class="mind-chip-dot" aria-hidden="true"></span></button>`).join('')}</div></div><div id="mind-topic-panel" class="in-relationships mind-topic-panel">${mindTopicPanelMarkup('relationships',language)}</div><div class="mind-wave-actions mind-content-actions">${actions}</div></section>`;
}
export function bindMindTopicExplorer(root,language){
 const explorer=root.querySelector('[data-mind-explorer]');if(!explorer)return;
 requestAnimationFrame(()=>{if(!explorer.isConnected||!matchMedia('(max-width:700px)').matches)return;const row=explorer.querySelector('.mind-topic-chips'),selected=row?.querySelector('[aria-pressed="true"]');if(row&&selected)row.scrollLeft=Math.max(0,selected.offsetLeft-row.offsetLeft-(row.clientWidth-selected.offsetWidth)/2);});
 // Play once on first view, including when the initial topic starts below the fold.
 const panel=explorer.querySelector('#mind-topic-panel');
 if(language==='en' && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.intersectionRatio>=0.3)){
    panel.classList.add('tw-ready');
    observer.disconnect();
    cleanup.disconnect();
   }
  },{threshold:0.3});
  observer.observe(panel);
  // The homepage is replaced on navigation or a language change.
  const cleanup=new MutationObserver(()=>{
   if(!explorer.isConnected){
    observer.disconnect();
    cleanup.disconnect();
   }
  });
  cleanup.observe(root,{childList:true});
 }else if(language==='en')panel.classList.add('tw-ready');
 explorer.addEventListener('click',event=>{
  const replay=event.target.closest('.tw-replay');
  if(replay){
   replay.closest('.thought-word').getAnimations({subtree:true}).forEach(animation=>{
    animation.currentTime=0;
    animation.play();
   });
   return;
  }
  const chip=event.target.closest('[data-mind-topic],[data-wave-select]');
  if(chip){const key=chip.dataset.mindTopic||chip.dataset.waveSelect;if(!Object.hasOwn(mindTopicCopy,key))return;
   const scrollPosition={top:window.scrollY,left:window.scrollX};
   explorer.dataset.activeTopic=key;
   explorer.querySelectorAll('[data-mind-topic]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mindTopic===key)));
   root.querySelectorAll('[data-wave-topic]').forEach(label=>{const selected=label.dataset.waveTopic===key;label.classList.toggle('is-selected',selected);label.querySelector('[data-wave-select]')?.setAttribute('aria-pressed',String(selected));});
   panel.getAnimations().forEach(animation=>animation.cancel());panel.innerHTML=mindTopicPanelMarkup(key,language);
   chip.focus({preventScroll:true});
   window.scrollTo({...scrollPosition,behavior:'instant'});
   return;
  }
  const moment=event.target.closest('[data-mind-moment]');
  if(moment){explorer.querySelectorAll('[data-mind-moment]').forEach(button=>button.setAttribute('aria-pressed',String(button===moment)));explorer.querySelector('#mind-moment').innerHTML=mindMomentMarkup(explorer.dataset.activeTopic,Number(moment.dataset.mindMoment),language);}
 });
}
