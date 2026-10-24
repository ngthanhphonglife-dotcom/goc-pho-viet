import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 48 — Hội chợ cuối tuần: tối Chủ Nhật phố đi bộ, gian hàng, gian riêng của quán, trò chơi miễn phí (ném vòng, đoán món), trao giải uy tín.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, F = b.fair, FP = b.fairPanel, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 10) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 48: hội chợ cuối tuần — đăng ký gian, phố đi bộ, trò chơi, trao giải", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ fair: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(6, H(9)), 0)");

  // --- lịch: tối Chủ Nhật từ ngày 7 ---
  expect(await G(page, "[F.isFairDay(6), F.isFairDay(7), F.isFairDay(14), F.isFairDay(3), F.next(1), F.next(8), F.active(7, H(15, 59)), F.active(7, H(16)), F.active(7, H(22))]"))
    .toEqual([false, true, true, false, 7, 14, false, true, false]);

  // --- đăng ký gian hàng từ Quầy hàng (thứ Bảy, cho tối mai) ---
  await G(page, "(b.stallPanel.show(), 0)");
  await page.locator('[data-name="Stall"] [data-stall="fair"]').tap();
  const panel = page.locator('[data-name="Fair"]');
  await expect(panel.locator('[data-fair="off"]')).toContainText("Hội chợ tối Chủ Nhật ngày 7, 16:00–22:00");
  await expect(panel.locator('[data-game="vong"]')).toBeDisabled();
  const m0 = await G(page, "s.money");
  await panel.locator('[data-fair="register"]').tap();
  await expect(panel.locator('[data-fair="registered"]')).toContainText("Đã có gian cho hội chợ ngày 7");
  expect(await G(page, "[s.money, F.registered(7), F.registerBlocked(7, 6, H(9), 9e6)]")).toEqual([m0 - 50_000, true, "Đã đăng ký gian hàng rồi."]);
  expect(await G(page, "F.registerBlocked(8, 6, H(9), 9e6)")).toBe("Hôm đó không có hội chợ.");
  await panel.locator('[data-panel="close"]').tap();

  // --- 16:00 Chủ Nhật: phố đi bộ, gian hàng dưới đường, cờ trên quầy, xe cộ tạm tránh ---
  const dens = await G(page, "w.traffic.density");
  await G(page, "(t.set(7, H(16, 5)), step(10), 0)");
  await expect(page.locator(".toast")).toContainText("Hội chợ cuối tuần bắt đầu! Gian của quán đã treo cờ");
  const shown = await G(page, "w.fairShown");
  expect(shown.on && shown.reg && shown.hotspot).toBe(true);
  expect(shown.tents).toEqual(expect.arrayContaining(["TRÒ CHƠI", "ĐỒ KHÔ CÔ BA", "GIAN HỘI CHỢ"]));
  expect(await G(page, "[w.traffic.density, F.rateMul(7, H(17)), F.rateMul(14, H(17)), F.rateMul(7, H(10))]")).toEqual([0, 1.6, 1.15, 1]);
  await page.screenshot({ path: shot(info, "hoi_cho") });

  // --- gian trò chơi: chạm vào gian ngoài phố ---
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'fairgames')), 0)");
  await expect(panel.locator('[data-fair="on"]')).toBeVisible();
  await expect(panel.locator('[data-fair="plays"]')).toContainText("Còn 3 lượt · đã có 0 vé");
  // ném vòng: kim giữa vùng xanh → trúng cả 3
  await panel.locator('[data-game="vong"]').tap();
  await G(page, "(FP.fixedPos = 0.5, 0)");
  await page.waitForTimeout(100);
  for (let i = 0; i < 3; i++) await panel.locator('[data-fair="throw"]').tap();
  await expect(panel.locator('[data-fair="score"]')).toHaveAttribute("data-tickets", "3");
  await panel.locator('[data-fair="back"]').tap();
  // đoán món: đọc nguyên liệu, chọn đúng tên
  await panel.locator('[data-game="doan"]').tap();
  await expect(panel.locator('[data-fair="parts"]')).toBeVisible();
  await page.screenshot({ path: shot(info, "tro_choi_hoi_cho") });
  for (let i = 0; i < 3; i++) { await panel.locator('[data-right="true"]').tap(); await page.waitForTimeout(600); }
  await expect(panel.locator('[data-fair="score"]')).toHaveAttribute("data-tickets", "3");
  await panel.locator('[data-fair="back"]').tap();
  // ném trượt cả 3 → không có vé; hết lượt
  await panel.locator('[data-game="vong"]').tap();
  await G(page, "(FP.fixedPos = 0.05, 0)");
  await page.waitForTimeout(100);
  for (let i = 0; i < 3; i++) await panel.locator('[data-fair="throw"]').tap();
  await expect(panel.locator('[data-fair="score"]')).toHaveAttribute("data-tickets", "0");
  await panel.locator('[data-fair="back"]').tap();
  await expect(panel.locator('[data-fair="plays"]')).toContainText("Còn 0 lượt · đã có 6 vé");
  await expect(panel.locator('[data-game="doan"]')).toBeDisabled();
  await panel.locator('[data-panel="close"]').tap();

  // --- bán ở hội chợ: ly bán trong giờ hội chợ được tính cho gian ---
  const uid = await G(page, "cs.spawn('casual', 'sua', false, { x: 1720 + cs.dx, y: 1592 }).uid");
  await page.waitForFunction((u) => (window as any).__gpv.world.customers.front?.uid === u, uid);
  await G(page, `(biz.addReady('sua', 3), b.serveReady(${uid}), 0)`);
  await page.waitForFunction(() => ((window as any).__gpv.boot.fair.day(7).cups ?? 0) === 1);
  await G(page, "(() => { for (let i = 0; i < 11; i++) F.sale(7, i < 9); })()");
  expect(await G(page, "[F.day(7).cups, F.day(7).happy]")).toEqual([12, 10]);

  // --- 22:00: hội chợ tàn, trao giải; phố trở lại bình thường ---
  const r0 = await G(page, "s.reputation");
  await G(page, "(t.set(7, H(22, 1)), step(5), 0)");
  await expect(panel.locator('[data-fair="result"]')).toBeVisible();
  await expect(panel.locator('[data-fair="fav"]')).toContainText("Gian hàng được yêu thích: uy tín +5");
  await expect(panel.locator('[data-fair="skill"]')).toContainText("Giải Khéo tay (6 vé): uy tín +2");
  await page.screenshot({ path: shot(info, "trao_giai_hoi_cho") });
  expect(await G(page, "[s.reputation - " + r0 + ", F.won, F.day(7).done, w.fairShown.on, w.fairShown.hotspot, w.traffic.density]")).toEqual([7, 1, true, false, false, dens]);
  await panel.locator('[data-panel="close"]').tap();
  expect(await G(page, "F.award(7)")).toBe(null);   // không trao hai lần

  // --- bão thì hoãn hội chợ ---
  expect(await G(page, "(F.stormy = (d) => d === 14, [F.isFairDay(14), F.postponed(14), F.registerBlocked(14, 10, H(9), 9e6)])")).toEqual([false, true, "Hội chợ hoãn vì bão."]);
  expect(errors, errors.join("\n")).toEqual([]);
});
