import { expect, test } from "@playwright/test";
import { boot } from "./helpers";

// 0.101.80 — đã gỡ Vào quán: không nút, không vào được; mặt tiền quán vẫn hiện ngoài phố.
test("Đã gỡ Vào quán: không nút, không vào được", async ({ page }) => {
  test.setTimeout(120_000);
  const errs = await boot(page, undefined, { life: true, zones: true, ...({ noinside: true, dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv; g.state.update((d) => { d.reputation = 90; d.repLevel = 4; d.money = 9000000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }); })()`);
  await page.waitForTimeout(1500);
  await page.evaluate(`window.__gpv.boot.toggleInside(true)`);
  await page.waitForTimeout(800);
  expect(await page.evaluate(`window.__gpv.world.inside`)).toBe(false);
  expect(await page.evaluate(`(() => { const b = document.querySelector('[data-action="inside"]'); return !b || b.hidden; })()`)).toBe(true);
  await page.evaluate(`window.__gpv.boot.dreamPanel.show()`);
  await page.waitForTimeout(500);
  expect(await page.locator('[data-dream="enter"]').count()).toBe(0);
  expect(errs).toEqual([]);
});
