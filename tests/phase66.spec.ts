import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 66 — Nâng cấp quán: thêm bàn, tủ bánh (khách gọi thêm bánh), trang trí (tranh, đèn lồng, cây cảnh), khách ngồi lâu gọi thêm.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, F = b.floor, C = b.cafe, SF = b.staff, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

test("Phase 66: mua bàn, tủ bánh, trang trí; khách gọi thêm bánh; chạm quầy mở bảng nâng cấp", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await newGame(page);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(9)), 0)");
  await G(page, "(st.update((d) => { d.reputation = 90; d.repLevel = 3; d.money = 10_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.stock.beans = 2000; d.stock.sugar = 2000; d.stock.ice = 200; d.stock.cup = 200; d.stock.condensed = 2000; d.ready = []; }), 0)");
  expect(await G(page, "[C.tables, C.pastry, C.blocked('table5')]")).toEqual([3, false, "Cần bàn thứ tư trước"]);
  // mở bảng từ bảng mặt bằng
  await G(page, "(b.dreamPanel.show(), 0)");
  await page.locator('[data-dream="cafe"]').tap();
  await expect(page.locator('[data-cafe="table4"]')).toBeVisible();
  await page.locator('[data-buy="table4"]').tap();
  await expect(page.locator('[data-cafe="table4"]')).toContainText("Đã có");
  for (const id of ["table5", "pastry", "tranh", "denlong", "caycanh"]) await page.locator(`[data-buy="${id}"]`).tap();
  expect(await G(page, "[C.tables, C.pastry, C.decor.length, s.money, C.patienceMul, C.rateMul, C.tipMul]")).toEqual([5, true, 3, 10_000_000 - 4_700_000, 1.15, 1.1, 1.1]);
  await page.locator('[data-panel="enter"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
  expect(await G(page, "F.seats")).toBe(10);
  // đủ chỗ cho 10 khách
  await G(page, "(F.rate = () => 0, ['den','sua','den','sua','den','sua','den','sua'].forEach((r, i) => F.spawn({ recipe: r, look: ['kh_vp1','sv1','cn1'][i % 3], type: ['office','student','casual'][i % 3] })), step(30), 0)");
  expect(await G(page, "F.guests.length")).toBe(8);
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "quan_nang_cap") });
  // khách uống xong gọi thêm bánh (ép xác suất), chạm là mang ra ngay
  await G(page, "(F.againChance = () => 1, F.pickAgain = () => 'banh', 0)");
  const u = await G(page, "F.guests[0].uid");
  await G(page, `(biz.addReady('den', 3), b.floorTap(${u}), 0)`);
  await G(page, `(() => { for (let i = 0; i < 400 && F.guests.find((g) => g.uid === ${u}).state !== 'order'; i++) w.step(0.1); })()`);
  expect(await G(page, `[F.guests.find((g) => g.uid === ${u}).recipe, F.guests.find((g) => g.uid === ${u}).again]`)).toEqual(["banh", true]);
  const m0 = await G(page, "s.money");
  await G(page, `(b.floorTap(${u}), 0)`);
  expect(await G(page, "s.money - " + m0)).toBe(18_000);
  expect(await G(page, "s.today.floor.pastry")).toBe(1);
  // chỉ gọi thêm một lần: lần này uống xong thì về
  await G(page, `(() => { for (let i = 0; i < 400 && F.guests.some((g) => g.uid === ${u}); i++) w.step(0.1); })()`);
  expect(await G(page, `F.guests.some((g) => g.uid === ${u})`)).toBe(false);
  // chạm quầy mở bảng Nâng cấp quán (bỏ hết khách trước: bong bóng món che quầy)
  await G(page, "(F.guests.splice(0), 0)");
  await G(page, "(() => { const f = w.interior.fit; w.onInteriorTap(f.x + 389 * f.k, f.y + 716 * f.k); })()");
  await expect(page.locator('[data-cafe="pastry"]')).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});
