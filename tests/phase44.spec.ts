import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 44 — Đơn giao hàng qua ứng dụng ĂnNgay: đăng ký, đơn mới "Ting!", nhận / từ chối, shipper tới lấy món trên khay, trả tiền trừ phí, chấm sao, huỷ khi chờ lâu.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, D = b.delivery, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; const NOW = () => s.day * 1440 + s.minuteOfDay; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 44: đơn giao hàng — đăng ký, nhận đơn, shipper lấy món, sao, huỷ đơn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(t.set(1, H(8)), D.rng = () => 0.99, 0)");
  const panel = page.locator('[data-name="Orders"]');

  // --- chưa đủ uy tín thì chưa đăng ký được; đủ Lv.2 thì đăng ký ---
  await G(page, "(b.ordersPanel.show(), 0)");
  await expect(panel.locator('[data-delivery="box"]')).toContainText("ĂnNgay");
  await expect(panel.locator('[data-delivery="box"]')).toContainText("Cần uy tín Lv.2");
  await expect(panel.locator('[data-delivery="join"]')).toBeDisabled();
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; }), b.ordersPanel.render(), 0)");
  await panel.locator('[data-delivery="join"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã mở bán trên ĂnNgay");
  await expect(panel.locator('[data-delivery="rating"]')).toContainText("Chưa có đánh giá");

  // --- có đơn mới (Ting!) trong giờ bán; ngoài giờ thì không ---
  await G(page, "(D.rng = () => 0, b.deliveryMinute(1 * 1440 + H(22)), D.rng = () => 0.99, 0)");
  expect(await G(page, "D.open.length")).toBe(0);
  await G(page, "(D.rng = () => 0, b.deliveryMinute(NOW()), D.rng = () => 0.99, 0)");
  expect(await G(page, "D.open.map((o) => [o.state, o.items.length])")).toEqual([["offer", 1]]);
  await expect(page.locator(".toast")).toContainText("Ting! ĂnNgay có đơn mới #1");
  // không nhận thì hết hạn sau 12 phút
  await G(page, "(() => { const n = NOW(); for (let m = 1; m <= 13; m++) b.deliveryMinute(n + m); })()");
  expect(await G(page, "[D.open.length, D.get(1).state]")).toEqual([0, "expired"]);

  // --- đơn 2 món: nhận đơn trên bảng, pha sẵn lên khay, shipper tới lấy đúng giờ ---
  await G(page, "(D.offer(['sua', 'banhmi'], NOW()), D.offer(['den'], NOW()), b.ordersPanel.render(), 0)");
  await expect(panel.locator('[data-dorder="2"]')).toContainText("1 Cà phê sữa, 1 Bánh mì chả");
  await panel.locator('[data-dorder="2"] [data-delivery="accept"]').tap();
  await panel.locator('[data-dorder="3"] [data-delivery="decline"]').tap();
  expect(await G(page, "[D.get(2).state, D.get(3).state]")).toEqual(["accepted", "declined"]);
  await expect(panel.locator('[data-dorder="2"]')).toContainText("khay đã có 0/2 món");
  await G(page, "(biz.addReady('sua', 3), biz.addReady('banhmi', 3), b.ordersPanel.render(), 0)");
  await expect(panel.locator('[data-dorder="2"]')).toContainText("khay đã có 2/2 món");
  await page.screenshot({ path: shot(info, "don_giao_hang") });
  const m0 = await G(page, "s.money"), pick = await G(page, "D.get(2).pickup");
  await G(page, `(() => { for (let m = NOW() + 1; m <= ${pick} + 1; m++) b.deliveryMinute(m); })()`);
  expect(await G(page, "[D.get(2).state, D.get(2).stars, D.get(2).paid, biz.ready.length, D.rating]")).toEqual(["done", 5, 44_000, 0, 5]);
  expect(await G(page, "s.money")).toBe(m0 + 44_000);   // (25.000 + 30.000) trừ phí 20%
  await expect(page.locator(".toast")).toContainText("Shipper đã lấy đơn #2: +44.000đ");
  await G(page, "(b.ordersPanel.close(), 0)");

  // --- shipper tới mà khay thiếu món: đứng chờ ở quầy; chờ quá lâu thì huỷ đơn, 1 sao, uy tín −2 ---
  await G(page, "(D.offer(['den'], NOW()), D.accept(4), 0)");
  const p4 = await G(page, "D.get(4).pickup");
  await G(page, `(t.set(1, ${p4} % 1440), (() => { for (let i = 0; i < 4; i++) w.step(0.1); })(), 0)`);
  expect(await G(page, "D.get(4).state")).toBe("waiting");
  expect(await G(page, "w.pickupView.shown.map((x) => x.look)")).toEqual(["kh_ship2"]);
  await page.screenshot({ path: shot(info, "shipper_cho") });
  const rep0 = await G(page, "s.reputation");
  await G(page, `(() => { for (let m = ${p4} + 1; m <= ${p4} + 17; m++) b.deliveryMinute(m); })()`);
  expect(await G(page, "[D.get(4).state, D.rating, s.reputation]")).toEqual(["failed", 3, rep0 - 2]);
  await expect(page.locator(".toast")).toContainText("huỷ đơn #4");
  await G(page, "(() => { for (let i = 0; i < 4; i++) w.step(0.1); })()");
  expect(await G(page, "w.pickupView.shown.length")).toBe(0);

  // --- đánh giá thấp thì ít đơn; tổng kết ngày có dòng đơn giao hàng; đơn còn dở cuối ngày tự huỷ ---
  expect(await G(page, "D.demandMul")).toBe(0.6);
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(w.customers.clear(), t.set(1, 23 * 60 + 50), D.offer(['sua'], NOW()), D.accept(5), t.set(1, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="delivery"]')).toContainText("Đơn giao hàng ĂnNgay: 1 đơn");
  await expect(sum.locator('[data-sum="delivery"]')).toContainText("+44.000đ");
  await expect(sum.locator('[data-sum="delivery-failed"]')).toContainText("1");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "[s.history[s.history.length - 1].delivery, D.get(5).state, D.open.length]")).toEqual([{ orders: 1, paid: 44_000, fee: 11_000, failed: 1 }, "expired", 0]);
  expect(errors, errors.join("\n")).toEqual([]);
});
