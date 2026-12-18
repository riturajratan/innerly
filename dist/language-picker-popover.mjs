import {interfaceCopy} from './interface-copy.mjs';
import {siteCopy} from './site-copy.mjs';
const normalize=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase();
export function filterLanguageOptions(options,query){
 const needle=normalize(query.trim());
 return options.filter(option=>normalize(`${option.label} ${option.name} ${option.value} ${option.english||''}`).includes(needle));
}
export function languageOptionIndex(length,current,key){
 if(!length)return -1;
 if(key==='Home')return 0;if(key==='End')return length-1;
 if(key==='ArrowDown')return current<0?0:(current+1)%length;
 if(key==='ArrowUp')return current<0?length-1:(current-1+length)%length;
 return Math.max(0,current);
}
const svg=(path,kind='')=>`<svg class="${kind}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const chevron=svg('m6 9 6 6 6-6','language-picker-chevron');
const globe=svg('M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18','language-picker-globe');
let nextId=0;
const mounted=new WeakMap();
function enhance(select,document){
 if(mounted.has(select))return;
 const names=new Intl.DisplayNames(['en'],{type:'language'});
 const options=[...select.options].map(option=>({value:option.value,label:option.textContent.trim(),name:names.of(option.value)||option.textContent.trim()}));
 const wrapper=document.createElement('div');wrapper.className='language-picker';select.before(wrapper);wrapper.append(select);select.hidden=true;
 const trigger=document.createElement('button');trigger.type='button';trigger.className='language-picker-trigger';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
 trigger.innerHTML=globe+'<span class="language-picker-current"></span>'+chevron;wrapper.append(trigger);
 const panel=document.createElement('div');panel.id=`language-picker-${++nextId}`;panel.className='language-picker-panel';panel.hidden=true;panel.setAttribute('role','dialog');trigger.setAttribute('aria-controls',panel.id);
 panel.innerHTML='<div class="language-picker-heading"></div><label class="language-picker-search">'+svg('M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z')+'<input type="search"   autocomplete="off" spellcheck="false"></label><div class="language-picker-list" role="listbox" ></div><p class="language-picker-empty" hidden></p>';
 document.body.append(panel);
 const input=panel.querySelector('input'),list=panel.querySelector('[role=listbox]');let opened=false,filtered=options;
 let locale;
 function sync(){
  if(locale!==select.value){
   locale=select.value;
   const ui=interfaceCopy(locale),labels=siteCopy(locale);
   const localNames=new Intl.DisplayNames([locale],{type:'language'});
   for(const option of options)option.name=localNames.of(option.value)||option.label;
   panel.lang=locale;
   panel.dir=['ar','ur'].includes(locale)?'rtl':'ltr';
   panel.setAttribute('aria-label',ui.choose);
   panel.querySelector('.language-picker-heading').textContent=ui.choose;
   panel.querySelector('.language-picker-empty').textContent=ui.empty;
   input.placeholder=ui.search+'…';
   input.setAttribute('aria-label',ui.search);
   list.setAttribute('aria-label',labels.languages);
  }
  const item=options.find(option=>option.value===select.value)||options[0];if(!item)return;
  const current=trigger.querySelector('.language-picker-current');if(current.textContent!==item.label)current.textContent=item.label;
  trigger.setAttribute('aria-label',siteCopy(locale).language+' · '+item.name);if(trigger.disabled!==select.disabled)trigger.disabled=select.disabled;
  for(const button of list.children){const selected=button.dataset.language===select.value;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;}
  if(list.firstElementChild&&!list.querySelector('[tabindex="0"]'))list.firstElementChild.tabIndex=0;
 }
 function position(){
  if(!opened)return;
  const r=trigger.getBoundingClientRect(),width=Math.min(310,innerWidth-24);
  panel.style.width=`${width}px`;panel.style.left=`${Math.max(12,Math.min(r.right-width,innerWidth-width-12))}px`;
  const below=innerHeight-r.bottom-20,above=r.top-20,up=below<260&&above>below,available=up?above:below;
  panel.style.maxHeight=`${Math.max(160,Math.min(460,available))}px`;
  panel.style.top=up?'auto':`${r.bottom+9}px`;panel.style.bottom=up?`${innerHeight-r.top+9}px`:'auto';
 }
 function close(focus=false){opened=false;panel.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus&&trigger.isConnected)trigger.focus({preventScroll:true});}
 function render(){
  filtered=filterLanguageOptions(options,input.value);list.replaceChildren();
  for(const item of filtered){
   const button=document.createElement('button');button.type='button';button.className='language-picker-option';button.dataset.language=item.value;button.setAttribute('role','option');
   const copy=document.createElement('span'),label=document.createElement('strong'),name=document.createElement('small');label.textContent=item.label;label.lang=item.value;name.textContent=item.name;copy.append(label);if(item.name!==item.label)copy.append(name);button.append(copy);button.insertAdjacentHTML('beforeend',svg('m5 12 4 4L20 5','language-picker-check'));
   button.onclick=()=>{close();select.value=item.value;select.dispatchEvent(new Event('change',{bubbles:true}));sync();queueMicrotask(sync);if(!document.querySelector('dialog[open]'))trigger.focus({preventScroll:true});};list.append(button);
  }
  panel.querySelector('.language-picker-empty').hidden=filtered.length!==0;sync();position();
 }
 function open(focusOption=false){
  sync();
  opened=true;input.value='';render();panel.hidden=false;trigger.setAttribute('aria-expanded','true');position();
  const selected=list.querySelector('[aria-selected=true]');selected?.scrollIntoView({block:'nearest'});
  if(focusOption)(selected||list.firstElementChild)?.focus({preventScroll:true});else input.focus({preventScroll:true});
 }
 trigger.onclick=()=>opened?close(true):open();
 trigger.onkeydown=event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();open(true);}else if(event.key==='Escape'){event.preventDefault();close(true);}};
 input.oninput=render;
 panel.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);return;}
  if(event.key==='Enter'&&event.target===input){event.preventDefault();(list.querySelector('[aria-selected=true]')||list.firstElementChild)?.click();return;}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
  if(event.target===input&&(event.key==='Home'||event.key==='End'))return;
  event.preventDefault();const buttons=[...list.children],current=buttons.indexOf(document.activeElement),index=languageOptionIndex(buttons.length,current,event.key);
  buttons.forEach((button,i)=>button.tabIndex=i===index?0:-1);buttons[index]?.focus();
 });
 document.addEventListener('pointerdown',event=>{if(opened&&!wrapper.contains(event.target)&&!panel.contains(event.target))close();});
 document.addEventListener('focusin',event=>{if(opened&&!wrapper.contains(event.target)&&!panel.contains(event.target))close();});
 window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true});
 select.addEventListener('change',sync);mounted.set(select,{sync});sync();
}
export function mountLanguagePickers(document){
 const refresh=()=>{for(const select of document.querySelectorAll('.innerly-header-tools select')){enhance(select,document);mounted.get(select)?.sync();}};
 refresh();
 const header=document.querySelector('.innerly-header');if(header){new MutationObserver(refresh).observe(header,{subtree:true,childList:true,attributes:true,attributeFilter:['lang','dir','selected','disabled']});}
}
