import { expect, test, type Page } from "@playwright/test";
import { boot, inRoom, type Safe } from "./helpers";

// Phase 104–105 — trạm y tế, công an, quản lý thị trường, nhà trọ, nhà văn hoá, nha khoa: làm việc thật ở quầy.
const G = (page: Page, code: string) => page.evaluate((c) => { const g = (window as any).__gpv, b = g.boot, s = g.state.value, P = b.papers, w = g.world; return new Function("g", "b", "s", "P", "w", "st", "t", `return ${c}`)(g, b, s, P, w, g.state, b.time); }, code);
const start = async (page: Page, info: any) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true, debt: true, law: true, fair: true, health: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  return errors;
};
const idle = (page: Page) => page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);

test("Phase 104: khám sức khoẻ rồi làm bài hỏi, bình chữa cháy, sổ trật tự, niêm yết giá", async ({ page }, info) => {
  const errors = await start(page, info), box = page.locator('[data-name="Inside"]');
  await G(page, "(t.set(1, 9 * 60), st.update((d) => { d.money = 1_000_000; }), 0)");
  // --- trạm y tế: chưa khám thì chưa làm bài được; làm bài ngay trong phòng, cô Hoà báo kết quả ---
  await G(page, "b.enterRoom('yte')"); await idle(page);
  await expect(box.locator('[data-task="food"]')).toBeDisabled();
  await box.locator('[data-task="health"]').tap();
  await box.locator('[data-in="ok"]').tap();
  await expect(box.locator('[data-task="food"]')).toBeEnabled();
  await box.locator('[data-task="food"]').tap();
  const quiz = page.locator('[data-name="Quiz"]');
  await expect(quiz).toBeVisible();
  const ans: number[] = await G(page, "P.quiz().map((q) => q.answer)");
  for (let i = 0; i < 3; i++) await quiz.locator(`[data-q="${i}"] [data-opt="${ans[i]}"]`).tap();
  await quiz.locator('[data-panel="submit"]').tap();
  await expect(quiz).toBeHidden();
  await expect(box.locator(".in-say")).toContainText("Đúng 3/3, đạt rồi!");
  await expect(page.locator('[data-name="Offices"]')).toBeHidden();
  expect(await G(page, "[P.status('health'), P.status('food'), s.money, b.insidePanel.isOpen]")).toEqual(["valid", "valid", 920_000, true]);
  await box.locator('[data-in="out"]').tap(); await expect(box).toBeHidden(); await idle(page);
  // --- công an ---
  await G(page, "b.enterRoom('congan')"); await idle(page);
  await box.locator('[data-task="law"]').tap();
  await expect(page.locator('[data-name="Law"]')).toBeVisible();
  await page.locator('[data-name="Law"] .btn.x').tap();
  await expect(box).toBeVisible();
  await box.locator('[data-in="out"]').tap(); await expect(box).toBeHidden(); await idle(page);
  await inRoom(page, "congan", "fire");
  // --- quản lý thị trường: đọc nội quy, niêm yết giá ---
  await G(page, "b.enterRoom('qltt')"); await idle(page);
  await box.locator('[data-task="rules"]').tap();
  await expect(box.locator(".in-rules li")).toHaveCount(7);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => { const b = document.querySelector('[data-name="Inside"] .in-box')!; return b.scrollWidth <= b.clientWidth + 4 && b.scrollHeight <= b.clientHeight + 2; })).toBe(true);
  await box.locator('[data-in="back"]').tap();
  await box.locator('[data-in="out"]').tap(); await expect(box).toBeHidden(); await idle(page);
  await inRoom(page, "qltt", "price");
  expect(await G(page, "[P.status('fire'), P.status('price'), s.money]")).toEqual(["valid", "valid", 770_000]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 105: trả tiền trọ, chợp mắt, ăn cơm, lên phòng; ủng hộ quỹ; khám răng", async ({ page }, info) => {
  const errors = await start(page, info), box = page.locator('[data-name="Inside"]');
  await G(page, "(t.set(1, 12 * 60), st.update((d) => { d.money = 1_000_000; d.health = { energy: 40 }; d.debt = { arrears: 350_000, lateWeeks: 1 }; }), 0)");
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'home')), 0)");
  await expect(box).toBeVisible(); await idle(page);
  await box.locator('[data-task="rent"]').tap();
  await box.locator('[data-in="ok"]').tap();
  await expect(box.locator(".in-say")).toContainText("Đủ rồi, cảm ơn con");
  expect(await G(page, "[b.debt.arrears, s.money]")).toEqual([0, 650_000]);
  await box.locator('[data-task="nap"]').tap();
  await expect(box.locator(".in-say")).toContainText("Dậy rồi hả con?");
  await box.locator('[data-task="meal"]').tap();
  await expect(box.locator(".in-say")).toContainText("Sức khoẻ 80/100");
  await expect(box.locator('[data-task="meal"]')).toBeDisabled();
  expect(await G(page, "[Math.floor(s.minuteOfDay), Math.round(s.health.energy), s.money]")).toEqual([12 * 60 + 45, 80, 615_000]);
  // lên phòng sắm đồ: đóng bảng lại vẫn đứng ở quầy, số tiền tự cập nhật
  await box.locator('[data-task="room"]').tap();
  const room = page.locator('[data-name="Room"]');
  await room.locator('[data-item="den"] .btn').tap();
  await room.locator('[data-panel="close"]').tap();
  await expect(box.locator('[data-in="money"]')).toContainText("535.000đ");
  await box.locator('[data-in="out"]').tap(); await expect(box).toBeHidden(); await idle(page);

  // --- nha khoa: khám răng thì 28 ngày sáng dậy khoẻ hơn; lấy cao răng cộng ngay ---
  const m0 = await G(page, "b.health.morningEnergy(false)");
  await inRoom(page, "nhakhoa", "dental");
  expect(await G(page, "[b.health.morningEnergy(false), b.health.dentalLeft, s.money]")).toEqual([m0 + 5, 28, 435_000]);
  await inRoom(page, "nhakhoa", "clean");
  expect(await G(page, "[Math.round(s.health.energy), b.health.cleanLeft, s.money]")).toEqual([95, 14, 285_000]);

  // --- nhà văn hoá: ủng hộ, mở các bảng ---
  const r0 = await G(page, "s.reputation");
  await G(page, "b.enterRoom('nhavanhoa')"); await idle(page);
  await box.locator('[data-task="donate"]').tap();
  await box.locator('[data-in="ok"]').tap();
  await expect(box.locator('[data-task="donate"]')).toBeDisabled();
  expect(await G(page, "s.reputation")).toBe(r0 + 2);
  for (const [k, name] of [["plans", "Plans"], ["fair", "Fair"]]) {
    await box.locator(`[data-task="${k}"]`).tap();
    await expect(page.locator(`[data-name="${name}"]`)).toBeVisible();
    await page.locator(`[data-name="${name}"] .btn.x`).tap();
    await expect(box).toBeVisible();
  }
  await box.locator('[data-task="board"]').tap();
  await page.waitForFunction(() => [...document.querySelectorAll<HTMLElement>(".overlay.modal")].some((m) => !m.hidden));
  await page.evaluate(() => { for (const x of document.querySelectorAll<HTMLElement>(".overlay.modal:not([hidden]) .btn.x")) x.click(); });
  await box.locator('[data-in="out"]').tap(); await expect(box).toBeHidden(); await idle(page);

  // --- ban đêm: nha khoa, nhà văn hoá đóng cửa; nhà trọ vẫn vào được, ngoài cửa tối ---
  await G(page, "(t.set(1, 22 * 60), 0)");
  await G(page, "b.enterRoom('nhakhoa')");
  await expect(page.locator(".toast")).toContainText("Nha khoa Nụ Cười đang đóng cửa");
  expect(await G(page, "b.insidePanel.isOpen")).toBe(false);
  await G(page, "b.enterRoom('home')"); await idle(page);
  await expect(box).toHaveAttribute("data-sky", "night");
  expect(errors, errors.join("\n")).toEqual([]);
});
