// Keep the public page identity independent of any live or saved answers.
const base='https://knowyourmind.ai/';
export function pageSchema({url,title,description,language='en',home=false}){
 const site={'@id':base+'#website'},publisher={'@id':base+'#organization'};
 const page={'@type':'WebPage','@id':url+'#page',url,name:title,description,inLanguage:language,isPartOf:site,publisher};
 const graph=[page];
 if(home){
  page.mainEntity={'@id':url+'#check-in'};
  graph.push(
   {'@type':'WebSite',...site,url:base,name:'Know Your Mind',alternateName:['KnowYourMind','knowyourmind.ai'],publisher},
   {'@type':'Organization',...publisher,url:base,name:'Know Your Mind',logo:{'@type':'ImageObject',url:base+'assets/knowyourmind-logo-512.png',width:512,height:512}},
   {'@type':'WebApplication',...page.mainEntity,name:'Know Your Mind',url,inLanguage:language,applicationCategory:'HealthApplication',operatingSystem:'Web',isAccessibleForFree:true,description}
  );
 }else{
  page.about={'@id':base+(language==='en'?'':'?lang='+language)+'#check-in'};
 }
 return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
}
