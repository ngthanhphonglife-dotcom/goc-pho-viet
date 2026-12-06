import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 67 — Hoạt động trong quán: đánh giá sao, phục vụ bàn, đêm nhạc, tiệc sinh nhật đặt trước.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, F = b.floor, C = b.cafe, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

test("Phase 67: đánh giá sao, phục vụ bàn, đêm nhạc, tiệc sinh nhật", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await newGame(page);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(9)), 0)");
  await G(page, "(st.update((d) => { d.reputation = 90; d.repLevel = 3; d.money = 10_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: ['table4', 'pastry', 'denlong'], party: { day: 1, minute: 0, accepted: false, done: 'none' } }; d.stock.beans = 2000; d.stock.sugar = 2000; d.stock.ice = 200; d.stock.cup = 200; d.stock.condensed = 2000; d.ready = []; }), 0)");
  // đánh giá: mặc định 3★; ngày tốt / ngày tệ kéo điểm lên / xuống
  expect(await G(page, "[C.rating, C.ratingMul]")).toEqual([3, 0.85 + 0.18]);
  expect(await G(page, "C.dayScore({ served: 10, happy: 9, lost: 0, dirty: 0 })")).toBe(4.7);
  expect(await G(page, "C.dayScore({ served: 4, happy: 1, lost: 4, dirty: 3 })")).toBe(1.1);
  expect(await G(page, "C.rate(4.7)")).toBe(4.7);
  expect(await G(page, "C.rate(3.7)")).toBe(4.2);
  // phục vụ bàn: thuê, vào quán thì trả công một lần trong ngày
  await G(page, "(b.cafePanel.show(), 0)");
  await page.locator('[data-act="hire"]').tap();
  await expect(page.locator('[data-cafe="waiter"]')).toContainText("Đang thuê");
  // đêm nhạc: đặt trước 18:00
  await page.locator('[data-act="music"]').tap();
  expect(await G(page, "[s.cafe.music, s.money]")).toEqual([1, 10_000_000 - 300_000]);
  await expect(page.locator('[data-act="music"]')).toBeDisabled();
  await page.locator('[data-panel="enter"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
  await page.waitForFunction(() => (window as any).__gpv.state.value.cafe.waiterPaid === 1);
  expect(await G(page, "[s.cafe.waiterPaid, s.money]")).toEqual([1, 10_000_000 - 300_000 - 120_000]);
  // phục vụ bàn mang ly có sẵn ra và dọn bàn (không pha)
  await G(page, "(F.rate = () => 0, biz.addReady('den', 3), F.spawn({ recipe: 'den', look: 'kh_vp1', type: 'office' }), step(30), 0)");
  await G(page, "(() => { for (let i = 0; i < 300 && F.waiting.length; i++) w.step(0.1); })()");
  expect(await G(page, "[F.waiting.length, s.today.floor.served]")).toEqual([0, 1]);
  // tiệc sinh nhật: có lời mời, nhận, tới giờ cả nhóm 4 người vào, phục vụ đủ thì có thưởng
  await G(page, "(st.update((d) => { d.cafe.party = { day: 1, minute: H(15), accepted: false }; }), 0)");
  await G(page, "(b.cafePanel.show(), 0)");
  await page.locator('[data-act="party"]').tap();
  expect(await G(page, "s.cafe.party.accepted")).toBe(true);
  await G(page, "(b.cafePanel.close(), F.clear(), t.set(1, H(15, 1)), step(5), 0)");
  expect(await G(page, "[s.cafe.party.started, F.guests.filter((g) => g.party).length]")).toEqual([true, 4]);
  await G(page, "step(30)");
  // đêm nhạc lúc 18:30: khách đông hơn
  await G(page, "(t.set(1, H(18, 30)), 0)");
  expect(await G(page, "C.musicOn(1, H(18, 30))")).toBe(true);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "quan_hoat_dong") });
  const m0 = await G(page, "s.money"), r0 = await G(page, "s.reputation");
  await G(page, "(F.guests.filter((g) => g.party).forEach((g) => { if (g.recipe === 'banh') b.floorTap(g.uid); else { biz.addReady(g.recipe, 3); b.floorTap(g.uid); } }), 0)");
  expect(await G(page, "s.cafe.party.done")).toBe("ok");
  expect(await G(page, "s.money - " + m0)).toBeGreaterThanOrEqual(150_000);
  expect(await G(page, "s.reputation - " + r0)).toBeGreaterThanOrEqual(3);
  expect(errors, errors.join("\n")).toEqual([]);
});
