import {readFile,writeFile} from 'node:fs/promises';
import {sampleReportData} from '../dist/sample-report.mjs';
import {sampleReportMarkup} from '../dist/sample-report-view.mjs?v=six-areas-1';
const source=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const sample=sampleReportData();
const html=source
 .replace('<body class="mh-home-page">','<body class="mh-home-page" data-report-demo="true">')
 .replace(/<title>[^<]*<\/title>/,'<title>Know Your Mind — Interactive sample report</title>')
 .replace('<meta name="robots" content="index,follow">','<meta name="robots" content="noindex,follow">')
 .replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="https://knowyourmind.ai/report-demo.html">')
 .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="Explore an interactive Know Your Mind sample report with six visual dimensions and illustrative answers.">')
 .replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="Know Your Mind — Interactive sample report">')
 .replace(/<meta property="og:url" content="[^"]*">/,'<meta property="og:url" content="https://knowyourmind.ai/report-demo.html">')
 .replace(/<link rel="preload" as="image"[^>]*>/,'')
 .replaceAll('Start My Test','Start a new test').replaceAll('data-action="begin"','data-action="new-test"')
 .replace(/<main id="app"[^>]*>.*?<\/main>/s,`<main id="app" tabindex="-1">${sampleReportMarkup({...sample,language:'en'})}</main>`)
 .replace(/<script type="application\/ld\+json">.*?<\/script>/,'');
if(!html.includes('data-report-demo="true"'))throw new Error('Sample report page could not be configured.');
await writeFile(new URL('../dist/report-demo.html',import.meta.url),html);
console.log('Rendered the interactive sample report page.');
