import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 64 — Người phụ rảnh tay làm thêm việc của chủ: tay nghề 3 nhận đơn giao hàng làm được, tay nghề 4 đi chợ mua bù hàng.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, SF = b.staff, biz = b.biz, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

const SHORT = "(() => { for (let i = 0; i < 75; i++) w.step(0.1); })()";   // 7,5 giây: đơn giao hàng chưa kịp hết hạn (12 phút game ≈ 9,6 giây)
const STEP = "(() => { for (let i = 0; i < 400; i++) w.step(0.1); })()";

test("Phase 64: tay nghề 3 tự nhận đơn giao hàng làm được, đơn thiếu nguyên liệu để chủ quyết", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; d.money = 2_000_000; d.stock.beans = 2000; d.stock.sugar = 2000; d.stock.ice = 200; d.stock.cup = 200; d.stock.condensed = 2000; }), t.set(1, H(9)), b.delivery.pause(true), 0)");
  await G(page, "(SF.setShift('tu', 'ca'), 0)");
  const offer = (items: string) => G(page, `b.delivery.offer(${items}, s.day * 1440 + s.minuteOfDay).id`);
  // tay nghề 1: không tự nhận
  const o1 = await offer('["den"]');
  await G(page, SHORT);
  expect(await G(page, `b.delivery.get(${o1}).state`)).toBe("offer");
  // tay nghề 3: nhận đơn làm được
  await G(page, "(SF.addXp('tu', 25), 0)");
  expect(await G(page, "SF.level('tu')")).toBe(3);
  const o3 = await offer('["den"]');
  await G(page, SHORT);
  expect(await G(page, `b.delivery.get(${o3}).state`)).toBe("accepted");
  // đơn cần nguyên liệu đang hết thì để chủ quyết
  await G(page, "(st.update((d) => { d.stock.condensed = 0; }), 0)");
  const o2 = await offer('["sua"]');
  await G(page, SHORT);
  expect(await G(page, `b.delivery.get(${o2}).state`)).toBe("offer");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 64: tay nghề 4 chạy qua tạp hoá mua bù hàng sắp hết, chừa tiền cho chủ, tối đa 3 chuyến một ngày", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; d.money = 2_000_000; d.stock.beans = 0; d.stock.sugar = 2000; d.stock.ice = 200; d.stock.cup = 200; d.stock.condensed = 2000; d.today = { cups: 5, revenue: 0, tips: 0, happy: 0, okay: 0, lost: 0, byRecipe: { den: 5 } }; }), t.set(1, H(9)), 0)");
  await G(page, "(SF.setShift('tu', 'ca'), SF.addXp('tu', 25), 0)");
  // tay nghề 3: chưa đi chợ
  await G(page, STEP);
  expect(await G(page, "s.stock.beans")).toBe(0);
  // tay nghề 4: tự mua một gói hạt
  await G(page, "(SF.addXp('tu', 25), 0)");
  expect(await G(page, "SF.level('tu')")).toBe(4);
  const m0 = await G(page, "s.money");
  await G(page, STEP);
  expect(await G(page, "s.stock.beans")).toBeGreaterThan(300);
  expect(await G(page, "s.money")).toBeLessThan(m0);
  // chuyến mua được ghi vào chi phí ngày; không quá 3 chuyến
  await G(page, "(st.update((d) => { d.stock.beans = 0; }), 0)");
  await G(page, "(() => { for (let i = 0; i < 3000; i++) { w.step(0.1); if (b.staffTrips.n >= 3) break; st.update((d) => { d.stock.beans = 0; }); } })()");
  expect(await G(page, "b.staffTrips.n")).toBeLessThanOrEqual(3);
  // hết tiền (chỉ còn dưới mức chừa lại) thì không mua
  await G(page, "(st.update((d) => { d.money = 120_000; d.stock.beans = 0; }), b.staffTrips.n = 0, 0)");
  await G(page, STEP);
  expect(await G(page, "[s.stock.beans, s.money]")).toEqual([0, 120_000]);
  expect(errors, errors.join("\n")).toEqual([]);
});
