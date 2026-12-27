// Chụp cảnh trong quán cho trang Hình ảnh (shot-11 đến shot-15, g-counter). Dùng: npm run build && npx vite preview --port 4173 rồi node tools/store/web-inside.mjs
import { mkdirSync } from 'node:fs'; mkdirSync('/tmp/w', { recursive: true });
import { chromium } from "playwright";
const b=await chromium.launch({executablePath:"/opt/pw-browsers/chromium",args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});
const p=await b.newPage({viewport:{width:440,height:956},deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on("pageerror",e=>console.log("ERR",e.message));
await p.addInitScript(()=>{for(const k of["prologue","tut","events","arcs"])sessionStorage.setItem("gpv.test.no"+k,"1")});
await p.goto("http://localhost:4173/");await p.waitForFunction(()=>window.__gpv?.ready,null,{timeout:240000});
await p.evaluate(()=>{const s=document.documentElement.style;s.setProperty("--safe-t","62px");s.setProperty("--safe-b","34px")});
await p.locator('[data-menu="new"]').tap();await p.locator('[data-panel="start"]').tap();await p.waitForFunction(()=>__gpv.screen==="game"&&!__gpv.boot.fader.busy,null,{timeout:120000});
await p.evaluate(()=>{const g=__gpv,B=g.boot;g.state.update(d=>{d.money=4250000;d.reputation=186;d.repLevel=4;d.upgrades={canopy:2,machine:2,menu:2,seats:2};d.tips=["Counter"];d.dream={stage:"open",signed:1,opened:1,paidWeek:1,ended:true};d.cafe={owned:["pastry"],waiter:true,waiterPaid:12};for(const k of Object.keys(d.stock))d.stock[k]=600});window.__fest=null;B.festNow=()=>window.__fest;g.time.forced="sunny";g.time.set(12,545);B.counter.rate=()=>0;B.vips.enabled=false;B.ui.toast=()=>{};B.applySeason()});
await p.waitForTimeout(3500);
const shot=async n=>{await p.addStyleTag({content:".toast{display:none!important}"});await p.screenshot({path:`/tmp/w/${n}.png`});console.log(n)};
// cài đặt, dịch vụ quán
await p.locator('[data-name="SettingsButton"]').tap();await p.waitForTimeout(900);await shot("settings");await p.locator('.modal-body[data-basic] [data-panel="close"]').tap();await p.waitForTimeout(500);
await p.evaluate(()=>__gpv.boot.cafePanel.show());await p.waitForTimeout(900);await shot("cafe");await p.evaluate(()=>document.querySelector('.overlay.open .x')?.click());await p.waitForTimeout(600);
await p.evaluate(()=>__gpv.boot.enterCafe());await p.waitForFunction(()=>__gpv.boot.counterPanel.isOpen&&!__gpv.boot.fader.busy);
await p.evaluate(()=>{const C=__gpv.boot.counter;window.__sc=C.setCrew.bind(C);C.setCrew=()=>{};window.__sc([{id:"mai",brew:9,serve:9}]);
 window.put=(list)=>{for(const i of[0,1,2]){C.guests[i]=null;C.trays[i]=null}C.sel=1;for(const v of list)C.spawn(v);C.onChange()};
 window.fin=(i,n=99)=>{const t=C.trays[i];delete t.by;t.steps.forEach((s,k)=>{if(k<n){delete s.left;s.done=true}});C.onChange()}});
// 1. quầy: Tâm bưng ly
await p.evaluate(()=>{put([{type:"student",face:"k9",name:"",recipe:"bacxiu"},{type:"casual",face:"k13",name:"",recipe:"tratac"},{type:"office",face:"k7",name:"",recipe:"sua"}]);const C=__gpv.boot.counter;C.guests[0]=null;C.trays[0]=null;C.onChange()});
await p.waitForTimeout(1500);await p.evaluate(()=>{fin(2,2);__gpv.boot.counter.sel=2;fin(1)});
await p.waitForFunction(()=>{const w=__gpv.boot.counter.waiter;return w.phase==="go"&&w.t>0.3});await shot("tam");
await p.waitForTimeout(2500);
// 2. Ông Bảy kể chuyện
await p.evaluate(()=>{const g=__gpv,B=g.boot;B.vips.enabled=true;put([]);B.counter.spawn(B.counter.next())});await p.waitForTimeout(1300);
await p.evaluate(()=>{const C=__gpv.boot.counter;C.spawn({type:"student",face:"k12",name:"",recipe:"bacxiu"});fin(1);void __gpv.boot.serveCounter(1)});
await p.waitForSelector(".dialogue.open",{timeout:20000});await p.waitForTimeout(5500);await shot("story");
for(let i=0;i<20&&await p.locator(".dialogue.open").count();i++){const c=p.locator(".dialogue.open button:visible").first();if(await c.count())await c.tap().catch(()=>{});else await p.locator(".dialogue.open").tap({position:{x:30,y:200}}).catch(()=>{});await p.waitForTimeout(300)}
await p.waitForTimeout(2500);
// 3. Tết
await p.evaluate(()=>{__gpv.boot.vips.enabled=false;window.__fest="tet";__sc([]);put([{type:"casual",face:"coba",name:"Cô Ba",recipe:"sua"},{type:"student",face:"lan",name:"Lan",recipe:"tratac"}])});await p.waitForTimeout(1500);await p.evaluate(()=>fin(1,2));await p.waitForTimeout(300);await shot("tet");
// 4. tiệc sinh nhật
await p.evaluate(()=>{window.__fest=null;__gpv.state.update(d=>{d.cafe.party={day:d.day,minute:900,accepted:true};d.cafe.waiter=false});put([]);__gpv.time.set(12,901)});await p.waitForTimeout(6500);await p.evaluate(()=>{const C=__gpv.boot.counter;fin(1,2)});await p.waitForTimeout(300);await shot("party");
// 5. đêm nhạc
await p.evaluate(()=>{const C=__gpv.boot.counter;__gpv.state.update(d=>{d.cafe.party.done="ok";d.cafe.music=d.day;d.cafe.musicPlayed=false});C.waitlist=[];put([]);__gpv.time.set(12,1150)});await p.waitForTimeout(1500);
await p.evaluate(()=>{put([{type:"casual",face:"anhphong",name:"Anh Phong",recipe:"sua"},{type:"student",face:"nam",name:"Nam",recipe:"bacxiu"},{type:"casual",face:"mai",name:"Mai",recipe:"tratac"}]);const C=__gpv.boot.counter;C.guests[0]=null;C.trays[0]=null;C.onChange()});await p.waitForTimeout(2600);await p.evaluate(()=>fin(1,3));await p.waitForTimeout(300);await shot("music");
await b.close();
