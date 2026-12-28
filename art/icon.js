// Shrinks art/icon.webp to public/icon.png. Needs Playwright. Run: node art/icon.js
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire(import.meta.url)('playwright'),at=p=>new URL(p,import.meta.url);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:180,height:180}});
await p.setContent(`<style>body{margin:0}img{display:block;width:180px;height:180px}</style><img src="data:image/webp;base64,${fs.readFileSync(at('icon.webp'),'base64')}">`);
await p.evaluate(()=>document.querySelector('img').decode());
fs.writeFileSync(at('../public/icon.png'),await p.screenshot());
await b.close();
