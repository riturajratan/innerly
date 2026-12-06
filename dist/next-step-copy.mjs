// Short editorial actions based on the existing question-specific practices.
const actions=[
 ['Name what you’re feeling','Choose one feeling from today','Notice what happened just before it'],
 ['Make one choice clearer','Write what you feel','Write what you know'],
 ['Understand a strong reaction','Name the feeling','Notice one possible trigger'],
 ['Separate now from then','Describe what happened today','Notice what it reminded you of'],
 ['Take one lesson forward','Keep one thing that helped','Choose one thing to try differently'],
 ['Check before you conclude','Notice one assumption','Check the detail behind it'],
 ['Step out of the replay loop','Write down the repeating thought','Choose a useful action, if any'],
 ['Try another perspective','Describe one disappointment','Find another plausible explanation'],
 ['Respond to yourself with kindness','Think of a friend in your position','Write the words you would offer them'],
 ['Give your view room to change','Choose one opinion','Notice evidence that could change it'],
 ['Separate worry from evidence','Write down the feared outcome','List what you actually know'],
 ['Try a different approach','Choose one task that feels stuck','Change one small part of your approach'],
 ['Pause before you reply','Take a moment before responding','Choose what you want to communicate'],
 ['Catch the early cue','Notice a sign that you’re upset','Use it as a reminder to pause'],
 ['Make room for a feeling','Name the uncomfortable feeling','Decide whether anything needs doing now'],
 ['Find a gentle way back','Choose a familiar, manageable task','Use it as a place to restart'],
 ['Return to what helps','Recall something that helps you settle','Make it easy to try again'],
 ['Put a feeling into words','Start with “I feel…”','Describe your own experience'],
 ['Look beyond the immediate choice','Notice who could be affected','Consider one possible consequence'],
 ['Give one decision a pause','Choose a decision that can wait','Check one detail that matters'],
 ['Make the next decision smaller','Choose one delayed decision','Clarify one small part today'],
 ['Take one step into uncertainty','Choose a manageable step','Begin without needing every answer'],
 ['Revisit a choice that no longer fits','Name what has changed','Write one possible alternative'],
 ['Let a priority guide you','Name something that matters to you','Use it in your next small decision'],
 ['Stay curious through disagreement','Ask one open question','Hear the answer before replying'],
 ['Make space to hear feedback','Summarise what you heard','Then offer your response'],
 ['Make one need clearer','Start with “It would help me if…”','Ask for something specific'],
 ['Check what someone meant','Notice one assumption','Ask a neutral question'],
 ['Acknowledge your part','Name the action that caused hurt','Acknowledge its impact without a defence'],
 ['Practise a respectful boundary','Choose a request that doesn’t feel right','Try a clear, respectful refusal'],
 ['Find the smallest useful action','Break one problem into parts','Choose one manageable action'],
 ['Turn worry into one action','Separate what you can control','Choose one action you can take'],
 ['Find another way forward','Notice what has changed','Choose a smaller or different step'],
 ['Make room for a basic need','Choose one everyday need','Make a little space for it today'],
 ['Ask for a little support','Choose someone you trust','Ask for one specific kind of help'],
 ['Carry one lesson forward','Notice a lesson from a setback','Choose how to use it next time']
];
export function nextStepAction(index,language='en'){
 const action=language==='en'?actions[index]:null;
 return action?{title:action[0],steps:action.slice(1)}:null;
}
export function actionIcon(name='step'){
 const paths={note:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/>',step:'<path d="M4 18h5v-5h5V8h6M16 4l4 4-4 4"/>',leaf:'<path d="M5 20C4 12 7 5 20 3c1 12-5 18-15 17ZM5 20l10-10"/>'};
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.step}</svg>`;
}
