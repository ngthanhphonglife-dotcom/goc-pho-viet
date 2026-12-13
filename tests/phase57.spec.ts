import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 57 — Chương 2 của câu chuyện: sau khai trương, mẹ lên thăm quán, chị Vy ghé tâm sự, anh Quân mang lời mời mở chuỗi,
// rồi ngã rẽ (mở chuỗi / giữ quán nhỏ / về quê mở quán cho mẹ). Mỗi đường một màn kết ghép theo những gì đã chọn, rồi chơi tiếp.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, t = g.time, st = g.state, s = g.state.value, C = b.ch2, E = b.events; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const ev = (page: Page) => page.locator('[data-name="Event"]');
async function answer(page: Page, id: string, choice: number, text?: string): Promise<void> {
  await expect(ev(page)).toBeVisible();
  await expect(ev(page)).toHaveAttribute("data-event", id);
  if (text) await expect(ev(page).locator('[data-ev="text"]')).toContainText(text);
  const b = ev(page).locator(`[data-choice="${choice}"]`);
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  const ok = ev(page).locator('[data-ev="ok"]');
  await ok.scrollIntoViewIfNeeded();
  await ok.tap();
  await expect(ev(page)).toBeHidden();
}

test("Phase 57: chương 2 — mẹ, chị Vy, anh Quân, ngã rẽ, màn kết theo lựa chọn, chơi tiếp", async ({ page }, info) => {
  test.setTimeout(900_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, events: true, ...({ dream: true, ch2: true, noiso: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), 0)");

  // --- chưa khai trương thì chưa có chương 2 ---
  expect(await G(page, "[C.started, C.next(40, H(9))]")).toEqual([false, null]);

  // --- đã khai trương ngày 30 (xem màn kết chương 1 xong) ---
  await G(page, "(st.update((d) => { d.reputation = 200; d.repLevel = 4; d.money = 2_000_000; d.dream = { stage: 'open', opened: 30, ended: true, paidWeek: 30 }; }), t.set(31, H(9)), 0)");
  expect(await G(page, "[C.started, C.progress, C.next(32, H(9)), C.next(33, H(7, 50)), C.next(33, H(8))]")).toEqual([true, 0, null, null, "c2-mom"]);

  // --- ngày 33: mẹ lên thăm quán mới, mời mẹ ở lại phụ quán ---
  await G(page, "(t.set(33, H(8, 5)), b.ch2Tick(), 0)");
  await answer(page, "c2-mom", 1, "Mẹ tự hào về con lắm");
  expect(await G(page, "[E.flag('c2-mom-stay'), C.progress, C.next(33, H(9))]")).toEqual([true, 1, null]);
  await G(page, "(b.dreamPanel.show(), 0)");
  const dream = page.locator('[data-name="Dream"]');
  await expect(dream.locator('[data-dream="ch2"]')).toContainText("đã qua 1/4 chuyện");
  await expect(dream.locator('[data-dream="ch2-end"]')).toHaveCount(0);
  await dream.locator('[data-panel="close"]').tap();

  // --- ngày 36: chị Vy ghé, mời chị về trông ca chiều ---
  expect(await G(page, "C.next(36, H(14))")).toBe(null);
  await G(page, "(t.set(36, H(15, 5)), b.ch2Tick(), 0)");
  await answer(page, "c2-vy", 1);
  // --- ngày 40: anh Quân mời mở chuỗi ---
  await G(page, "(t.set(40, H(10, 5)), b.ch2Tick(), 0)");
  await answer(page, "c2-quan", 0, "mở chuỗi quán");
  // --- ngày 44, tối đóng cửa: ngã rẽ, chọn mở chuỗi ---
  expect(await G(page, "C.next(44, H(20))")).toBe(null);
  await G(page, "(t.set(44, H(21, 5)), b.ch2Tick(), 0)");
  await expect(ev(page).locator('[data-ev="art"]')).toBeVisible();
  await page.screenshot({ path: shot(info, "nga_re") });
  await answer(page, "c2-crossroad", 0);
  await G(page, "(b.ch2Tick(), 0)");
  const end = page.locator('[data-name="Chapter2"]');
  await expect(end).toBeVisible();
  await expect(end.locator('[data-ch2="title"]')).toContainText("Màn kết chương 2: Thương hiệu của cả phố");
  await expect(end.locator('[data-ch2="end"]')).toContainText("đã có mặt ở năm quận");
  await expect(end.locator('[data-ch2="end"]')).toContainText("Mấy hôm mẹ phụ quán năm đó");
  await expect(end.locator('[data-ch2="end"]')).toContainText("Chị Vy giờ lo đào tạo người pha");
  await expect(end.locator('[data-ch2="effect"]')).toContainText("khách đông hơn 8%");
  await page.screenshot({ path: shot(info, "man_ket_chuong_2") });
  await end.locator('[data-ch2="continue"]').tap();
  await expect(page.locator(".toast")).toContainText("Chương 2 khép lại: Thương hiệu của cả phố");
  expect(await G(page, "[C.path, C.seen, C.next(60, H(9)), C.rateMul(), C.patienceMul()]")).toEqual(["chain", true, null, 1.08, 1]);

  // --- sáng thứ Hai: tiền thương hiệu từ các quán nhượng quyền (một lần mỗi tuần) ---
  expect(await G(page, "[C.weekly(45), C.weekly(50)?.amount, C.weekly(50)]")).toEqual([null, 400_000, null]);

  // --- bảng mặt bằng: chương 2 đã khép lại, xem lại màn kết ---
  await G(page, "(b.dreamPanel.show(), 0)");
  await expect(dream.locator('[data-dream="ch2"]')).toContainText("Chương 2 đã khép lại: Thương hiệu của cả phố");
  await dream.locator('[data-dream="ch2-end"]').tap();
  await expect(end.locator('[data-ch2="continue"]')).toHaveText("Đóng");
  await end.locator('[data-ch2="continue"]').tap();

  // --- các con đường khác: màn kết và tác dụng khác nhau ---
  await G(page, "(st.update((d) => { d.ch2.path = 'slow'; }), E.mark('c2-vy-join', false), E.mark('c2-vy-quit', true), b.ch2Ending(false), 0)");
  await expect(end.locator('[data-ch2="title"]')).toContainText("Một góc phố bình yên");
  await expect(end.locator('[data-ch2="end"]')).toContainText("vẫn là một quán nhỏ giữa phố Hiên Nhà");
  await expect(end.locator('[data-ch2="end"]')).toContainText("mở tiệm bánh nhỏ đầu hẻm");
  await expect(end.locator('[data-ch2="effect"]')).toContainText("khách chờ được lâu hơn 15%");
  expect(await G(page, "[C.rateMul(), C.patienceMul(), C.weekly(57)]")).toEqual([1, 1.15, null]);
  await end.locator('[data-ch2="continue"]').tap();
  await G(page, "(st.update((d) => { d.ch2.path = 'home'; }), b.ch2Ending(false), 0)");
  await expect(end.locator('[data-ch2="title"]')).toContainText("Quán nhỏ dưới quê");
  await expect(end.locator('[data-ch2="effect"]')).toContainText("300.000");
  expect(await G(page, "C.weekly(57)?.amount")).toBe(300_000);
  await end.locator('[data-ch2="continue"]').tap();

  // --- tiền gửi về hằng tuần vào ví khi sang ngày thứ Hai ---
  const m0 = await G(page, "s.money");
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(t.set(63, 23 * 60 + 58), w.step(4))");
  await expect(sum).toBeVisible();
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 64);
  expect(await G(page, "s.money")).toBeGreaterThanOrEqual(m0 + 300_000 - 700_000);   // trừ tiền thuê mặt bằng 600.000đ cùng sáng thứ Hai
  expect(await G(page, "s.ch2.paidWeek")).toBe(64);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 57: mẹ biết con từng giấu chuyện thì lời mẹ khác; tắt tính năng thì không có chương 2", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, events: true, ...({ dream: true, ch2: true, noiso: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(cs.autoSpawn = false, E.mark('mom-lied', true), st.update((d) => { d.dream = { stage: 'open', opened: 30, ended: true, paidWeek: 30 }; }), t.set(33, H(8, 5)), b.ch2Tick(), 0)");
  await answer(page, "c2-mom", 0, "mẹ biết là con giấu");
  expect(await G(page, "E.flag('c2-mom-tour')")).toBe(true);
  await G(page, "(C.enabled = false, 0)");
  expect(await G(page, "[C.started, C.next(40, H(15, 5)), C.path, C.rateMul()]")).toEqual([false, null, null, 1]);
  expect(errors, errors.join("\n")).toEqual([]);
});
