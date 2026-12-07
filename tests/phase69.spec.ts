import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 69 — Bếp nhỏ trong quán: bánh mì chảo, bánh mì thập cẩm (chỉ khách trong quán gọi).

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, F = b.floor, C = b.cafe, P = b.brewPanel, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 69: mua bếp nhỏ, món của bếp chỉ trong quán, làm bánh mì chảo", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(12)), st.update((d) => { d.reputation = 90; d.repLevel = 3; d.money = 5_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), 0)");
  // chưa có bếp: món của bếp không có trên thực đơn
  expect(await G(page, "biz.menu.some((r) => r.cafe)")).toBe(false);
  await G(page, "(b.cafePanel.show(), 0)");
  await page.locator('[data-buy="kitchen"]').tap();
  expect(await G(page, "[C.kitchen, s.money]")).toEqual([true, 3_000_000]);
  expect(await G(page, "biz.menu.filter((r) => r.cafe).map((r) => r.id)")).toEqual(["banhmichao", "banhmithapcam"]);
  // ngoài phố: khách không gọi món của bếp
  expect(await G(page, "Array.from({ length: 300 }, () => b.pickRecipe('office')).some((id) => biz.recipe(id).cafe)")).toBe(false);
  await G(page, "(b.cafePanel.close(), 0)");
  await page.locator('[data-action="inside"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
  // trong quán giờ trưa: khách hay gọi món của bếp
  const n = await G(page, "Array.from({ length: 400 }, () => b.pickRecipe('office')).filter((id) => biz.recipe(id).cafe).length");
  expect(n).toBeGreaterThan(40);
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "quan_bep") });
  // làm bánh mì chảo trên quầy
  await G(page, "(window.__q = null, P.show(biz.recipe('banhmichao')).then((q) => window.__q = q), 0)");
  await page.waitForTimeout(400);
  await G(page, "(P.use('bread', 'oven'), P.use('egg', 'pan'), P.desk$.toast = 1, P.desk$.cook = 1, P.use('bread', 'board'), P.use('knife', 'board'), P.use('pate', 'board'), P.use('pate', 'board'), P.use('pan', 'board'), P.use('cha', 'board'), P.use('cha', 'board'), P.use('dochua', 'board'), P.pourExact('sauce', 'board', 0.3), P.use('bread', 'tray'), 0)");
  await expect(page.locator('[data-name="Brew"]')).toBeHidden({ timeout: 8000 });
  expect(await page.evaluate(() => (window as any).__q)).toBeGreaterThanOrEqual(2);
  expect(errors, errors.join("\n")).toEqual([]);
});
