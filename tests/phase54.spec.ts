import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 54 — Rang xay tại quán: nút "Dậy sớm rang cà phê" từ uy tín Lv.3, mua hạt xanh, rang vừa / đậm, ra lò đúng lúc thì hạt lên hạng.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, st = g.state, s = g.state.value, R = b.roast, P = b.roastPanel, biz = b.biz; return ${fn}; })()`) as Promise<any>;

test("Phase 54: rang cà phê, chấm vùng đẹp, hạt rang lên hạng, mất thời gian", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { ...({ roast: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(g.dialogue.close(), 0)");

  // chấm điểm theo vùng (không cần mở bảng)
  expect(await G(page, "['light', 'dark'].map((k) => [0.1, 0.5, 0.42, 0.95].map((p) => R.judge(k, p)))")).toEqual([["raw", "perfect", "good", "burnt"], ["raw", "raw", "raw", "burnt"]]);
  expect(await G(page, "[R.judge('dark', 0.77), R.judge('dark', 0.66), R.judge('dark', 0.9)]")).toEqual(["perfect", "good", "burnt"]);

  // uy tín Lv.2: chưa có nút rang
  await G(page, "(st.update((d) => { d.repLevel = 2; d.money = 1_000_000; }), 0)");
  await G(page, "(b.daySummary(true), 0)");
  await page.locator('[data-panel="stay"]').waitFor({ state: "visible" });
  expect(await page.locator('[data-panel="roast"]').count()).toBe(0);
  await page.locator('[data-panel="stay"]').tap();

  // uy tín Lv.3: có nút, chọn rang → sang ngày mới rồi mở bảng rang
  await G(page, "(st.update((d) => { d.repLevel = 3; }), 0)");
  const day0 = await G(page, "s.day");
  await G(page, "(b.daySummary(true), 0)");
  await page.locator('[data-panel="roast"]').tap();
  const panel = page.locator('[data-name="Roast"]');
  await panel.waitFor({ state: "visible", timeout: 20_000 });
  expect(await G(page, "[s.day, s.minuteOfDay]")).toEqual([day0 + 1, 360]);
  const price = await G(page, "R.price()"), money0 = await G(page, "s.money"), beans0 = await G(page, "biz.stock('beans')");
  await expect(panel.locator('[data-panel="drop"]')).toBeDisabled();

  // mẻ 1: rang vừa, ra lò ở 0,52 = hoàn hảo
  await G(page, "(P.debugPos = 0.52, 0)");
  await panel.locator('[data-panel="start"]').tap();
  await expect(panel.locator('[data-panel="drop"]')).toBeEnabled();
  await panel.locator('[data-panel="drop"]').tap();
  await expect(panel.locator('[data-rs="msg"]')).toContainText("Hoàn hảo");
  expect(await G(page, "[biz.stock('beans') - " + beans0 + ", " + money0 + " - s.money, s.wholesale.lots.beans.grade, s.wholesale.lots.beans.src, s.roast.batches, s.roast.perfect]")).toEqual([500, price, 2, "roast", 1, 1]);

  // mẻ 2: rang đậm, 0,66 = khá (lô vẫn giữ hạng cao nhất), mẻ 3: 0,2 = sống (hạt thường, không thêm vào lô)
  await panel.locator('[data-roast="dark"]').tap();
  await G(page, "(P.debugPos = 0.66, 0)");
  await panel.locator('[data-panel="start"]').tap();
  await panel.locator('[data-panel="drop"]').tap();
  await expect(panel.locator('[data-rs="msg"]')).toContainText("Khá đẹp");
  await G(page, "(P.debugPos = 0.2, 0)");
  await panel.locator('[data-panel="start"]').tap();
  await panel.locator('[data-panel="drop"]').tap();
  await expect(panel.locator('[data-rs="msg"]')).toContainText("còn sống");
  expect(await G(page, "[biz.stock('beans') - " + beans0 + ", s.wholesale.lots.beans.n, s.wholesale.lots.beans.grade, s.roast.batches]")).toEqual([1500, 1000, 2, 3]);
  // hết 3 mẻ: không rang thêm được
  await expect(panel.locator('[data-panel="start"]')).toBeDisabled();

  // về quán: đồng hồ chạy thêm 3 × 25 phút
  await panel.locator('[data-panel="home"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.minuteOfDay >= 360 + 75);
  expect(await G(page, "s.minuteOfDay")).toBe(360 + 75);

  // hạt tự rang làm ly lên hạng (ly dở thành khá), kho ghi "Tự rang"
  expect(await G(page, "b.wholesale.lift(biz.recipe('sua'), 1)")).toBe(2);
  await G(page, "(b.ingredientsPanel.show(), 0)");
  await expect(page.locator('[data-lot="beans"]')).toContainText("Tự rang");
  await G(page, "(b.ingredientsPanel.close(), 0)");

  expect(errors).toEqual([]);
});

test("Phase 54: tắt đi thì không có nút rang", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(g.dialogue.close(), st.update((d) => { d.repLevel = 4; }), b.daySummary(true), 0)");
  await page.locator('[data-panel="stay"]').waitFor({ state: "visible" });
  expect(await page.locator('[data-panel="roast"]').count()).toBe(0);
  expect(errors).toEqual([]);
});
