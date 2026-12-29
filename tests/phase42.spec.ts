import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 42 — Xe cà phê thứ hai: mua xe, đặt ở khu khác, giao người phụ trông, tự bán trong ca, sổ bán hàng tách riêng từng xe.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, SF = b.staff, C2 = b.cart2, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 42: xe cà phê thứ hai — mua, đặt khu khác, người trông, tự bán, sổ tách riêng", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(st.update((d) => { d.reputation = 80; d.repLevel = 3; d.money = 12_000_000; }), t.set(1, H(7, 50)), 0)");

  // --- mở từ Kế hoạch lớn; khu quầy chính không đặt được; mua xe đặt ở chợ ---
  await G(page, "(b.plansPanel.show(), 0)");
  await page.locator('[data-name="Plans"] [data-plan="cart2-open"]').tap();
  const panel = page.locator('[data-name="Cart2"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-c2zone="hoasua"]')).toContainText("Quầy chính đang ở khu này");
  await expect(panel.locator('[data-c2zone="bosong"]')).toContainText("Cần uy tín Lv.4");
  await panel.locator('[data-c2go="cho"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã đặt xe thứ hai");
  await expect.poll(() => G(page, "[C2.owned, C2.zone.id, s.money, w.cart2DX]")).toEqual([true, "cho", 2_000_000, 3640]);
  await expect(panel.locator('[data-cart2="status"]')).toContainText("Chưa ai trông");

  // --- giao cho Tú trông: Tú chưa có ca thì làm cả ngày, không đứng quầy chính ---
  await panel.locator('[data-helper="tu"]').tap();
  expect(await G(page, "[C2.helper, SF.shiftOf('tu'), SF.onDuty(H(8)).map((d) => d.id)]")).toEqual(["tu", "ca", []]);
  await expect(panel.locator('[data-cart2="status"]')).toContainText("Đang bán, Tú trông");
  await page.screenshot({ path: shot(info, "xe_thu_hai_bang") });
  await panel.locator('[data-panel="close"]').tap();
  await G(page, "(() => { for (let i = 0; i < 4; i++) w.step(0.1); })()");
  const shown = await G(page, "w.cart2View.shown");
  expect(shown.map((x: any) => x.look)).toEqual(["sv1"]);
  expect(shown[0].x).toBeGreaterThan(3640);
  expect(await G(page, "w.staffView.shown.length")).toBe(0);

  // --- trong ca: xe hai tự bán theo khách của chợ buổi sáng, dùng chung kho, tiền vào ví, Tú có công và kinh nghiệm ---
  await G(page, "(SF.rng = () => 0.3, 0)");
  const m0 = await G(page, "s.money"), beans0 = await G(page, "s.stock.beans + s.stock.tea");
  await G(page, "(() => { for (let m = H(8); m < H(10); m++) b.cart2Minute(m); })()");
  const c2 = await G(page, "s.today.cart2");
  expect(c2.cups).toBeGreaterThanOrEqual(3);
  expect(c2.revenue).toBeGreaterThan(0);
  expect(await G(page, "s.money")).toBe(m0 + c2.revenue + c2.tips);
  expect(await G(page, "s.stock.beans + s.stock.tea")).toBeLessThan(beans0);
  expect(await G(page, "[s.today.staffPay.tu, SF.get('tu').xp >= " + c2.cups + "]")).toEqual([120_000, true]);
  expect(await G(page, "s.today.cups")).toBe(0);   // ly xe hai không tính vào quầy chính
  // chợ chiều vắng hơn sáng
  const busy = await G(page, "C2.zoneRate(H(8))"), quiet = await G(page, "C2.zoneRate(H(14))");
  expect(busy).toBeGreaterThan(quiet);

  // --- hết nguyên liệu: khách về, báo một lần ---
  await G(page, "(st.update((d) => { for (const k of Object.keys(d.stock)) d.stock[k] = 0; }), (() => { for (let m = H(10); m < H(11); m++) b.cart2Minute(m); })(), 0)");
  expect(await G(page, "s.today.cart2.out")).toBeGreaterThan(0);
  await expect(page.locator(".toast")).toContainText("hết nguyên liệu");

  // --- quầy chính không dời tới khu xe hai đang đứng; bản đồ có đánh dấu ---
  await G(page, "(st.update((d) => { d.stock.beans = 500; d.stock.cup = 50; }), void b.moveStall('cho'), 0)");
  await expect(page.locator(".toast")).toContainText("Xe thứ hai đang bán ở đây");
  expect(await G(page, "b.areas.stall.id")).toBe("hoasua");
  await G(page, "(b.mapPanel.show(), 0)");
  await expect(page.locator('[data-name="Map"] [data-zone="cho"] [data-map-cart2]')).toBeVisible();
  await expect(page.locator('[data-name="Map"] [data-move="cho"]')).toHaveCount(0);
  await G(page, "(b.mapPanel.close(), 0)");

  // --- dời xe hai sang công viên; đổi người trông: người cũ về nghỉ ---
  await G(page, "(b.setCart2Zone('congvien'), b.setCart2Helper('ngan'), 0)");
  await page.waitForTimeout(400);
  await page.locator('[data-name="Cart2"] [data-panel="close"]').tap();
  await expect(page.locator('[data-name="Cart2"]')).toBeHidden();
  expect(await G(page, "[C2.zone.id, w.cart2DX, C2.helper, SF.shiftOf('tu'), SF.shiftOf('ngan')]")).toEqual(["congvien", 5060, "tu", "sang", "chieu"]);   // 0.109.0: hai người cùng trông, tự chia ca
  // ra công viên xem xe hai
  await G(page, "(w.setLimit(b.areas.limitX), void b.travel('congvien'), 0)");
  await page.waitForTimeout(2500);
  await G(page, "(() => { for (let i = 0; i < 4; i++) w.step(0.1); })()");
  await page.screenshot({ path: shot(info, "xe_thu_hai_pho") });

  // --- tổng kết cuối ngày: phần xe hai tách riêng, trừ phí giữ xe khi sang ngày ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(w.customers.clear(), t.set(1, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="cart2"]')).toContainText(`Xe thứ hai: ${c2.cups} ly`);
  await expect(sum.locator('[data-sum="cart2-upkeep"]')).toContainText("−40.000đ");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "s.history[s.history.length - 1].cart2")).toEqual({ cups: c2.cups, revenue: c2.revenue, tips: c2.tips, upkeep: 40_000 });
  expect(errors, errors.join("\n")).toEqual([]);
});
