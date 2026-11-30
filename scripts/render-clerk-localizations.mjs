import {copyFile,mkdir} from 'node:fs/promises';
import {clerkLocaleTags} from '../dist/clerk-localization.mjs';

const output=new URL('../dist/clerk-localizations/',import.meta.url);
const source=new URL('../node_modules/@clerk/localizations/',import.meta.url);
await mkdir(output,{recursive:true});
await Promise.all([
 copyFile(new URL('LICENSE',source),new URL('LICENSE',output)),
 ...Object.values(clerkLocaleTags).map(tag=>copyFile(new URL(`dist/${tag}.mjs`,source),new URL(`${tag}.mjs`,output))),
]);
