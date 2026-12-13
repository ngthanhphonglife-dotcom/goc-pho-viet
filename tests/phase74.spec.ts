import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 74 — Chi nhánh: nâng xe thứ hai thành quán nhỏ ở công viên / bờ sông; sổ chuỗi quán chính + chi nhánh.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, SF = b.staff, C2 = b.cart2, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

test("Phase 74: chi nhánh — điều kiện, nâng cấp, bán nhiều hơn, sổ chuỗi", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(st.update((d) => { d.reputation = 100; d.repLevel = 4; d.money = 40_000_000; d.dream = { stage: 'none' }; }), t.set(1, H(7, 50)), 0)");
  const lv = await G(page, "C2.branchBlocked");
  expect(lv).toBe("Cần có xe thứ hai trước");

  // mua xe hai ở chợ: chưa nâng được (khu không hợp, quán chưa khai trương)
  await G(page, "(b.buyCart2('cho'), 0)");
  expect(await G(page, "[C2.owned, C2.zone.id]")).toEqual([true, "cho"]);
  expect(await G(page, "C2.branchBlocked")).toBe("Cần khai trương quán có mặt bằng trước");
  await G(page, "(st.update((d) => { d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), 0)");
  expect(await G(page, "C2.branchBlocked")).toContain("dời xe sang đó trước");
  await G(page, "(b.setCart2Zone('congvien'), 0)");
  expect(await G(page, "C2.branchBlocked")).toBeNull();

  // xe hai bán thường trước khi nâng cấp
  await G(page, "(b.setCart2Helper('tu'), SF.rng = () => 0.3, 0)");
  const rate0 = await G(page, "C2.zoneRate(H(8))");
  await G(page, "(() => { for (let m = H(8); m < H(11); m++) b.cart2Minute(m); })()");
  const cups0 = await G(page, "s.today.cart2.cups");
  expect(cups0).toBeGreaterThan(0);
  expect(await G(page, "C2.upkeep")).toBe(40_000);

  // nâng lên chi nhánh qua bảng
  await G(page, "(b.cart2Panel.show(), 0)");
  const panel = page.locator('[data-name="Cart2"]');
  await expect(panel.locator('[data-cart2="chain"]')).toContainText("Cả chuỗi hôm nay");
  const money0 = await G(page, "s.money");
  await panel.locator('[data-cart2="branch-go"]').tap();
  await expect(page.locator(".toast")).toContainText("Chi nhánh đã khai trương");
  expect(await G(page, "[C2.branch, s.money, C2.upkeep]")).toEqual([true, money0 - 12_000_000, 160_000]);
  await expect(panel.locator('[data-cart2="branch"]')).toHaveCount(0);
  expect(await G(page, "C2.zoneRate(H(8))")).toBeGreaterThan(rate0);

  // chi nhánh không dời tới khu không hợp
  expect(await G(page, "C2.zoneBlocked('cho')")).toContain("Chi nhánh chỉ đặt");
  expect(await G(page, "C2.zoneBlocked('bosong')")).toBeNull();

  // cùng giờ, cùng kiểu: chi nhánh bán nhiều hơn xe
  await G(page, "(() => { s.today.cart2 = { cups: 0, revenue: 0, tips: 0 }; b.cart2Acc = 0; SF.rng = () => 0.3; })()");
  await G(page, "(() => { for (let m = H(8); m < H(11); m++) b.cart2Minute(m); })()");
  expect(await G(page, "s.today.cart2.cups")).toBeGreaterThan(cups0);

  // sổ chuỗi: quán chính + chi nhánh
  await G(page, "(b.cart2Panel.show(), 0)");
  await expect(panel.locator('[data-cart2="chain"]')).toContainText("Chi nhánh hôm nay");
  await panel.locator('[data-panel="close"]').tap();
  expect(errors).toEqual([]);
});
