import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 53 — Chợ đầu mối sáng sớm: nút "Dậy 5:00 đi chợ" ở Tổng kết ngày, mua hàng ngon / tươi, mặc cả, hàng ngon làm ly lên hạng, hàng tươi quá hạn thì hỏng.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, st = g.state, s = g.state.value, W = b.wholesale, biz = b.biz; return ${fn}; })()`) as Promise<any>;

test("Phase 53: đi chợ đầu mối, mua hàng ngon, ly lên hạng, hàng tươi hỏng", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { ...({ wholesale: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(g.dialogue.close(), 0)");

  // chưa mở chợ Hiên Nhà (uy tín Lv.1): không có nút đi chợ
  await G(page, "(b.daySummary(true), 0)");
  await page.locator('[data-panel="stay"]').waitFor({ state: "visible" });
  expect(await page.locator('[data-panel="market"]').count()).toBe(0);
  await page.locator('[data-panel="stay"]').tap();

  // uy tín Lv.2: có nút; chọn đi chợ → sang ngày mới rồi mở bảng chợ
  await G(page, "(st.update((d) => { d.repLevel = 2; d.reputation = Math.max(d.reputation, 40); d.money = 1_000_000; }), 0)");
  const day0 = await G(page, "s.day");
  await G(page, "(b.daySummary(true), 0)");
  await page.locator('[data-panel="market"]').tap();
  const panel = page.locator('[data-name="Wholesale"]');
  await panel.waitFor({ state: "visible", timeout: 20_000 });
  expect(await G(page, "[s.day, s.minuteOfDay]")).toEqual([day0 + 1, 360]);

  // mua hạt Cầu Đất 1 gói, sữa tươi 2 hộp, bánh mì lò 1 túi
  const beans0 = await G(page, "biz.stock('beans')"), milk0 = await G(page, "biz.stock('milk')"), money0 = await G(page, "s.money");
  await panel.locator('[data-good="beans-cd"] [data-qty="plus"]').tap();
  await panel.locator('[data-good="milk-fresh"] [data-qty="plus"]').tap();
  await panel.locator('[data-good="milk-fresh"] [data-qty="plus"]').tap();
  await panel.locator('[data-good="bread-hot"] [data-qty="plus"]').tap();
  // mặc cả một lần ở sữa: thắng hay thua đều mất 10 phút; thắng thì giá giảm 10%
  const priceBefore = Number(await panel.locator('[data-good="milk-fresh"] [data-price]').getAttribute("data-price"));
  await panel.locator('[data-good="milk-fresh"] [data-wh="haggle"]').tap();
  const priceAfter = Number(await panel.locator('[data-good="milk-fresh"] [data-price]').getAttribute("data-price"));
  const won = priceAfter < priceBefore;
  if (won) expect(priceAfter).toBe(Math.round((priceBefore * 0.9) / 500) * 500);
  else expect(priceAfter).toBe(priceBefore);
  expect(await panel.locator('[data-good="milk-fresh"] [data-wh="haggle"]').isDisabled()).toBe(true);
  const total = 130_000 + 2 * priceAfter + 32_000;
  await expect(panel.locator('[data-wh="total"]')).toContainText(total.toLocaleString("vi-VN"));
  await panel.locator('[data-panel="buy"]').tap();
  expect(await G(page, "[biz.stock('beans') - " + beans0 + ", biz.stock('milk') - " + milk0 + ", " + money0 + " - s.money]")).toEqual([500, 2000, total]);
  expect(await G(page, "[s.wholesale.lots.beans.grade, s.wholesale.lots.beans.exp, s.wholesale.lots.milk.exp, s.wholesale.lots.bread.exp, s.today.cost >= " + total + "]")).toEqual([2, 0, day0 + 2, day0 + 1, true]);

  // về quán: đồng hồ chạy thêm 45 phút + 10 phút mặc cả
  await panel.locator('[data-panel="home"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.minuteOfDay >= 360 + 55);
  expect(await G(page, "[s.minuteOfDay, s.wholesale.trips]")).toEqual([360 + 55, 1]);

  // kho hiện phần hàng chợ
  await G(page, "(b.ingredientsPanel.show(), 0)");
  await expect(page.locator('[data-lot="beans"]')).toBeVisible();
  await G(page, "(b.ingredientsPanel.close(), 0)");

  // hàng rất ngon (Cầu Đất): ly dở lên ly khá, ly khá lên ngon; hàng chợ được dùng trước
  const den = "biz.recipe('den')";
  expect(await G(page, `[biz.use(${den}, 1), biz.use(${den}, 2), biz.use(${den}, 3), s.wholesale.lots.beans.n]`)).toEqual([2, 3, 3, 500 - 60]);
  // hàng ngon thường (Tây Nguyên): chỉ ly khá lên ngon
  await G(page, "(st.update((d) => { d.wholesale.lots.beans = { n: 100, grade: 1, exp: 0 }; }), 0)");
  expect(await G(page, `[biz.use(${den}, 1), biz.use(${den}, 2)]`)).toEqual([1, 3]);
  // pha lên khay cũng lên hạng, và ghi chất lượng đã lên hạng vào ly
  expect(await G(page, `[biz.finishBrew(${den}, 2), biz.lastQuality, biz.ready.at(-1).quality]`)).toEqual([true, 3, 3]);
  // hết lô thì không lên hạng nữa
  await G(page, "(st.update((d) => { delete d.wholesale.lots.beans; }), 0)");
  expect(await G(page, `biz.use(${den}, 2)`)).toBe(2);

  // hàng tươi: bánh mì chỉ dùng trong ngày mua (sang ngày kia là hỏng), sữa dùng được thêm một ngày nữa
  const milkNow = await G(page, "biz.stock('milk')"), lot = await G(page, "s.wholesale.lots.milk.n");
  expect((await G(page, `W.spoil(${day0 + 2})`)).map((x: any) => x.ing)).toEqual(["bread"]);
  expect(await G(page, "!!s.wholesale.lots.milk")).toBe(true);
  const bad = await G(page, `W.spoil(${day0 + 3})`);
  expect(bad.map((x: any) => [x.ing, x.n])).toContainEqual(["milk", Math.min(milkNow, lot)]);
  expect(await G(page, "[biz.stock('milk'), !!s.wholesale.lots.milk]")).toEqual([milkNow - Math.min(milkNow, lot), false]);

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 53: tắt đi thì không có nút đi chợ và không lên hạng", async ({ page }, info) => {
  test.setTimeout(120_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(g.dialogue.close(), st.update((d) => { d.repLevel = 2; d.wholesale = { lots: { beans: { n: 500, grade: 2, exp: 0 } }, trips: 0 }; }), b.daySummary(true), 0)");
  await page.locator('[data-panel="stay"]').waitFor({ state: "visible" });
  expect(await page.locator('[data-panel="market"]').count()).toBe(0);
  expect(await G(page, "biz.use(biz.recipe('den'), 1)")).toBe(1);
  expect(errors, errors.join("\n")).toEqual([]);
});
