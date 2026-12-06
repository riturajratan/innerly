// One palette for every page; the previous palette remains available for comparison.
document.documentElement.dataset.siteTheme=new URLSearchParams(location.search).get('palette')==='classic'?'classic':'sage';
import('./language-picker-popover.mjs?v=1').then(({mountLanguagePickers})=>{
 const mount=()=>mountLanguagePickers(document);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
});
