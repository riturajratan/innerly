import {test} from 'node:test';
import assert from 'node:assert/strict';
import {filterLanguageOptions,languageOptionIndex} from '../dist/language-picker-popover.mjs';
const options=[{value:'en',label:'English',name:'English'},{value:'hi',label:'हिन्दी',name:'Hindi'},{value:'es',label:'Español',name:'Spanish'},{value:'zh',label:'中文',name:'Chinese'}];
test('language search supports native names, English names and codes without changing the source list',()=>{
 assert.deepEqual(filterLanguageOptions(options,' Hindi '),[options[1]]);
 assert.deepEqual(filterLanguageOptions(options,'हिन्दी'),[options[1]]);
 assert.deepEqual(filterLanguageOptions(options,'espanol'),[options[2]]);
 assert.deepEqual(filterLanguageOptions(options,'中文'),[options[3]]);
 assert.equal(filterLanguageOptions(options,'no match').length,0);
 assert.deepEqual(filterLanguageOptions(options,''),options);assert.equal(options.length,4);
});
test('language keyboard navigation wraps and handles empty search results',()=>{
 assert.equal(languageOptionIndex(4,3,'ArrowDown'),0);assert.equal(languageOptionIndex(4,0,'ArrowUp'),3);
 assert.equal(languageOptionIndex(4,-1,'ArrowDown'),0);assert.equal(languageOptionIndex(4,-1,'ArrowUp'),3);
 assert.equal(languageOptionIndex(4,2,'Home'),0);assert.equal(languageOptionIndex(4,1,'End'),3);
 assert.equal(languageOptionIndex(0,0,'ArrowDown'),-1);
});
