export const feedbackMark=new URL('./assets/innerly-mark.svg?v=5',import.meta.url).href;

// Draw the curl in local coordinates so it can start at either feedback button.
function thoughtTrail(trigger,box){
 const mark=trigger.querySelector('.ifb-mind');
 const start=(mark?.getClientRects().length?mark:trigger).getBoundingClientRect();
 const x=Math.min(innerWidth-26,Math.max(26,start.left+start.width/2));
 const y=Math.min(innerHeight-26,Math.max(26,start.top+start.height/2));
 const dx=box.left+box.width/2-x,dy=box.top+box.height/2-y;
 const distance=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
 const size=Math.min(1,distance/350);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','ifb-thought-trail');
 svg.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);
 svg.setAttribute('aria-hidden','true');
 svg.innerHTML=`<g transform="translate(${x} ${y}) rotate(${angle})" fill="none" stroke-linecap="round">
  ${['#9ae9d6','#fff9df','#ffd066'].map((color,i)=>{
   const bend=(i-1)*18*size,mid=distance*.53;
   const d=`M0 0 C${distance*.21} ${-90*size+bend},${mid-58*size} ${120*size+bend},${mid+17*size} ${14*size+bend}
    c${60*size} ${-92*size},${-99*size} ${-80*size},${-38*size} ${-6*size}
    Q${mid+30*size} ${66*size+bend},${distance} 0`;
   return `<path d="${d}" pathLength="1" stroke-dasharray="1 1" stroke="${color}" stroke-width="${i===1?3:2}"/>`;
  }).join('')}
  <circle r="22" fill="#fffefa"/><image href="${feedbackMark}" x="-18" y="-18" width="36" height="36" transform="rotate(${-angle})"/>
 </g>`;
 return svg;
}

function notebook(dialog,launcher){
 const cover=document.createElement('div');
 cover.className='ifb-cover';
 cover.setAttribute('aria-hidden','true');
 const label=document.createElement('strong');
 label.textContent=launcher.getAttribute('aria-label');
 cover.innerHTML='<span dir="ltr">Know Your Mind</span>';
 const sprout=dialog.querySelector('.ifb-heading .ifb-sprout').cloneNode(true);
 sprout.setAttribute('preserveAspectRatio','xMidYMax meet');
 cover.append(label,sprout);
 return cover;
}

export function createFeedbackMotion({dialog,launcher}){
 const surface=dialog.querySelector('.ifb-surface');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let finish;
 function open(trigger=launcher){
  if(dialog.open)return;
  launcher.setAttribute('aria-expanded','true');
  dialog.showModal();
  surface.scrollTop=0;
  if(reduced.matches||document.body.classList.contains('mh-paused')||!surface.animate)return;

  const trail=thoughtTrail(trigger,dialog.getBoundingClientRect());
  const cover=notebook(dialog,launcher);
  const animations=[],events=new AbortController();
  const observer=new MutationObserver(()=>{if(document.body.classList.contains('mh-paused'))settle();});
  function settle(){
   if(finish!==settle)return;
   finish=null;
   events.abort();
   observer.disconnect();
   for(const animation of animations)animation.cancel();
   trail.remove();
   cover.remove();
   delete dialog.dataset.opening;
  }
  finish=settle;
  dialog.dataset.opening='';
  dialog.append(trail,cover);
  // Let an early key press, a tap, or a change of viewport reveal the form immediately.
  for(const [target,type] of [[dialog,'keydown'],[dialog,'pointerdown'],[window,'resize'],[reduced,'change']]){
   target.addEventListener(type,settle,{signal:events.signal});
  }
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  function play(el,frames,duration,delay=0){
   const animation=el.animate(frames,{duration,delay,fill:'both'});
   animations.push(animation);
   return animation;
  }
  const ease='cubic-bezier(.22,.75,.24,1)';
  const direction=dialog.dir==='rtl'?-1:1;
  try{
   trail.querySelectorAll('path').forEach((path,i)=>play(path,[
    {strokeDashoffset:1},{strokeDashoffset:0}
   ],510,i*32));
   play(trail,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.69},{opacity:0}],660);

   // The cover and the real page rise together, then separate along the binding.
   // Counter the offset from scaling around the spine so both layers stay centred.
   const pose=(scale,angle=0,tilt=0)=>
    `translateX(${direction*50*(1-scale)}%) scale(${scale}) rotate(${direction*tilt}deg) perspective(2800px) rotateY(${-direction*angle}deg)`;
   play(cover,[
    {opacity:0,transform:pose(.22,0,7),easing:ease},
    {opacity:1,transform:pose(.82),offset:.28},
    {opacity:1,transform:pose(.82),offset:.45,easing:'ease-in-out'},
    {opacity:1,transform:pose(1,85),offset:.9},
    {opacity:0,transform:pose(1,99)}
   ],1000,375);
   play(surface,[
    {opacity:0,transform:'scale(.82)'},
    {opacity:1,transform:'scale(.82)',offset:50/600,easing:'ease-in-out'},
    {opacity:1,transform:'scale(1)',offset:500/600},
    {opacity:1,transform:'scale(1)'}
   ],600,775).finished.then(settle,settle);
  }catch{settle();}
 }
 function close(){finish?.();dialog.close();}
 dialog.addEventListener('close',()=>{
  finish?.();
  launcher.setAttribute('aria-expanded','false');
 });
 return {open,close};
}
