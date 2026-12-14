import { test, expect } from "@playwright/test";
import { boot } from "./helpers";
test.use({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
// 0.82: quán trong nhà trên màn hình ngang — phòng to vừa bề ngang, kéo lên xuống để xem cả quán
test("Quán trong nhà trên màn hình ngang: kéo lên xuống", async ({ page }) => {
  test.setTimeout(200_000);
  await boot(page, undefined, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv, w = g.world; w.customers.autoSpawn = false; w.customers.clear(); g.time.set(1, 12*60); g.state.update((d) => { d.reputation = 90; d.repLevel = 3; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: ['table4','table5','pastry','kitchen','tranh','denlong','caycanh'] }; }); })()`);
  await page.waitForTimeout(500);
  await page.locator('[data-action="inside"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
  await page.evaluate(`(() => { const F = window.__gpv.boot.floor; F.rate = () => 0; for (const [r,l,t] of [['den','kh_vp1','office'],['sua','sv1','student'],['banhmichao','cn1','casual'],['den','kh_vp2','office'],['sua','kh_hs1','student']]) F.spawn({ recipe: r, look: l, type: t }); for (let i=0;i<40;i++) window.__gpv.world.step(0.1); })()`);
  await page.waitForTimeout(3500);
  await page.screenshot({ path: "docs/screens/quan_ngang.png" });
  const y0 = await page.evaluate(`window.__gpv.world.interior.fit.y`);
  // Phase 77: trong quán chỉ thấy phòng quán, camera mở ra ở sát đáy phòng → kéo xuống để xem phần trên (kéo lên thì đã hết đường)
  await page.mouse.move(300, 120); await page.mouse.down(); await page.mouse.move(300, 300, { steps: 8 }); await page.mouse.up();
  const y1 = await page.evaluate(`window.__gpv.world.interior.fit.y`);
  expect(y1).toBeGreaterThan(y0 as number);
  await page.waitForTimeout(300);
  await page.screenshot({ path: "docs/screens/quan_ngang_keo.png" });
});
