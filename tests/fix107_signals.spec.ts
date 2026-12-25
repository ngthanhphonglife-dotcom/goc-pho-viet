import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, w = g.world; return ${fn}; })()`) as Promise<any>;
const SHOWN = "w.actors.children.filter((c) => String(c.label).startsWith('signal:') && c.visible).map((c) => c.label)";

// 0.101.107 — phố không còn ngã ba: tắt đèn thì cả ảnh chibi cũng phải ẩn, kể cả khi ảnh tải xong trước lệnh tắt.
test("Phố không còn cột đèn giao thông bị sót lại", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(1200);
  expect(await G(page, SHOWN)).toEqual([]);
  await G(page, "(w.setSignals(true), w.signals.update(0.1), 0)");
  await expect.poll(() => G(page, SHOWN + ".filter((l) => l.endsWith('-art')).length")).toBe(3);   // ảnh đã tải, đèn đang bật
  await G(page, "(w.setSignals(false), 0)");
  await page.waitForTimeout(200);
  expect(await G(page, SHOWN)).toEqual([]);
  if (process.env.CHUP) { await G(page, "(w.player.setPos(3300, 1660), w.follow = false, w.centerOn(3300, false), 0)"); await page.waitForTimeout(700); await page.screenshot({ path: process.env.CHUP }); }
});
