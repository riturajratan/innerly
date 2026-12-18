const paths={
 idea:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M12 17v-6m-2-2 2 2 2-2',
 problem:'M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0',
 love:'M12 21 3 12C-3 4 7-2 12 6c5-8 15-2 9 6Z',
 clip:'M21 10 11 20C4 26-3 17 3 11l9-9c5-4 11 2 7 6L9 18c-2 2-5-1-3-3l9-9',
 send:'M3 10 22 2l-7 20-4-9Z M11 13 22 2',
 close:'M6 6 18 18M6 18 18 6',
 lock:'M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 done:'M4 12l5 5L20 6'
};
export function icon(name){
 return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

// Sprout holds the visitor's note. The stamp follows their choice of topic.
export const sproutMail=`<svg class="ifb-sprout" aria-hidden="true" viewBox="0 0 230 145" fill="none" stroke="#283635" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
 <path fill="#fff" stroke="none" d="M5 57q0-11 14-11c4-25 32-25 39-4q17-3 19 15Z M160 84q1-15 22-15c4-20 30-16 33 1q14 1 15 14Z"/>
 <path stroke="#7199a0" stroke-width="1.6" stroke-dasharray="4 6" d="M-8 96Q45 128 54 90C61 64 23 83 51 99Q99 125 162 37"/>
 <path class="ifb-plane" transform="translate(-12 0)" d="M158 26l16 1 9-18-34 10 8 4 1 10 6-7m-7-3 26-14" fill="#fffef6" stroke-width="1.8"/>
 <path fill="#a5d7a4" stroke="none" d="M-10 145q64-46 124-8 71-46 116-30v38Z"/>
 <path fill="#70b394" stroke="none" d="M108 145q61-25 122-23v23Z"/>
 <g transform="rotate(-8 113 93)">
  <path fill="#74c877" d="M110 49Q78 47 80 22q27 0 30 27-1-33 29-36-1 30-29 36Z"/>
  <path fill="#ffbf39" d="M111 46C82 46 74 86 72 112Q68 150 112 150T151 107Q143 46 111 46Z"/>
  <path stroke="#fff1a5" stroke-width="6" d="M88 78q3-12 12-17"/>
  <path class="ifb-eyes" stroke-width="6" d="M94 86v6m27-6v6"/>
  <path stroke="#ee795a" stroke-width="6" d="M87 98h5m31 0h5"/>
  <path d="M102 99q5 8 11 0"/>
 </g>
 <g transform="rotate(5 110 129)">
  <rect x="76" y="112" width="72" height="46" rx="5" fill="#fffdf5"/>
  <path d="m79 115 33 21 33-21" stroke-width="2"/>
  <circle cx="112" cy="132" r="12" fill="#fff4d6" stroke-width="2"/>
  <g transform="translate(104 124) scale(.67)" stroke-width="2.7">
  ${['idea','problem','love','done'].map((key,i)=>`<path data-stamp="${key}" fill="${['#ffca41','#fb9177','#ff8e9d','none'][i]}" d="${paths[key]}"/>`).join('')}
  </g>
 </g>
 <path d="M72 111q-10 18 8 20m74-20q9 19-8 20" stroke-width="4"/>
 <path d="M54 60q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM168 87q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8Z" stroke-width="1.6" fill="#ffdb65"/>
</svg>`;
