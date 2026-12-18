import {bindReportExploration,showStoryPage} from './report-exploration.mjs?v=reflection-map-4';
import {sampleConceptContent,sampleProfiles} from './report-concept-view.mjs?v=reflection-map-4';
import {createReportExporter} from './report-export.mjs?v=six-areas-1';

const root=document.querySelector('#report');
const profiles=root.querySelector('#sample-profile');
const content=root.querySelector('[data-sample-content]');
const print=root.querySelector('[data-print]');
const exporter=createReportExporter({getRoot:()=>root});
profiles?.addEventListener('change',()=>{
 const profile=sampleProfiles[profiles.value];
 if(!profile)return;
 const chapter=content.querySelector('.story-chapters [aria-current="step"]')?.dataset.storyPage;
 content.innerHTML=sampleConceptContent(profile.answers);
 if(chapter)showStoryPage(content,chapter,false);
});
print?.addEventListener('click',()=>exporter.open(print));

bindReportExploration(document);
