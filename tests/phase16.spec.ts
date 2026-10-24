import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 16 — Túi đồ, Hồ sơ người chơi, Thành tựu.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz, A = b.achievements, t = g.time, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
async function inView(page: Page, what: string) {
  const vp = page.viewportSize()!;
  const card = (await page.locator('[data-name="Bag"] .card').boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, `Bảng ${what} tràn màn hình`).toBeLessThanOrEqual(vp.height + 0.5);
  const cut = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-name="Bag"] .inv-cell, [data-name="Bag"] .ach-card, [data-name="Bag"] .sv-row, [data-name="Bag"] .seg-btn')].filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(cut, `${what}: có ô bị tràn ngang`).toBe(0);
}

test("Phase 16: túi đồ, hồ sơ (đổi tên, số liệu cả đời), thành tựu", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, achievements: true });
  await newGame(page);
  const bag = page.locator('[data-name="Bag"]');
  const tab = (id: string) => bag.locator(`[data-tab="${id}"]`).tap();

  // --- Túi đồ ---
  await page.locator('[data-action="inventory"]').tap();
  await expect(bag).toBeVisible();
  await expect(bag.locator(".seg-btn")).toHaveCount(4); // Túi đồ · Hồ sơ · Thành tựu · Giấy tờ (Phase 17)
  await expect(bag.locator('[data-bag^="ing:"]')).toHaveCount(14);
  await expect(bag.locator('[data-bag="ing:beans"]')).toContainText("500 g");
  await expect(bag.locator('[data-bag="ing:milk"]')).toHaveClass(/out/);
  await expect(bag).toContainText("Khay đang trống");
  await expect(bag).toContainText("Chưa có món nào");
  await expect(bag).toContainText("Gỗ vàng mộc (đang dùng)");
  await inView(page, "Túi đồ");
  await page.screenshot({ path: shot(info, "bag") });

  // --- Hồ sơ: số liệu ban đầu + đổi tên ---
  await tab("profile");
  await expect(bag.locator('[data-page="profile"]')).toBeVisible();
  await expect(bag.locator('[data-field="name"]')).toHaveValue("Chủ quán");
  await expect(bag.locator('[data-field="shop"]')).toHaveValue("Cà Phê Góc Phố");
  await expect(bag.locator('[data-stat="days"]')).toContainText("Ngày 1");
  await expect(bag.locator('[data-stat="rep"]')).toContainText("Lv.1 — Quán mới");
  await expect(bag.locator('[data-stat="stall"]')).toContainText("Lv.1 — Xe cà phê nhỏ");
  await expect(bag.locator('[data-stat="cups"]')).toContainText("0");
  await expect(bag.locator('[data-stat="ach"]')).toContainText("0/24");
  await inView(page, "Hồ sơ");
  await bag.locator('[data-field="name"]').fill(" Phong  Cà Phê ");
  await bag.locator('[data-field="name"]').dispatchEvent("change");
  await expect(bag.locator('[data-field="name"]')).toHaveValue("Phong Cà Phê"); // gọn khoảng trắng thừa
  await bag.locator('[data-field="shop"]').fill("   ");
  await bag.locator('[data-field="shop"]').dispatchEvent("change");
  await expect(bag.locator('[data-field="shop"]')).toHaveValue("Cà Phê Góc Phố"); // rỗng → giữ tên cũ
  expect(await G(page, "s.profile")).toEqual({ name: "Phong Cà Phê", shop: "Cà Phê Góc Phố" });
  expect(await G(page, 'A.rename({ name: "  Phong   Cà  Phê Sữa Đá Thật Dài Quá " }).name')).toBe("Phong Cà Phê Sữa"); // cắt 16 ký tự
  expect(await G(page, "s.profile")).toEqual({ name: "Phong Cà Phê Sữa", shop: "Cà Phê Góc Phố" });
  await page.screenshot({ path: shot(info, "profile") });
  await bag.locator('[data-panel="close"]').tap();

  // --- bán một ly Tuyệt hảo → số liệu cả đời + thành tựu "Ly đầu tiên" (thưởng một lần) ---
  expect(await G(page, "A.check().length")).toBe(0);
  const m0 = await G(page, "s.money");
  const ok = await G(page, `(() => { biz.addReady("sua", 3); const c = cs.spawn("casual", "sua", false); c.patience = c.max = 999; for (let i = 0; i < 200 && c.state !== "waiting"; i++) w.step(0.25); b.serveReady(c.uid); return c.state === "leaving"; })()`);
  expect(ok).toBe(true);
  expect(await G(page, "s.lifetime")).toEqual({ cups: 1, revenue: 25_000, tips: 4_000, happy: 1, lost: 0, perfect: 1, gifts: 0, dailies: 0 });
  expect(await G(page, "b.checkAchievements()")).toEqual(["cups-1"]);
  expect(await G(page, "[s.money, s.achievements]")).toEqual([m0 + 29_000 + 10_000, ["cups-1"]]);
  await expect(page.locator(".toast")).toContainText("Thành tựu: Ly đầu tiên");
  expect(await G(page, "b.checkAchievements()")).toEqual([]);
  // khách bỏ đi cũng được ghi
  await G(page, "(() => { cs.clear(); const c = cs.spawn('shipper', 'den', false); for (let i = 0; i < 200 && c.state !== 'waiting'; i++) w.step(0.25); c.patience = 0.2; w.step(1); })()");
  expect(await G(page, "s.lifetime.lost")).toBe(1);
  await G(page, "cs.clear()");

  // --- tự xét khi đang chơi (mỗi giây một lần, không cần gọi tay) ---
  await G(page, "(st.update((d) => { d.lifetime.gifts = 10; }), w.step(1.6))");
  expect(await G(page, "A.has('gifts-10')")).toBe(true);

  // --- nhiều thành tựu cùng lúc: thưởng đúng tổng, không lặp ---
  const m1 = await G(page, "s.money");
  const fresh: string[] = await G(page, `(st.update((d) => { d.lifetime.cups = 60; d.lifetime.happy = 30; d.lifetime.revenue = 1_200_000; d.day = 7; d.reputation = 85; d.repLevel = 3; }), b.checkAchievements())`);
  expect(fresh.sort()).toEqual(["cups-50", "days-7", "happy-25", "rep-2", "rep-3", "rev-1m"]);
  expect(await G(page, "s.money")).toBe(m1 + 30_000 + 30_000 + 20_000 + 20_000 + 40_000 + 30_000);
  expect(await G(page, "[b.checkAchievements().length, new Set(s.achievements).size === s.achievements.length, s.achievements.length]")).toEqual([0, true, 8]);
  await page.waitForTimeout(400);
  // nếu vừa lên cấp uy tín thì đóng bảng lên cấp
  for (let i = 0; i < 3 && await page.locator('[data-name="LevelUp"]').isVisible(); i++) { await page.locator('[data-name="LevelUp"] [data-panel="ok"]').tap(); await page.waitForTimeout(300); }

  // --- thẻ Thành tựu: đã đạt xếp trước, cái chưa đạt có tiến độ ---
  await G(page, "(biz.addReady('den', 2), b.decor.buy('pot_flower'), b.decor.place('pot_flower'), b.showDecor())");
  await page.locator('[data-action="inventory"]').tap();
  await tab("achievements");
  await expect(bag.locator('[data-ach="count"]')).toContainText("8/24");
  await expect(bag.locator(".ach-card")).toHaveCount(24);
  await expect(bag.locator(".ach-card.got")).toHaveCount(8);
  expect(await bag.locator(".ach-card").evaluateAll((els) => els.slice(0, 8).every((e) => e.classList.contains("got")))).toBe(true);
  await expect(bag.locator('[data-ach="cups-200"]')).toContainText("60/200");
  await expect(bag.locator('[data-ach="rev-5m"]')).toContainText("1.200.000đ / 5.000.000đ");
  await expect(bag.locator('[data-ach="cups-1"]')).toContainText("đã nhận +10.000đ");
  await inView(page, "Thành tựu");
  await page.screenshot({ path: shot(info, "achievements") });
  // Hồ sơ cập nhật theo
  await tab("profile");
  await expect(bag.locator('[data-stat="cups"]')).toContainText("60");
  await expect(bag.locator('[data-stat="revenue"]')).toContainText("1.200.000đ");
  await expect(bag.locator('[data-stat="rep"]')).toContainText("Lv.3 — Quen thuộc");
  await expect(bag.locator('[data-stat="ach"]')).toContainText("8/24");
  // Túi đồ có ly pha sẵn và đồ trang trí
  await tab("bag");
  await expect(bag.locator('[data-bag="cup:0"]')).toContainText("Cà phê đen");
  await expect(bag.locator('[data-bag="cup:0"]')).toContainText("Ngon");
  await expect(bag.locator('[data-bag="decor:pot_flower"]')).toContainText("Kho 0 · Đặt 1");
  await inView(page, "Túi đồ (có đồ)");
  await bag.locator('[data-panel="close"]').tap();

  // --- lưu / tải lại: giữ hồ sơ, số liệu, thành tựu; không thưởng lại ---
  const saved = await G(page, "(b.saveNow(), JSON.stringify([s.profile, s.lifetime, s.achievements, s.money]))");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.life.crowdEnabled = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "w.step(2.5)");
  expect(await G(page, "JSON.stringify([s.profile, s.lifetime, s.achievements, s.money])")).toBe(saved);
  expect(errors, errors.join("\n")).toEqual([]);
});
