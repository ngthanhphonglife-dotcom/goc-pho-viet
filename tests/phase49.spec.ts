import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 49 — Phòng trọ và sức khoẻ: hao theo giờ và theo ly pha, mệt thì pha chậm, kiệt sức phải ngồi nghỉ,
// chợp mắt / ăn cơm cho lại sức, sắm đồ cho phòng, sáng ra khoẻ theo độ tiện nghi.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, HL = b.health, P = b.brewPanel, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 3) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 49: sức khoẻ, mệt thì pha chậm, kiệt sức, phòng trọ, chợp mắt, ăn cơm, sắm đồ, ngủ dậy", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ health: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(8)), step(3), 0)");
  const bar = page.locator('[data-name="EnergyBar"]');

  // --- bắt đầu khoẻ re; hao theo giờ ---
  expect(await G(page, "[s.health.energy, HL.tier, HL.speed]")).toEqual([100, "fit", 1]);
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAttribute("data-tier", "fit");
  await G(page, "(t.set(1, s.minuteOfDay + 4), step(3), 0)");
  const ea = await G(page, "s.health.energy");
  expect(ea).toBeLessThan(99.81);   // ít nhất 4 phút × 0,05
  expect(ea).toBeGreaterThan(99);
  await G(page, "(t.set(1, H(11)), step(3), 0)");   // nhảy giờ (chợp mắt, chuyện đời sống) thì không tính hao
  expect(ea - (await G(page, "s.health.energy"))).toBeLessThan(0.3);
  expect(await G(page, "(() => { const e = s.health.energy; HL.tick(10, 1.5, 1); return Math.round((e - s.health.energy) * 100); })()")).toBe(75);   // nắng gắt hao ×1,5

  // --- mỗi ly tự tay pha tốn chút sức ---
  const e0 = await G(page, "s.health.energy");
  await G(page, "(window.__done = false, b.brew(biz.recipe('den')).then(() => window.__done = true), 0)");
  await page.waitForTimeout(500);
  await G(page, "(P.hit(), P.hit(), P.hit(), P.hit(), 0)");
  await page.waitForFunction(() => (window as any).__done === true, null, { timeout: 10_000 });
  await G(page, "(b.stallPanel.close(), 0)");
  const used = await G(page, `${e0} - s.health.energy`);
  expect(used).toBeGreaterThan(0.49);
  expect(used).toBeLessThan(0.8);
  expect(await G(page, "biz.ready.length")).toBe(1);

  // --- mệt: tay chậm, khó canh vạch ---
  await G(page, "(HL.set(39), t.set(1, H(11, 1)), step(3), 0)");
  await expect(page.locator(".toast")).toContainText("Hơi mệt rồi");
  await expect(bar).toHaveAttribute("data-tier", "tired");
  expect(await G(page, "[HL.tier, HL.speed, P.speed(), Math.round(P.ease() / b.upgrades.brewEase * 100)]")).toEqual(["tired", 0.8, 0.8, 85]);
  await G(page, "(window.__q = undefined, P.show(biz.recipe('sua')).then((q) => window.__q = q), 0)");
  await page.waitForTimeout(500);
  expect(await G(page, "(P.use('cup', 'mat'), P.pourFor('condensed', 'cup', 1), Math.round(P.desk$.vol.condensed * 1000))")).toBe(80);   // khoẻ thì 100 sau 1 giây
  await page.locator('[data-name="Brew"] [data-panel="cancel"]').tap();
  await page.waitForFunction(() => (window as any).__q === null);
  await G(page, "(b.stallPanel.close(), 0)");

  // --- kiệt sức hẳn: phải ngồi nghỉ 45 phút (mỗi ngày một lần) ---
  await G(page, "(HL.set(0.05), t.set(1, H(11, 2)), step(3), 0)");
  await expect(page.locator(".toast")).toContainText("Bạn kiệt sức, phải nghỉ 45 phút");
  expect(await G(page, "[s.minuteOfDay >= H(11, 47), Math.round(s.health.energy), HL.faintedToday(1), s.health.low]")).toEqual([true, 25, true, 1]);

  // --- phòng trọ: về nhà ở đầu phố (hoặc chạm thanh sức khoẻ) ---
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'home')), 0)");   // Phase 105: gặp Bà Tám trước, rồi lên phòng
  await page.locator('[data-name="Inside"] [data-task="room"]').tap();
  const room = page.locator('[data-name="Room"]');
  await expect(room.locator('[data-room="pic"] img.rm-base')).toBeVisible();
  await expect(room.locator('[data-room="energy"]')).toContainText("Sức khoẻ 25/100");
  // chợp mắt: +25, đồng hồ +45 phút, mỗi ngày 2 lần
  const m1 = await G(page, "s.minuteOfDay");
  await room.locator('[data-room="nap"]').tap();
  expect(await G(page, `[s.minuteOfDay - ${m1}, Math.round(s.health.energy), HL.napsLeft(1)]`)).toEqual([45, 50, 1]);
  // ăn cơm: chỉ trong giờ cơm, mỗi bữa một lần
  await G(page, "(t.set(1, H(15)), b.roomPanel.render(), 0)");
  await expect(room.locator('[data-room="meal"]')).toBeDisabled();
  await G(page, "(t.set(1, H(12)), b.roomPanel.render(), 0)");
  const money0 = await G(page, "s.money");
  await room.locator('[data-room="meal"]').tap();
  expect(await G(page, `[s.money, Math.round(s.health.energy)]`)).toEqual([money0 - 35_000, 65]);
  await expect(room.locator('[data-room="meal"]')).toBeDisabled();
  expect(await G(page, "HL.mealBlocked(1, H(12, 30), 9e6)")).toBe("Đã ăn trưa rồi.");
  // sắm đồ cho phòng: tiện nghi lên, sáng mai khoẻ hơn
  await expect(room.locator('[data-room="morning"]')).toContainText("Sáng mai thức dậy: sức khoẻ 80");
  await room.locator('[data-item="nem"] .btn').tap();
  await room.locator('[data-item="quat"] .btn').tap();
  await expect(room.locator('[data-item="nem"]')).toHaveClass(/own/);
  await expect(room.locator('[data-room="morning"]')).toContainText("Sáng mai thức dậy: sức khoẻ 92");
  expect(await G(page, "[HL.comfort, s.money]")).toEqual([12, money0 - 35_000 - 450_000]);
  await page.screenshot({ path: shot(info, "phong_tro") });
  await room.locator('[data-panel="close"]').tap();
  await page.locator('[data-name="Inside"] [data-in="out"]').tap();
  await page.waitForFunction(() => !(window as any).__gpv.boot.insidePanel.isOpen && !(window as any).__gpv.boot.fader.busy);

  // --- chạm thanh sức khoẻ cũng mở phòng trọ ---
  await bar.click();
  await expect(room).toBeVisible();
  await room.locator('[data-panel="close"]').tap();

  // --- hết ngày về phòng ngủ: sáng ra theo độ tiện nghi; hôm qua kiệt sức thì còn mệt ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(w.customers.clear(), t.set(1, 23 * 60 + 58), w.step(4))");
  await expect(sum).toBeVisible();
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "Math.round(s.health.energy)")).toBe(82);   // 80 + 12 tiện nghi − 10 vì hôm qua kiệt sức
  await expect(page.locator(".toast")).toContainText("Ngủ dậy, sức khoẻ 82/100");
  expect(await G(page, "[HL.napsLeft(2), HL.faintedToday(2), HL.morningEnergy(false)]")).toEqual([2, false, 92]);
  await page.waitForTimeout(800);
  await page.screenshot({ path: shot(info, "suc_khoe_hud") });
  expect(errors, errors.join("\n")).toEqual([]);
});
