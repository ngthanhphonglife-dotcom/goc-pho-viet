import { chromium } from "/home/claude/goc-pho-viet/node_modules/playwright/index.mjs";
const b = await chromium.launch(process.env.CH ? { executablePath: process.env.CH } : {}).catch(e => { console.log(e.message.slice(0, 300)); process.exit(1); });
for (const [n, w, h] of [["l", 956, 440], ["p", 440, 956]]) { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 3 }); await p.goto(`file:///home/claude/loi/rm/m/${n}.html`); await p.waitForTimeout(600); await p.screenshot({ path: `${n}.png` }); }
await b.close();
