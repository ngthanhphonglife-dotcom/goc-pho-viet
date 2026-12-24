import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import { spawn } from 'child_process';
const { chromium } = createRequire(''+(process.env.GAME||'/home/claude/goc-pho-viet')+'/package.json')('@playwright/test');
const R=process.cwd(), [mode,a,b,out]=process.argv.slice(2);
const mt={html:'text/html',js:'text/javascript',png:'image/png',jpg:'image/jpeg',woff2:'font/woff2'};
const sv=http.createServer((q,s)=>{const f=R+q.url.split('?')[0];fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':mt[f.split('.').pop()]||'',});s.end(d)})}).listen(0);
const br=await chromium.launch(), pg=await br.newPage({viewport:{width:1080,height:1920}}); pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${sv.address().port}/page.html`); await pg.evaluate(()=>window.ready);
const g=async t=>Buffer.from((await pg.evaluate(t=>grab(t),t)).split(',')[1],'base64');
if(mode==='still'){ for(const t of a.split(',')) fs.writeFileSync(`${R}/out/s_${t}.jpg`,await g(+t)); }
else { const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-g','120','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',out+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']});
  const n0=+a,n1=+b,t0=Date.now(); for(let i=n0;i<n1;i++){ const d=await g(i/60); if(!ff.stdin.write(d)) await new Promise(r=>ff.stdin.once('drain',r)); if((i-n0)%120===0) console.log(i,((Date.now()-t0)/1000).toFixed(0)+'s'); }
  ff.stdin.end(); const c=await new Promise(r=>ff.on('exit',r)); if(c===0) fs.renameSync(out+'.tmp.mp4',out); console.log('exit',c); }
await br.close(); sv.close();
