import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 65 — Trong quán: mở quán từ Lv.3, giá rẻ hơn; vào quán, khách ngồi bàn gọi món, mang ra / pha, dọn bàn, người phụ phục vụ.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, F = b.floor, SF = b.staff, biz = b.biz, D = b.dream, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

test("Phase 65: mở quán Lv.3 (5 triệu), vào quán, khách ngồi gọi món, mang ra, dọn bàn, người phụ phục vụ, ra phố", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await newGame(page);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(9)), 0)");
  // điều kiện mới: Lv.3, cọc + sửa 5.000.000đ, thuê 400.000đ / tuần
  await G(page, "(st.update((d) => { d.reputation = 90; d.repLevel = 3; d.money = 6_000_000; d.papers = { docs: { biz: { issued: 1, readyDay: 1 } } }; }), 0)");
  expect(await G(page, "[D.signBlocked, D.reqs().map((r) => r.ok)]")).toEqual([null, [true, true, true]]);
  expect(await G(page, "(D.sign(1), [s.money, D.stage])")).toEqual([6_000_000, "signed"]);   // Boot.signDream mới trừ tiền
  // khai trương (đặt thẳng trạng thái)
  await G(page, "(st.update((d) => { d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.stock.beans = 2000; d.stock.sugar = 2000; d.stock.ice = 200; d.stock.cup = 200; d.stock.condensed = 2000; d.ready = []; }), 0)");
  await expect(page.locator('[data-action="inside"]')).toBeVisible();
  await expect(page.locator('[data-action="inside"]')).toHaveText("Vào quán");
  await page.locator('[data-action="inside"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
  await expect(page.locator('[data-action="inside"]')).toHaveText("Ra phố");
  // ngoài phố không có khách mới khi đang ở trong
  expect(await G(page, "w.customers.rate()")).toBe(0);
  await G(page, "(F.rate = () => 0, 0)");   // test tự thêm khách
  const uid = await G(page, "F.spawn({ recipe: 'den', look: 'kh_vp1', type: 'office' }).uid");
  await G(page, "step(30)");
  expect(await G(page, `F.guests.find((g) => g.uid === ${uid}).state`)).toBe("order");
  await G(page, "(F.spawn({ recipe: 'sua', look: 'sv1', type: 'student' }), F.spawn({ recipe: 'den', look: 'cn1', type: 'casual' }), step(30), 0)");
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "trong_quan") });
  // không ra phố khi khách còn chờ
  await page.locator('[data-action="inside"]').tap();
  await expect(page.locator(".toast")).toContainText("Còn khách trong quán");
  // khay có sẵn ly: chạm khách → mang ra, có tiền
  const m0 = await G(page, "s.money");
  await G(page, `(biz.addReady('den', 3), b.floorTap(${uid}), 0)`);
  expect(await G(page, `F.guests.find((g) => g.uid === ${uid}).state`)).toBe("eat");
  expect(await G(page, "s.money")).toBeGreaterThan(m0);
  expect(await G(page, "s.today.floor.served")).toBe(1);
  // uống xong về: bàn để lại ly, dọn bàn (tắt "gọi thêm" của Phase 66 cho chắc chắn: 20% khách ngồi lại gọi thêm)
  await G(page, "(F.againChance = () => 0, step(320))");
  expect(await G(page, `F.guests.some((g) => g.uid === ${uid})`)).toBe(false);
  const seat = await G(page, "[...F.dirty][0]");
  expect(seat).toBe(0);
  await G(page, `(b.floorClean(${seat}, false), 0)`);
  expect(await G(page, "F.dirty.size")).toBe(0);
  // người phụ trong ca: pha món khách gọi và mang ra bàn
  await G(page, "(SF.setShift('tu', 'ca'), 0)");
  await G(page, "(() => { for (let i = 0; i < 3000 && F.waiting.length; i++) w.step(0.1); })()");
  expect(await G(page, "F.waiting.length")).toBe(0);
  expect(await G(page, "s.today.floor.served")).toBeGreaterThanOrEqual(2);
  // khách chờ lâu thì bỏ về
  await G(page, "(SF.setShift('tu', 'off'), 0)");
  const u2 = await G(page, "F.spawn({ recipe: 'den', look: 'kh_vp1', type: 'office' }).uid");
  const lost0 = await G(page, "s.today.lost");
  await G(page, "(() => { for (let i = 0; i < 1500 && F.guests.some((g) => g.uid === " + u2 + " && g.state !== 'leave'); i++) w.step(0.1); })()");
  expect(await G(page, "s.today.lost")).toBe(lost0 + 1);
  // ra phố
  await G(page, "(() => { for (let i = 0; i < 600 && F.waiting.length; i++) w.step(0.1); })()");
  await page.locator('[data-action="inside"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === false);
  expect(await G(page, "F.guests.length")).toBe(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
