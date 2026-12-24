import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(''+(process.env.GAME||'/home/claude/goc-pho-viet')+'/package.json')('@playwright/test');
const br=await chromium.launch(), pg=await br.newPage(); pg.on('pageerror',e=>console.log('ERR',e.message)); await pg.goto('file://'+process.cwd()+'/audio.html');
const r=await pg.evaluate(()=>make()); const i=r.indexOf('|'); console.log('peak',r.slice(0,i)); fs.writeFileSync(process.cwd()+'/out/a.pcm',Buffer.from(r.slice(i+1),'base64')); await br.close();
