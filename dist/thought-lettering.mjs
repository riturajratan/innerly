// Rounded, single-line lettering. The x-height runs from 0 to 40,
// leaving space above and below each word for its illustrated letter.
const glyphs = {
  c: 'M35 6A20 20 0 1 0 35 34',
  d: 'M40 -19V40M40 20A20 20 0 1 1 0 20A20 20 0 1 1 40 20',
  e: 'M1 20H39C39 -6 0 -7 0 20C0 40 21 46 35 35',
  f: 'M8 40V-2Q8 -22 27 -18M0 1H23',
  h: 'M0 -19V40M0 17C0 -6 36 -6 36 16V40',
  i: 'M0 0V40M0 -18V-17',
  k: 'M0 -19V40M33 0L1 26M14 16L35 40',
  l: 'M0 -19V40',
  m: 'M0 0V40M0 15C0 -5 31 -5 31 15V40M31 15C31 -5 62 -5 62 15V40',
  n: 'M0 0V40M0 17C0 -6 36 -6 36 16V40',
  o: 'M40 20A20 20 0 1 1 0 20A20 20 0 1 1 40 20',
  p: 'M0 0V58M0 20A20 20 0 1 1 40 20A20 20 0 1 1 0 20',
  r: 'M0 0V40M0 20Q1 0 22 0',
  s: 'M31 4C23 -3 1 -2 1 10C1 23 32 16 32 29C32 42 10 43 0 36',
  t: 'M9 -14V25Q9 43 27 39M0 0H26',
  u: 'M0 0V23C0 46 36 46 36 23V0M36 0V40',
  w: 'M0 0L13 40L28 3L43 40L56 0',
  y: 'M0 0L18 39M36 0L17 43Q11 60 0 57'
};
const letter = (key,x,cls='') => `<path class="${cls}" transform="translate(${x} 0)" d="${glyphs[key]}"/>`;
const group = (cls,art) => `<g class="${cls}">${art}</g>`;
const line = (d,cls='') => `<path class="${cls}" pathLength="1" d="${d}"/>`;
const dot = (x,y,r,cls='') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const star = (x,y,r) => `<path class="tw-pop" fill="currentColor" stroke="none" transform="translate(${x} ${y}) scale(${r})" d="M0 -1Q.1 -.1 1 0Q.1 .1 0 1Q-.1 .1 -1 0Q-.1 -.1 0 -1"/>`;

// Each static composition is also the final frame when motion is off.
const designs = {
  relationships: ['Listen',224,()=>
    group('tw-l',letter('l',0)) + group('tw-i',letter('i',20,'tw-color')) +
    group('tw-s',letter('s',39)) + group('tw-t',letter('t',88)) +
    group('tw-en',letter('e',130)+letter('n',188)) +
    group('tw-color tw-fine',line('M30 -30Q40 -21 30 -12','tw-echo')+line('M37 -37Q55 -21 37 -5','tw-echo tw-late'))],
  overthinking: ['Loop',168,()=>
    letter('l',0)+letter('p',128)+
    line('M64 20C52 4 45 0 37 0A20 20 0 0 0 37 40C56 40 72 0 91 0A20 20 0 0 1 91 40C82 40 74 33 64 20Z','tw-color tw-trace')],
  focus: ['Focus',243,()=>
    group('tw-gather-left',letter('f',0))+group('tw-gather-right',letter('c',103)+letter('u',156)+letter('s',211))+
    group('tw-color',letter('o',44)+dot(64,20,6,'tw-pop')+
      line('M64 -14V-8M64 48V54M30 20H36M92 20H98','tw-fine tw-pop'))],
  work: ['Work',206,()=>
    letter('w',0)+letter('r',130)+letter('k',171)+
    group('tw-color',letter('o',72)+line('M92 20L83 15','tw-fine')+
      group('tw-hand',line('M92 20V7','tw-fine'))+dot(92,20,2.6))],
  memories: ['Memory',365,()=>
    letter('m',0)+letter('e',80)+letter('m',137)+letter('r',281)+letter('y',316)+
    group('tw-color tw-rewind',line('M221 12A21 21 0 1 1 220 30')+line('M219 -2L219 13L233 12','tw-light'))],
  feelings: ['Mixed',250,()=>
    letter('m',0)+letter('i',81)+letter('e',153)+letter('d',210)+
    line('M100 0C120 0 115 40 135 40','tw-trace')+line('M100 40C120 40 115 0 135 0','tw-color tw-trace')],
  stress: ['Space',284,()=>
    group('tw-space-left',letter('s',0)+letter('p',51))+
    group('tw-color',letter('o',121)+line('M161 0V40')+
      line('M122 15C80 39 127 42 162 21C182 9 174 4 161 7','tw-fine tw-trace')+dot(113,33,4,'tw-pop'))+
    group('tw-space-right',letter('c',191)+letter('e',243))],
  decisions: ['Choice',283,()=>
    letter('c',0)+letter('h',54)+letter('o',108)+letter('c',190)+letter('e',244)+
    group('tw-color',line('M169 40V3')+line('M169 5Q169 -14 150 -20M169 5Q169 -14 188 -20M151 -10L148 -21L159 -24M178 -24L190 -21L187 -10','tw-fine tw-trace'))],
  hopes: ['Hope',210,()=>
    letter('h',0)+letter('o',54)+letter('p',112,'tw-color')+letter('e',170)+
    group('tw-color tw-grow',line('M112 0Q112 -14 120 -23','tw-fine')+
      line('M114 -13Q97 -10 94 -28Q111 -30 114 -13M117 -19Q118 -38 140 -36Q135 -18 117 -19','tw-leaves'))],
  rest: ['Rest',193,()=>
    letter('r',0)+letter('e',35)+letter('s',92)+line('M149 -14V25Q149 43 163 39M140 0H179','tw-color')+
    group('tw-color tw-sway',line('M179 0V12','tw-thread')+
      line('M179 11A13 13 0 1 0 192 31Q174 31 179 11','tw-leaves'))+
    group('tw-color',star(188,-15,8)+star(167,-26,5)+star(195,6,4))]
};

export function thoughtLettering(topic) {
  if (!Object.hasOwn(designs,topic)) return '';
  const [word,width,draw] = designs[topic];
  const frame = Math.max(330,width+40);
  return `<div class="thought-word" data-lettering="${topic}">
    <svg class="tw-art" role="img" aria-label="${word}" viewBox="${(width-frame)/2} -49 ${frame} 120" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${draw()}</svg>
    <button type="button" class="tw-replay" aria-label="Replay ${word.toLowerCase()} animation" title="Replay animation"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10a8.5 8.5 0 1 1 2 8M3.5 4v6h6"/></svg></button>
  </div>`;
}
