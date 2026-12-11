/* Reuse v2's quiet stippled brain as a static footer watermark. */
const footer=document.querySelector('footer.kym-footer');
if(footer){
 const canvas=document.createElement('canvas');
 canvas.className='kym-footer-brain';canvas.setAttribute('aria-hidden','true');footer.prepend(canvas);
 const draw=async()=>{
  try{
   await import('./v2/js/brain-shape.js');
   await import('./v2/js/brain-mark.js');
   const width=canvas.getBoundingClientRect().width;
   if(!width||!window.KYMBrainMark)return;
   const ratio=Math.min(2,window.devicePixelRatio||1),w=Math.round(width*ratio),h=Math.round(w*.78);
   canvas.width=w;canvas.height=h;
   window.KYMBrainMark.draw(canvas.getContext('2d'),w/2,h/2,w*.46,ratio*2.4);
  }catch{canvas.remove();}
 };
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();draw();}},{rootMargin:'600px 0px'});observer.observe(footer);}else draw();
}
