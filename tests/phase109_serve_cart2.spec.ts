import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.109.0 (góp ý người chơi 29/12): ly nào xong thì đưa khách đó, không cần theo hàng; xe thứ hai trang trí, đổi màu, chia ca hai người
const G = (page: Page, code: string) => page.evaluate((c) => { const g = (window as any).__gpv, b = g.boot, w = g.world; return new Function("g", "b", "s", "w", "st", "t", "cs", "biz", "C2", "SF", "D", `return ${c}`)(g, b, g.state.value, w, g.state, b.time, w.customers, b.biz, b.cart2, b.staff, b.decor); }, code);
const start = async (page: Page, info: any, on: any = {}) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, on);
  await page.locator('[data-menu="new"]').tap(); await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  return errors;
};
const shot = (page: Page, info: any, n: string) => page.screenshot({ path: `test-results/shots/p109-${n}-${info.project.name.includes("ngang") ? "ngang" : "doc"}.png` });

test("Khách đứng thứ ba có ly trên khay thì đưa được ngay; hai người trước vẫn đứng chờ", async ({ page }, info) => {
  const errors = await start(page, info, { life: true });
  await G(page, "(t.set(1, 9 * 60), cs.autoSpawn = false, cs.spawn('office', 'den', true, { x: 2100, y: 1736 }), cs.spawn('student', 'sua', true, { x: 2200, y: 1736 }), cs.spawn('casual', 'tratac', true, { x: 2300, y: 1736 }), 0)");
  await G(page, "((() => { for (let i = 0; i < 200 && cs.waiting < 3; i++) w.step(0.1); })(), 0)");
  expect(await G(page, "cs.waiting")).toBe(3);
  const ids = await G(page, "cs.queue.map((c) => c.uid)"), r3 = await G(page, "cs.queue[2].recipe");
  await G(page, `(biz.addReady('${r3}', 3), b.openOrders(), 0)`);
  const panel = page.locator('[data-name="Orders"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator(".ord-row.front")).toHaveCount(1);
  await expect(panel.locator(`[data-order="${ids[2]}"]`)).toHaveClass(/has/);
  await expect(panel.locator(`[data-order="${ids[1]}"] [data-serve]`)).toHaveCount(1);
  await shot(page, info, "don-hang");
  const m0 = await G(page, "s.money");
  await panel.locator(`[data-order="${ids[2]}"] [data-serve="ready"]`).tap();
  await expect.poll(() => G(page, "cs.queue.map((c) => c.uid)")).toEqual([ids[0], ids[1]]);
  expect(await G(page, "s.money")).toBeGreaterThan(m0);
  expect(await G(page, "s.today.cups")).toBe(1);
  // chủ còn ở quầy, hai người trước vẫn chờ, thanh kiên nhẫn còn
  expect(await G(page, "cs.queue.every((c) => c.patience > 0)")).toBe(true);
  // người phụ cũng đưa ly cho người đứng sau
  await panel.locator('[data-panel="close"]').tap();
  await G(page, "(st.update((d) => { d.reputation = 80; d.repLevel = 3; }), SF.setShift(['mai','tu','ngan'].find((id) => !SF.blocked(id)), 'ca'), cs.spawn('casual', 'tratac', true, { x: 2300, y: 1736 }), (() => { for (let i = 0; i < 200 && cs.waiting < 3; i++) w.step(0.1); })(), 0)");
  expect(await G(page, "SF.onDuty(s.minuteOfDay).length")).toBe(1);
  const last = await G(page, "cs.queue[cs.queue.length - 1].uid"), rl = await G(page, "cs.queue[cs.queue.length - 1].recipe");
  await G(page, `(biz.addReady('${rl}', 2), (() => { for (let i = 0; i < 80 && cs.queue.some((c) => c.uid === ${last}); i++) b.staffTick(0.25); })(), 0)`);
  expect(await G(page, `cs.queue.some((c) => c.uid === ${last})`)).toBe(false);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Xe thứ hai: hai người chia ca, đổi màu riêng, đặt đồ quanh xe, sức hút kéo thêm khách; lưu rồi tải lại vẫn còn", async ({ page }, info) => {
  const errors = await start(page, info, { life: true, decor: true });
  await G(page, "(st.update((d) => { d.reputation = 200; d.repLevel = 4; d.money = 30_000_000; }), t.set(1, 8 * 60), b.buyCart2('cho'), 0)");
  const panel = page.locator('[data-name="Cart2"]');
  await expect(panel).toBeVisible();
  await panel.locator('[data-helper="tu"]').tap();
  await expect.poll(() => G(page, "[C2.helpers, SF.shiftOf('tu')]")).toEqual([["tu"], "ca"]);
  const second = await G(page, "['mai','ngan','khoa','lan','binh','duc'].find((id) => id !== 'tu' && SF.blocked(id) === null)");
  await panel.locator(`[data-helper="${second}"]`).tap();
  await expect.poll(() => G(page, `[C2.helpers, SF.shiftOf('tu'), SF.shiftOf('${second}')]`)).toEqual([["tu", second], "sang", "chieu"]);
  await panel.locator(`[data-c2shift="${second}"]`).scrollIntoViewIfNeeded();

  await shot(page, info, "xe2-ca");
  await panel.locator(`[data-c2shift="${second}"] [data-shift="ca"]`).tap();
  await expect.poll(() => G(page, `SF.shiftOf('${second}')`)).toBe("ca");
  await G(page, "((() => { for (let i = 0; i < 4; i++) { b.staffTick(0.05); w.step(0.1); } })(), 0)");
  expect(await G(page, "w.cart2View.shown.length")).toBe(2);
  await panel.locator(`[data-c2shift="${second}"] [data-shift="chieu"]`).tap();
  expect(await G(page, "[SF.onDuty(9 * 60).length, SF.onDuty(16 * 60).length]")).toEqual([0, 0]);   // hai người này không đứng xe chính

  // trang trí
  await panel.locator('[data-cart2="decorate"]').tap();
  const dc = page.locator('[data-name="Decorate"]');
  await expect(dc.locator('[data-which="2"]')).toHaveClass(/on/);
  await dc.locator('[data-style="2"]').tap();
  await expect.poll(() => G(page, "[C2.style, D.style]")).toEqual([2, 0]);
  await shot(page, info, "xe2-trang-tri");
  const r0 = await G(page, "D.rateMul");
  await G(page, "(b.papers.decorNeeds = () => null, b.buyDecor('tree_pot'), b.buyDecor('lantern_stand'), 0)");
  await dc.locator('[data-place="tree_pot"]').tap();
  await expect(page.locator('[data-name="EditBar"]')).toBeVisible();
  const at = await G(page, "w.decorSnapshot[0]");
  expect(at.x).toBeGreaterThan(3640 + 900);
  // kéo tới chỗ khác: vẫn theo xe hai
  await G(page, "(w.onDecorMove(w.selectedDecor, 3640 + 1350, 1600), 0)");
  expect(await G(page, "[D.placed[0].x, D.placed[0].two, w.decorSnapshot[0].x]")).toEqual([1350, true, 4990]);
  await G(page, "(b.endEdit(), D.place('lantern_stand', { x: 2100, y: 1600 }, true), b.showDecor(), 0)");
  expect(await G(page, "[D.charm2, D.charm, D.rateMul]")).toEqual([6, 0, r0]);
  await G(page, "(w.setLimit(8820), w.centerOn(3640 + 1700, false), 0)");
  await G(page, "((() => { for (let i = 0; i < 4; i++) { b.staffTick(0.05); w.step(0.1); } })(), 0)");
  await page.waitForTimeout(1200);
  await shot(page, info, "xe2-pho");
  // dời xe hai: đồ đi theo
  await G(page, "(b.setCart2Zone('congvien'), b.cart2Panel.close(), 0)");
  const dx = await G(page, "C2.zone.stall.dx");
  expect(await G(page, "w.decorSnapshot.map((i) => i.x)")).toEqual([1350 + dx, 2100 + dx]);
  // bán: sức hút tăng lượng khách
  const demand = async () => G(page, "(() => { b.cart2Acc = 0; const n0 = s.today?.cart2?.cups ?? 0; st.update((d) => { for (const k of Object.keys(d.stock)) d.stock[k] = 999; }); b.upgrades; for (let m = 7 * 60; m < 13 * 60; m++) b.cart2Minute(m); return g.state.value.today.cart2.cups - n0 + b.cart2Acc; })()");
  const a = await demand(); await G(page, "(D.placed.forEach((p) => 0), st.update((d) => { d.decor.placed = []; }), 0)"); const b0 = await demand();
  expect(a).toBeGreaterThan(b0);
  // ván cũ chỉ có một người trông vẫn đọc được
  await G(page, "(st.update((d) => { d.cart2 = { zone: 'cho', helper: 'tu' }; }), 0)");
  expect(await G(page, "[C2.helpers, C2.style]")).toEqual([["tu"], 0]);
  expect(errors, errors.join("\n")).toEqual([]);
});
