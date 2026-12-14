import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 12 — Nâng cấp quầy.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, up = b.upgrades, t = g.time, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

test("Phase 12: nâng cấp quầy — mua, điều kiện, tác dụng, đổi hình, lưu", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await newGame(page);
  await page.evaluate(() => (window as any).__gpv.boot.papers.grantAll()); // Phase 17: giấy tờ kiểm tra ở bài riêng
  const panel = page.locator('[data-name="Upgrade"]');
  const shown = () => G(page, "w.shownVariants.slice().sort()");

  // --- ván mới: quầy Lv.1, hình như cũ (mức 0 của từng món, không có trang hoàng) ---
  expect(await G(page, "[up.stallLevel, up.levels]")).toEqual([1, { canopy: 0, machine: 0, menu: 0, seats: 0 }]);
  expect(await shown()).toEqual(["canopy_0", "chalkboard", "machine_0"]);
  expect(await G(page, "[up.shelter, up.brewEase, up.rateMul, up.patienceMul]")).toEqual([0, 1, 1, 1]);
  await page.screenshot({ path: shot(info, "stall_lv1") });

  // --- bảng Nâng cấp ---
  await page.locator('[data-action="upgrade"]').tap();
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-up="stall"]')).toContainText("Quầy Lv.1 — Xe cà phê nhỏ");
  await expect(panel.locator(".up-card")).toHaveCount(4);
  await expect(panel.locator('[data-buy="canopy"]')).toContainText("150.000đ");
  await expect(panel.locator(".up-card .btn:disabled")).toHaveCount(0); // 1.000.000đ đủ mua mức 1 của món nào cũng được
  const vp = page.viewportSize()!;
  let card = (await panel.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Bảng Nâng cấp tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  const cut = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-name="Upgrade"] .up-card')].filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(cut, "Thẻ nâng cấp bị tràn ngang").toBe(0);
  await page.screenshot({ path: shot(info, "upgrade_panel") });

  // --- mua Mái che mức 1: trừ đúng tiền, chỉ mái đổi hình ---
  await panel.locator('[data-buy="canopy"]').tap();
  expect(await G(page, "[s.money, up.tier('canopy'), up.stallLevel]")).toEqual([850_000, 1, 1]);
  expect(await shown()).toEqual(["canopy_1", "chalkboard", "machine_0"]);
  await expect(panel.locator('[data-upgrade="canopy"] .up-pips')).toHaveAttribute("data-tier", "1");
  // mức 2 cần uy tín Lv.2 → nút khoá, ghi rõ lý do
  await expect(panel.locator('[data-buy="canopy"]')).toBeDisabled();
  await expect(panel.locator('[data-upgrade="canopy"]')).toContainText("Cần uy tín Lv.2");
  expect(await G(page, "[up.blocked('canopy'), up.buy('canopy'), s.money]")).toEqual(["rep", 0, 850_000]);

  // --- thiếu tiền không mua được ---
  await G(page, "st.update({ money: 50_000 })");
  expect(await G(page, "[up.blocked('menu'), up.buy('menu'), s.money, up.tier('menu')]")).toEqual(["money", 0, 50_000, 0]);

  // --- mua đủ 4 món mức 1 → quầy lên Lv.2, có dây cờ ---
  await G(page, "(st.update({ money: 1_000_000 }), b.buyUpgrade('machine'), b.buyUpgrade('menu'))");
  expect(await G(page, "up.stallLevel")).toBe(1);
  await G(page, "b.buyUpgrade('seats')");
  expect(await G(page, "[up.stallLevel, s.money]")).toEqual([2, 1_000_000 - 250_000 - 100_000 - 120_000]);
  expect(await shown()).toEqual(["canopy_1", "cart_deco_2", "chalkboard_1", "machine_1", "seats_1"]);
  await expect(panel.locator('[data-up="stall"]')).toContainText("Quầy Lv.2 — Xe cà phê khang trang");
  await expect(page.locator(".toast")).toContainText("Quầy lên Lv.2");

  // --- tác dụng đúng số ---
  expect(await G(page, "[up.shelter, up.brewEase, up.rateMul, up.patienceMul]")).toEqual([0.25, 1.2, 1.08, 1.15]);
  const rates = await G(page, `(() => { const r = (k) => (t.forced = k, t.set(s.day, 7 * 60), cs.rate()); const out = [r("sunny"), r("heavyRain")]; t.forced = "sunny"; return out; })()`);
  expect(rates[0]).toBeCloseTo(3.2 * 1.08 * 1.05 * 1.03, 5); // ×1,05: đủ giấy khám + cam kết ATTP (Phase 17); ×1,03: tài khoản ngân hàng, khách quét mã (Phase 36)
  expect(rates[1]).toBeCloseTo(3.2 * (0.3 + 0.7 * 0.25) * 1.08 * 1.05 * 1.03, 5); // mái che kéo ngày mưa lên
  const cu = await G(page, "(() => { const c = cs.spawn('casual', 'den', false); const r = [c.patience, c.max]; cs.clear(); return r; })()");
  expect(cu).toEqual([60 * 1.15, 60 * 1.15]);
  // máy pha: lệch 0,10 trước đây chỉ "Được", giờ là "Chuẩn" (vùng xanh 0,09 × 1,2 = 0,108)
  await panel.locator(".btn.x").tap();
  const q = await G(page, `(async () => { const p = b.brewPanel; p.debugPos = 0.6; const done = p.show(b.biz.recipe("den")); for (let i = 0; i < 4; i++) p.hit(); const r = await done; p.debugPos = null; return r; })()`);
  expect(q).toBe(3);

  // --- lên tối đa: uy tín đủ cấp (mức 3 cần Lv.3, nay cần nhiều điểm hơn), đủ giấy tờ và tiền → mỗi món 3 mức, quầy Lv.4, không mua thêm được ---
  await G(page, "(st.update({ money: 20_000_000, reputation: 300, repLevel: 5 }), b.papers.grantAll(), void 0)");
  await G(page, "(() => { for (const id of ['canopy', 'machine', 'menu', 'seats']) { b.buyUpgrade(id); b.buyUpgrade(id); b.buyUpgrade(id); } })()");
  expect(await G(page, "[up.stallLevel, up.levels, up.blocked('canopy'), up.nextCost('canopy')]")).toEqual([4, { canopy: 3, machine: 3, menu: 3, seats: 3 }, "max", null]);
  expect(await G(page, "s.money")).toBe(20_000_000 - (900_000 + 2_800_000) - (1_500_000 + 4_500_000) - (700_000 + 2_200_000) - (800_000 + 2_500_000));
  expect(await shown()).toEqual(["canopy_3", "cart_deco_4", "chalkboard_3", "machine_3", "seats_3"]);
  await expect(panel.locator(".up-card.max")).toHaveCount(4);
  await expect(panel.locator(".up-card .btn")).toHaveCount(0);
  await expect(panel.locator('[data-up="stall"]')).toContainText("Quầy Lv.4 — Quán cà phê góc phố");
  card = (await panel.locator(".card").boundingBox())!;
  expect(card.y + card.height, "Bảng Nâng cấp (tối đa) tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  await page.screenshot({ path: shot(info, "upgrade_max") });
  await panel.locator('[data-panel="close"]').tap();
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "stall_lv4") });

  // --- lưu / tải lại: giữ mức nâng cấp và hình quầy ---
  await G(page, "b.saveNow()");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(600);
  expect(await G(page, "[up.stallLevel, up.levels]")).toEqual([4, { canopy: 3, machine: 3, menu: 3, seats: 3 }]);
  expect(await shown()).toEqual(["canopy_3", "cart_deco_4", "chalkboard_3", "machine_3", "seats_3"]);

  // --- save cũ (chưa có nâng cấp): hình quầy về ban đầu ---
  await G(page, "g.demo()");
  await page.waitForTimeout(600);
  expect(await G(page, "up.stallLevel")).toBe(1);
  expect(await shown()).toEqual(["canopy_0", "chalkboard", "machine_0"]);
  expect(errors, errors.join("\n")).toEqual([]);
});
