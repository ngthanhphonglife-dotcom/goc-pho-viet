import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, st = g.state, t = g.time; const H=(h,m=0)=>h*60+m; return ${fn}; })()`) as Promise<any>;
test("0.101.65: người qua đường không đi xuyên bàn ghế dưới phố", async ({ page }, info) => {
  test.setTimeout(250_000);
  await boot(page, info.project.metadata?.safe as Safe, { life: true, crowd: true, ...({ seats: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(8)), st.update((d)=>{d.upgrades={...(d.upgrades??{}),seats:3};}), w.setVariants({seats:3}), 0)");
  const r = await G(page, `(() => { const boxes = w.navBoxes().filter((b)=>b.y1>1640&&b.y1<1720&&b.y0>1500&&b.x1>800&&b.x1<2100);
    let viol=0, tot=0, minGap=999; const near=[];
    for (let k=0;k<1800;k++){ w.step(0.1); if(k%5) continue; for (const p of w.life.crowd){ tot++; for(const b of boxes){ if(p.c.wx>b.x0-10&&p.c.wx<b.x1+10){ const gap=p.c.wy-b.y1; if(gap<minGap) minGap=gap; if(p.c.wy>b.y0-4&&p.c.wy<b.y1+16) viol++; } } } }
    return JSON.stringify({viol,tot,minGap:Math.round(minGap),n:boxes.length,pad:w.life.pad.length}); })()`);
  const o = JSON.parse(r); if (o.tot < 50 || o.viol !== 0) throw new Error("walk-through " + r);
});
