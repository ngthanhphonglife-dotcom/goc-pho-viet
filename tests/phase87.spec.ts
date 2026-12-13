import { test } from "@playwright/test";
import { expect } from "@playwright/test";
import { boot, type Safe } from "./helpers";
test("0.101: xe đi bên phải, bánh xe quay, có khói xả; người và xe không đi lùi", async ({ page }, info) => {
  page.on("pageerror", (e) => console.log("PAGEERR", e.message));
  await boot(page, info.project.metadata?.safe as Safe, { noiso: true, fx: true, life: true, traffic: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(() => { (window as any).__gpv.world.setLimit?.(8820); });
  const res = await page.evaluate(async () => {
    const w = (window as any).__gpv.world;
    const bad: string[] = [], seen = new Set<string>();
    const prev = new Map<any, number>(); const vprev = new Map<any, number>();
    let walkSamples = 0, vehSamples = 0, wrongLane = 0, spun = 0, wheelsN = 0, exhaustSeen = 0;
    for (let i = 0; i < 160; i++) {
      await new Promise((r) => setTimeout(r, 60));
      const all: any[] = [...w.life.agents.map((a: any) => a.c), ...w.life.crowd.map((p: any) => p.c)];
      for (const c of all) {
        if (!c.visible) continue;
        const p = prev.get(c);
        if (p !== undefined && c.anim === "walk") {
          const dx = c.wx - p;
          if (Math.abs(dx) > 0.8 && Math.abs(dx) < 40) { walkSamples++; if (Math.sign(dx) !== c.dir) { bad.push("walker " + c.info.id + " dx" + dx.toFixed(1) + " dir" + c.dir); } 
            if (c.walkS?.visible && Math.sign(c.walkS.scale.x) !== c.dir) bad.push("walkS " + c.info.id); }
        }
        prev.set(c, c.wx); seen.add(c.info.id);
      }
      exhaustSeen = Math.max(exhaustSeen, w.vfx.stats.total);
      for (const v of w.traffic.vehicles) {
        const p = vprev.get(v.uid);
        if (p !== undefined && Math.abs(v.x - p) > 0.3) { vehSamples++; if (Math.sign(v.x - p) !== v.dir || Math.sign(v.sp.scale.x) !== v.dir) bad.push("veh " + v.id + " " + (v.x - p) + " dir" + v.dir); }
        vprev.set(v.uid, v.x);
        if ((v.y === 2000) !== (v.dir === -1) && v.held === undefined && !v.runner) wrongLane++;
        if (v.wheels?.length) { wheelsN++; if (Math.abs(v.wheels[0].rotation) > 0.5 && v.speed > 20) spun++; }
      }
    }
    return { wrongLane, spun, wheelsN, exhaustSeen, bad: [...new Set(bad)].slice(0, 20), badN: bad.length, walkSamples, vehSamples, seen: [...seen].join(",") };
  });
  expect(res.bad).toEqual([]);
  expect(res.walkSamples).toBeGreaterThan(50);
  expect(res.vehSamples).toBeGreaterThan(50);
  expect(res.wrongLane).toBe(0);      // làn trên (y 2000) chạy sang trái, làn dưới (y 2140) chạy sang phải: đi bên phải
  expect(res.wheelsN).toBeGreaterThan(20);
  expect(res.spun).toBeGreaterThan(10);
  expect(res.exhaustSeen).toBeGreaterThan(0);
});
