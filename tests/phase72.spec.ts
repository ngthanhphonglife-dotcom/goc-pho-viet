import { test, expect } from "@playwright/test";
import { boot } from "./helpers";
// Phase 72: quán trong nhà nhìn chéo (sprite AI), chủ quán có khung hình thật
async function enter(page: import("@playwright/test").Page) {
  await boot(page, undefined, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv, w = g.world; w.customers.autoSpawn = false; w.customers.clear(); g.time.set(1, 12*60); g.state.update((d) => { d.reputation = 90; d.repLevel = 3; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: ['table4','table5','pastry','kitchen','tranh','denlong','caycanh'] }; }); })()`);
  await page.waitForTimeout(500);
  await page.locator('[data-action="inside"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
}
test("Quán nhìn chéo: dựng cảnh, khách vào, chủ quán đi bưng món", async ({ page }) => {
  test.setTimeout(200_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  await page.evaluate(`(() => { const F = window.__gpv.boot.floor; F.rate = () => 0; for (const [r,l,t] of [['den','kh_vp1','office'],['sua','sv1','student'],['banhmichao','cn1','casual'],['den','kh_vp2','office'],['sua','kh_hs1','student']]) F.spawn({ recipe: r, look: l, type: t }); for (let i=0;i<40;i++) window.__gpv.world.step(0.1); })()`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "docs/screens/quan_cheo_vao.png" });
  await page.waitForTimeout(4500);
  await page.screenshot({ path: "docs/screens/quan_cheo.png" });
  await page.evaluate(`window.__gpv.world.interior.tripTo(0, 'serve')`);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: "docs/screens/quan_cheo_di.png" });
  await page.waitForFunction(`window.__gpv.world.interior.busy === false`, undefined, { timeout: 25_000 });
  expect(errs).toEqual([]);
});
