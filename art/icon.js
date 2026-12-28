// Renders art/icon.svg to public/icon.png. Needs Playwright. Run: node art/icon.js
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire(import.meta.url)('playwright'),at=p=>new URL(p,import.meta.url);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:180,height:180}});
await p.setContent('<style>body{margin:0}svg{display:block}</style>'+fs.readFileSync(at('icon.svg'),'utf8'));
fs.writeFileSync(at('../public/icon.png'),await p.screenshot());
await b.close();
