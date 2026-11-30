import {questionLocales} from './languages.mjs';

const copyByLanguage=new Map();
const pending=new Map();

export function loadExtendedCopy(language){
 if(!Object.hasOwn(questionLocales,language))return Promise.resolve(null);
 if(!pending.has(language)){
  pending.set(language,import(`./extended-copy/${language}.mjs?v=1`).then(({default:copy})=>{
   copyByLanguage.set(language,copy);
   return copy;
  }).catch(()=>{
   pending.delete(language);
   return null;
  }));
 }
 return pending.get(language);
}

export function extendedText(language,english,hindi=english){
 return language==='hi'?hindi:copyByLanguage.get(language)?.ui[english]||english;
}

export function localizedGuidance(language,index,category){
 const row=copyByLanguage.get(language)?.guides?.[index];
 if(!row)return null;
 const title={support:0,focus:2,varies:6}[category];
 const meaning=category==='varies'?4:title+1;
 return {title:row[title],meaning:row[meaning],practice:row[5]};
}
