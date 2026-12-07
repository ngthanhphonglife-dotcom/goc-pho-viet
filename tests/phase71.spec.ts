import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 71 — Chill ngoài giờ: câu cá ở bờ sông, ném vòng ở chợ đêm, đá cầu với tụi nhỏ ở công viên.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, CH = b.chill, P = b.chillPanel, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

test("Phase 71: câu cá, ném vòng, đá cầu — giờ chơi, quà, đồng hồ, mỗi ngày một lần", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), st.update((d) => { d.reputation = 100; d.repLevel = 5; d.money = 1_000_000; d.stock.beans = 0; d.stock.condensed = 0; d.stock.peach = 0; }), t.set(1, H(10)), 0)");

  // bản đồ có nút Chill ngoài giờ; 10:00 thì cả ba trò đều chưa tới giờ
  await page.locator('[data-action="map"]').tap();
  await page.locator('[data-map="chill"]').tap();
  const panel = page.locator('[data-name="Chill"]');
  await expect(panel.locator("[data-chill]")).toHaveCount(3);
  for (const id of ["fish", "ring", "kick"]) await expect(panel.locator(`[data-play="${id}"]`)).toBeDisabled();
  await expect(panel.locator('[data-chill="fish"]')).toContainText("Chỉ chơi lúc 5:00–9:00, 16:00–19:00");
  await page.screenshot({ path: shot(info, "chill_bang") });
  await G(page, "(P.close(), 0)");

  // câu cá 16:30: mini-game thật (quăng cần, chờ phao), rồi kết thúc với 2 con cá (một con chép vàng)
  await G(page, "(t.set(1, H(16, 30)), P.h.rng = () => 0.99, P.show(), 0)");   // phao chìm muộn nhất (3,5 giây)
  await expect(panel.locator('[data-play="fish"]')).toBeEnabled();
  await panel.locator('[data-play="fish"]').tap();
  await expect(panel.locator('[data-game="fish"]')).toBeVisible();
  await expect(panel.locator(".cg-status")).toContainText("chờ phao chìm");
  await panel.locator('[data-pull]').tap();   // giật khi phao chưa chìm → cá chạy
  await expect(panel.locator(".cg-status")).toContainText("Giật sớm");
  await page.screenshot({ path: shot(info, "chill_cau_ca") });
  await G(page, "(b.health.add(-50, 1), 0)");
  const m0 = await G(page, "s.money"), r0 = await G(page, "s.reputation"), e0 = await G(page, "b.health.energy");
  await G(page, "(P.finishNow({ fish: ['ro', 'vang'] }), P.close(), 0)");
  await page.waitForTimeout(400);
  expect(await G(page, "s.money - " + m0)).toBe(180_000);
  expect(await G(page, "s.reputation - " + r0)).toBe(2);
  const mm = await G(page, "s.minuteOfDay");
  expect(mm).toBeGreaterThanOrEqual(17 * 60 + 30); expect(mm).toBeLessThan(17 * 60 + 40);   // +60 phút (đồng hồ vẫn chạy chút ít lúc chơi)
  expect(await G(page, "b.health.energy - " + e0)).toBeGreaterThan(10);
  expect(await G(page, "[CH.doneToday('fish', 1), CH.best('fish'), b.chillWhy('fish')]")).toEqual([true, 2, "Hôm nay chơi rồi"]);

  // ném vòng 19:30: chơi thật ba vòng (bấm Ném ba lần) rồi Về quán
  await G(page, "(t.set(1, H(19, 30)), P.show(), 0)");
  await panel.locator('[data-play="ring"]').tap();
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(250); await panel.locator('[data-toss]').tap(); }
  await expect(panel.locator(".cg-dot")).toHaveCount(3);
  await page.screenshot({ path: shot(info, "chill_nem_vong") });
  await panel.locator("[data-chill-done]").tap();
  await page.waitForTimeout(400);
  expect(await G(page, "CH.doneToday('ring', 1)")).toBe(true);
  // quà ném vòng tính theo số vòng trúng; trúng cả ba lần đầu thì được Đèn lồng
  expect(await G(page, "CH.reward('ring', { hits: 3 })")).toEqual({ money: 0, reputation: 0, stock: { condensed: 380, beans: 500, peach: 12 }, decor: ["lantern_stand"], lines: ["Trúng 3 vòng: hộp sữa đặc, gói cà phê hạt, hộp đào ngâm.", "Quà lớn: một chiếc Đèn lồng trang trí."] });

  // hôm sau: ném vòng trúng 3 → nguyên liệu + đèn lồng vào kho trang trí
  await G(page, "(t.set(2, H(19, 30)), 0)");
  const beans = await G(page, "s.stock.beans ?? 0");
  await G(page, "(b.playChill('ring'), 0)");
  await expect(panel.locator('[data-game="ring"]')).toBeVisible();
  await G(page, "(P.finishNow({ hits: 3 }), P.close(), 0)");
  await page.waitForTimeout(400);
  expect(await G(page, "[s.stock.beans - " + beans + ", b.decor.owned('lantern_stand'), CH.gotGift('lantern_stand')]")).toEqual([500, 1, true]);
  expect(await G(page, "CH.reward('ring', { hits: 3 }).decor")).toEqual([]);   // quà lớn chỉ một lần

  // đá cầu 15:00: chơi thật (đá ngay → hụt), rồi lần khác giữ 9 lần → +3 uy tín và Biển Xin chào
  await G(page, "(t.set(3, H(15)), P.show(), 0)");
  await panel.locator('[data-play="kick"]').tap();
  await page.waitForTimeout(700);
  await panel.locator("[data-kick]").tap();
  await expect(panel.locator("[data-chill-done]")).toBeVisible();
  await page.screenshot({ path: shot(info, "chill_da_cau") });
  await panel.locator("[data-chill-done]").tap();
  await page.waitForTimeout(400);
  await G(page, "(t.set(4, H(15)), 0)");
  const r1 = await G(page, "s.reputation");
  await G(page, "(b.playChill('kick'), 0)");
  await expect(panel.locator('[data-game="kick"]')).toBeVisible();
  await G(page, "(P.finishNow({ kicks: 9 }), P.close(), 0)");
  await page.waitForTimeout(400);
  expect(await G(page, "[s.reputation - " + r1 + ", b.decor.owned('sign_welcome'), CH.best('kick')]")).toEqual([3, 1, 9]);
  const mk = await G(page, "s.minuteOfDay");
  expect(mk).toBeGreaterThanOrEqual(15 * 60 + 45); expect(mk).toBeLessThan(15 * 60 + 55);

  // đóng giữa chừng thì không tính; đang ở trong quán thì không đi được; khu chưa mở thì khoá
  await G(page, "(t.set(5, H(16, 30)), b.playChill('fish'), 0)");
  await expect(panel.locator('[data-game="fish"]')).toBeVisible();
  await G(page, "(P.close(), 0)");
  await page.waitForTimeout(300);
  expect(await G(page, "[CH.doneToday('fish', 5), s.minuteOfDay < 16 * 60 + 40]")).toEqual([false, true]);
  await G(page, "(st.update((d) => { d.repLevel = 3; d.reputation = 50; }), 0)");
  expect(await G(page, "b.chillWhy('fish')")).toBe("Cần mở khu Bờ sông");
  expect(errors, errors.join("\n")).toEqual([]);
});
