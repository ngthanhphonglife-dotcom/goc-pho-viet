import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 55 — Dạy nghề: kèm người phụ học bài (nhanh hơn, ly ngon hơn), mở lớp pha cà phê cho người trong phố (uy tín, mất hạt và thời gian).

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, st = g.state, s = g.state.value, M = b.mentor, S = b.staff; return ${fn}; })()`) as Promise<any>;

test("Phase 55: kèm người phụ, mở lớp, giới hạn theo ngày / tay nghề / giờ", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { ...({ mentor: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(g.dialogue.close(), 0)");

  // uy tín Lv.2: bảng Người phụ chưa có nút Dạy nghề
  await G(page, "(st.update((d) => { d.repLevel = 2; d.reputation = Math.max(d.reputation, 40); d.money = 1_000_000; }), b.staffPanel.show(), 0)");
  await page.locator('[data-name="Staff"]').waitFor({ state: "visible" });
  expect(await page.locator('[data-name="Staff"] [data-panel="mentor"]').count()).toBe(0);
  await G(page, "(b.staffPanel.close(), 0)");

  // Lv.3: có nút; nhận Tú làm ca, mở bảng Dạy nghề
  await G(page, "(st.update((d) => { d.repLevel = 3; d.reputation = Math.max(d.reputation, 120); }), S.setShift('tu', 'ca'), b.staffPanel.show(), 0)");
  await page.locator('[data-name="Staff"] [data-panel="mentor"]').tap();
  const panel = page.locator('[data-name="Mentor"]');
  await panel.waitFor({ state: "visible" });
  const t0 = await G(page, "s.minuteOfDay"), brew0 = await G(page, "S.brewTime('tu')"), xp0 = await G(page, "S.get('tu').xp");

  // bài 1 (Pha phin): mất 40 phút, +8 kinh nghiệm, rồi hôm nay không kèm tiếp được
  await panel.locator('[data-teach="tu"]').tap();
  await expect(panel.locator('[data-mentee="tu"] [data-count]')).toHaveText("Đã học 1/3 bài");
  expect(await G(page, "[s.minuteOfDay - " + t0 + ", S.get('tu').xp - " + xp0 + ", M.learned('tu')]")).toEqual([40, 8, ["phin"]]);
  expect(await G(page, "S.brewTime('tu') < " + brew0)).toBe(true);
  await expect(panel.locator('[data-teach="tu"]')).toBeDisabled();
  expect(await G(page, "M.whyNot('tu')")).toContain("đã kèm rồi");

  // sang ngày mai: bài 2 cần tay nghề 2 (kinh nghiệm 10), chưa đủ
  await G(page, "(st.update((d) => { d.day += 1; d.minuteOfDay = 360; }), 0)");
  expect(await G(page, "M.whyNot('tu')")).toContain("Cần tay nghề 2");
  await G(page, "(S.addXp('tu', 5), 0)");
  expect(await G(page, "M.whyNot('tu')")).toBe(null);
  const good1 = await G(page, "M.goodBonus('tu')");
  await G(page, "(b.teachStaff('tu'), 0)");
  expect(await G(page, "[M.count('tu'), M.goodBonus('tu') > " + good1 + "]")).toEqual([2, true]);

  // bài 3 cần tay nghề 3; đủ kinh nghiệm thì học được, rồi hết bài
  await G(page, "(st.update((d) => { d.day += 1; d.minuteOfDay = 360; }), S.addXp('tu', 20), b.teachStaff('tu'), 0)");
  expect(await G(page, "[M.count('tu'), M.nextLesson('tu'), M.whyNot('tu')]")).toEqual([3, null, "Đã học hết các bài"]);

  // muộn thì không kèm (người khác, bài 1)
  await G(page, "(st.update((d) => { d.day += 1; d.minuteOfDay = 21 * 60; }), S.setShift('ngan', 'ca'), 0)");
  expect(await G(page, "M.whyNot('ngan')")).toContain("Muộn");
  expect(await G(page, "M.classWhyNot()")).toContain("Muộn");

  // lớp pha cà phê cho người trong phố
  await G(page, "(st.update((d) => { d.minuteOfDay = 9 * 60; d.stock.beans = 500; }), 0)");
  expect(await G(page, "M.classWhyNot()")).toBe(null);
  const rep0 = await G(page, "s.reputation"), m0 = await G(page, "s.minuteOfDay");
  await G(page, "(b.mentorPanel.show(), 0)");
  await panel.locator('[data-panel="class"]').tap();
  const gain = await G(page, "s.reputation") - rep0;
  expect(gain).toBeGreaterThanOrEqual(12);
  expect(await G(page, "[s.minuteOfDay - " + m0 + ", s.stock.beans, M.classes]")).toEqual([90, 300, 1]);
  await expect(panel.locator('[data-panel="class"]')).toBeDisabled();
  expect(await G(page, "M.classWhyNot()")).toContain("Mỗi tuần");

  // một tuần sau: mở lại được (còn đủ hạt)
  await G(page, "(st.update((d) => { d.day += 7; d.minuteOfDay = 9 * 60; }), 0)");
  expect(await G(page, "M.classWhyNot()")).toBe(null);
  // thiếu hạt thì không mở
  await G(page, "(st.update((d) => { d.stock.beans = 100; }), 0)");
  expect(await G(page, "M.classWhyNot()")).toContain("không đủ hạt");

  expect(errors).toEqual([]);
});

test("Phase 55: tắt đi thì không có Dạy nghề", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(g.dialogue.close(), st.update((d) => { d.repLevel = 4; d.reputation = Math.max(d.reputation, 200); }), b.staffPanel.show(), 0)");
  await page.locator('[data-name="Staff"]').waitFor({ state: "visible" });
  expect(await page.locator('[data-name="Staff"] [data-panel="mentor"]').count()).toBe(0);
  expect(errors).toEqual([]);
});
