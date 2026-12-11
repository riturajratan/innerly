import {homeTopicTranslations} from './home-topic-translations.mjs?v=1';
const labels = [
  [1, .49, 12, 25, 'memories', 'Past memories', 'पुरानी यादें'],
  [4, .39, 10, 44, 'overthinking', 'Racing thoughts', 'चलती सोच', 'rose'],
  [5, .34, 10, 53, 'stress', 'Overwhelmed', 'मन पर बोझ'],
  [7, .76, 80, 12, 'feelings', 'Mixed feelings', 'उलझी भावनाएँ'],
  [8, .57, 65, 21, 'focus', 'Hard to focus', 'ध्यान की मुश्किल'],
  [9, .88, 90, 25, 'work', 'Work pressure', 'काम का दबाव'],
  [10, .66, 73, 32, 'relationships', 'Feeling distant', 'दूरी महसूस होना', 'teal'],
  [12, .61, 69, 45, 'decisions', 'Feeling unsure', 'फ़ैसले की उलझन', 'amber'],
  [13, .77, 81, 54, 'hopes', 'Uncertain future', 'आगे की चिंता'],
  [14, .65, 73, 60, 'rest', 'Feeling tired', 'थकान']
];

export const chineseThoughtLabels={memories:'过去的回忆',overthinking:'思绪纷乱',stress:'压力过大',feelings:'复杂的情绪',focus:'难以集中',work:'工作压力',relationships:'感到疏远',decisions:'犹豫不决',hopes:'担忧未来',rest:'感到疲惫'};
export const thoughtTopics=labels.map(([strand,position,x,y,key,en,hi])=>({key,label:[en,hi,chineseThoughtLabels[key]],strand,position}));

export function thoughtWavesMarkup(language, headingId) {
  const hi = language === 'hi', zh = language === 'zh';
  const alt = zh ? '侧面人像与流动的思绪波纹。' : hi
    ? 'एक चेहरे की रूपरेखा, जिसमें विचारों की लहरें गोल घेरों से होकर गुज़रती हैं।'
    : 'A side profile with thoughts flowing through rings and back out.';
  return `<figure class="thought-visual" data-thought-waves aria-labelledby="${headingId}">
    <div class="thought-art">
      <img src="assets/planning-profile.webp" width="1536" height="1024" fetchpriority="high" alt="${alt}">
      <canvas class="thought-motion" width="1536" height="1024" aria-hidden="true"></canvas>
      <ul class="thought-labels" aria-label="${zh ? '思绪示例' : hi ? 'विचारों के उदाहरण' : 'Examples of thoughts'}">
        ${labels.map(([strand, position, x, y, key, en, hindi, accent]) => `<li data-wave-topic="${key}" class="${key==='relationships'?'is-selected':''}" data-strand="${strand}" data-position="${position}"${accent ? ` data-accent="${accent}"` : ''} style="--x:${x}%;--y:${y}%"><button type="button" data-wave-select="${key}" aria-controls="mind-topic-panel" aria-pressed="${key==='relationships'}">${homeTopicTranslations[language]?.[labels.findIndex(item=>item[4]===key)] || (zh ? chineseThoughtLabels[key] : hi ? hindi : en)}</button></li>`).join('')}
      </ul>
    </div>
  </figure>`;
}
