const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const markPath=category=>category==='focus'?'M0 -9 C-2 -6 -8 0 -8 4 A8 8 0 0 0 8 4 C8 0 2 -6 0 -9 Z':category==='varies'?'M-9 -3 Q0 -5 9 -3 Q8 6 0 7 Q-8 6 -9 -3 Z':'M0 -8.5 A8.5 8.5 0 1 1 0 8.5 A8.5 8.5 0 1 1 0 -8.5 Z';
export const mapKey=category=>`<svg class="map-key ${category}" viewBox="-12 -12 24 25" aria-hidden="true"><path d="${markPath(category)}"/></svg>`;
const point=(radius,angle)=>[220+radius*Math.cos(angle*Math.PI/180),220+radius*Math.sin(angle*Math.PI/180)];
const sector=(start,end)=>{const a=point(157,start),b=point(157,end),c=point(80,end),d=point(80,start);return `M${a} A157 157 0 0 1 ${b} L${c} A80 80 0 0 0 ${d} Z`;};
function lines(label){
 const words=label.split(' '),result=[''];
 for(const word of words){if(result.at(-1)&&result.at(-1).length+word.length+(result.at(-1)?1:0)>14&&result.length<3)result.push(word);else result[result.length-1]+=(result.at(-1)?' ':'')+word;}
 return result;
}

export function reflectionMapMarkup(snapshot,{names,labels,language='en',answersLabel='answers',mapLabel='Your answers across six areas'}){
 const number=new Intl.NumberFormat(language),answered=snapshot.items.filter(item=>item.category!=='unanswered').length;
 return `<div class="reflection-map-visual"><svg class="reflection-map" viewBox="-20 0 480 440" role="group" aria-label="${escape(mapLabel)}">
 <circle class="reflection-map-guide" cx="220" cy="220" r="167"/>
 ${snapshot.areas.map((area,index)=>{
  const start=-120+index*60,angle=start+30,[x,y]=point(207,angle),name=names[index];
  const counts={support:area.supports.length,focus:area.focuses.length,varies:area.varies.length};
  const description=`${name} · ${Object.entries(counts).map(([key,value])=>`${labels[key]}: ${number.format(value)}`).join(', ')}`;
  const text=lines(name),labelY=y-(text.length-1)*7;
  return `<a class="reflection-map-area" role="button" href="#area-${index}" data-report-area="${index}" data-area-name="${escape(name)}" aria-controls="report-answer-lab" aria-pressed="false" aria-label="${escape(description)}">
   <path class="reflection-map-sector" d="${sector(start+3,start+57)}"/>
   <g class="reflection-map-dots" aria-hidden="true">${area.items.map((item,i)=>{
    const [cx,cy]=point(i<3?108:138,start+15+(i%3)*15);
    const shape=markPath(item.category);
    return `<path class="reflection-map-dot ${item.category}" data-map-question="${item.index}" data-map-category="${item.category}" transform="translate(${cx.toFixed(2)} ${cy.toFixed(2)})" d="${shape}"><title>${escape(`${item.id} · ${item.response||'–'} · ${labels[item.category]||'–'}`)}</title></path>`;
   }).join('')}</g>
   <text class="reflection-map-area-label" x="${x.toFixed(2)}" y="${labelY.toFixed(2)}" text-anchor="middle">${text.map((line,i)=>`<tspan x="${x.toFixed(2)}" dy="${i?15:0}" ${line.length>15?'textLength="108" lengthAdjust="spacingAndGlyphs"':''}>${escape(line)}</tspan>`).join('')}</text>
  </a>`;
 }).join('')}
 <g class="reflection-map-center" aria-hidden="true"><circle cx="220" cy="220" r="65"/><text class="reflection-map-total" x="220" y="225" text-anchor="middle">${number.format(answered)}</text><text class="reflection-map-center-label" x="220" y="249" text-anchor="middle">${escape(answersLabel)}</text></g>
 </svg></div>`;
}
