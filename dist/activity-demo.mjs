// Deliberately fictional product preview. Real analytics does not feed these values.
export const demoCommunityTotals=Object.freeze({completed:1_000_000,positiveFeedback:920_000});
const sampleActivity=[24,27,25,29,28,26,31,28];
export const demoInterval=5000;
export function demoActiveCount(now=Date.now()){
 return sampleActivity[Math.floor(now/demoInterval)%sampleActivity.length];
}
