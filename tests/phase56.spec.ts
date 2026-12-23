import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 56 — Quán đối diện: ki-ốt "Phố Mới Coffee" của anh Khang bên kia đường. Có người tới dựng, khai trương mua 1 tặng 1,
// khách vãng lai băng qua đường sang bên đó (khách quen thì không), quán mình giữ khách bằng uy tín, khách quen, thẻ tích điểm,
// bánh quy; đồng giá, máy hư, rồi hai quán bắt tay mỗi quán một gu.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz, t = g.time, st = g.state, s = g.state.value, R = b.rival; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const ev = (page: Page) => page.locator('[data-name="Event"]');
async function answer(page: Page, id: string, choice: number): Promise<void> {
  await expect(ev(page)).toBeVisible();
  await expect(ev(page)).toHaveAttribute("data-event", id);
  const b = ev(page).locator(`[data-choice="${choice}"]`);
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  const ok = ev(page).locator('[data-ev="ok"]');
  await ok.scrollIntoViewIfNeeded();
  await ok.tap();
  await expect(ev(page)).toBeHidden();
}

test("Phase 56: quán đối diện — dựng ki-ốt, khai trương, khách sang bên kia, giữ khách, đồng giá, máy hư, bắt tay", async ({ page }, info) => {
  test.setTimeout(900_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, events: true, ...({ rival: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), b.events.enabled = true, 0)");

  // --- chưa đủ uy tín hoặc chưa tới ngày 10: chưa ai mở theo ---
  expect(await G(page, "(t.set(9, H(7)), st.update((d) => { d.reputation = 100; d.repLevel = 3; d.money = 1_000_000; }), R.shouldAnnounce(9))")).toBe(false);
  expect(await G(page, "(st.update((d) => { d.reputation = 20; d.repLevel = 1; }), R.shouldAnnounce(10))")).toBe(false);
  expect(await G(page, "w.rivalShown.visible")).toBe(false);

  // --- ngày 10, Lv.3: sáng ra có người dựng ki-ốt bên kia đường, Chú Tư kể ---
  await G(page, "(st.update((d) => { d.reputation = 100; d.repLevel = 3; }), t.set(10, H(6, 45)), b.rivalTick(), 0)");
  await answer(page, "rival-coming", 0);
  expect(await G(page, "[R.stage, R.daysLeft(10), b.events.flag('rival-greeted')]")).toEqual(["coming", 2, true]);
  await G(page, "step(2)");
  expect(await G(page, "w.rivalShown")).toMatchObject({ stage: "coming", visible: true, texts: [], hotspot: true, khang: [] });
  await G(page, "(b.rivalPanel.show(), 0)");
  const panel = page.locator('[data-name="Rival"]');
  await expect(panel.locator('[data-rival="status"]')).toContainText("Còn 2 ngày nữa khai trương");
  await panel.locator('[data-panel="close"]').tap();

  // --- ngày 12 khai trương: mua 1 tặng 1, anh Khang đứng quầy ---
  expect(await G(page, "(t.set(12, H(6)), R.maybeOpen(12))")).toBe(true);
  await G(page, "(t.set(12, H(9, 5)), b.rivalTick(), 0)");
  await answer(page, "rival-open", 2);
  await G(page, "step(3)");
  const shown = await G(page, "w.rivalShown");
  expect(shown.stage).toBe("open");
  expect(shown.texts).toEqual(["KHAI TRƯƠNG · MUA 1 TẶNG 1"]);   // 0.101.93: tên quán đã vẽ sẵn trên tranh ki-ốt
  expect(shown.khang.map((k: any) => k.look)).toEqual(["khang"]);
  expect(await G(page, "[R.promo(12), Math.round(R.pull(12) * 100)]")).toEqual(["opening", 32]);

  // --- khách vãng lai sang bên kia: đi tới đầu vạch, chờ đèn đi bộ, băng qua đường, đứng mua, anh Khang pha, rồi đi ---
  expect(await G(page, "(() => { const r = Math.random; Math.random = () => 0.1; const a = cs.toRival(); Math.random = () => 0.9; const b2 = cs.toRival(); Math.random = r; return [a, b2]; })()")).toEqual([true, false]);
  const uid = await G(page, "cs.spawnRival(true).uid");
  expect(await G(page, "[cs.queue.length, R.lostOn(12), s.today.rival]")).toEqual([0, 1, 1]);
  await G(page, `(() => { const c = cs.list.find((x) => x.uid === ${uid}); c.c.wx = 1700; c.c.wy = 1740; cs.list.find((x) => x.uid === ${uid}).path = [{ x: 1850, y: 1766 }, { x: 1905, y: 2440 }, { x: 2050, y: 2700 }]; return 0; })()`);
  // đèn đỏ cho người đi bộ: đứng chờ ở mép đường
  await G(page, "(w.crossing.enabled = true, w.crossing.hold = 'green', step(40), 0)");
  const wait = await G(page, `cs.snapshot().find((c) => c.uid === ${uid})`);
  expect(wait.y).toBeLessThan(1830);
  await G(page, "(w.crossing.hold = 'red', 0)");
  await G(page, `(() => { for (let i = 0; i < 300 && cs.list.find((x) => x.uid === ${uid})?.rivalT === undefined; i++) w.step(0.1); return 0; })()`);
  const at = await G(page, `cs.snapshot().find((c) => c.uid === ${uid})`);
  expect(at.rival).toBe(true);
  expect(at.y).toBeGreaterThan(2650);
  expect(await G(page, "(step(2), w.rivalShown.khang[0].anim)")).toBe("brew");
  await G(page, "(w.crossing.hold = null, 0)");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "quan_doi_dien") });
  await G(page, `(() => { for (let i = 0; i < 600 && cs.list.some((x) => x.uid === ${uid}); i++) w.step(0.1); return 0; })()`);
  expect(await G(page, `cs.list.some((x) => x.uid === ${uid})`)).toBe(false);

  // --- bảng Quán đối diện: chương trình, số khách mất, giữ khách bằng thẻ tích điểm và bánh quy ---
  await G(page, "(b.rivalPanel.show(), 0)");
  await expect(panel.locator('[data-rival="promo"]')).toContainText("Khai trương: mua 1 tặng 1");
  await expect(panel.locator('[data-rival="lost"]')).toContainText("hôm nay 1 · 7 ngày qua 1");
  await expect(panel.locator('[data-rival="pull"]')).toContainText("khoảng 32 người");
  await expect(panel.locator('[data-keep="card"]')).toHaveAttribute("data-ok", "false");
  await page.screenshot({ path: shot(info, "bang_quan_doi_dien") });
  const m0 = await G(page, "s.money");
  await panel.locator('[data-rival="card"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã in thẻ tích điểm");
  await expect(panel.locator('[data-keep="card"]')).toHaveAttribute("data-ok", "true");
  await expect(panel.locator('[data-rival="card"]')).toBeDisabled();
  await panel.locator('[data-rival="cookie"]').tap();
  await expect(panel.locator('[data-rival="cookie"]')).toBeDisabled();
  expect(await G(page, "s.money")).toBe(m0 - 150_000 - 80_000);
  expect(await G(page, "Math.round(R.pull(12) * 1000)")).toBe(112);   // 0,32 × 0,7 × 0,5
  // uy tín cao hơn, khách quen nhiều hơn thì càng ít khách bỏ qua bên kia
  expect(await G(page, "(st.update((d) => { d.reputation = 400; d.repLevel = 5; }), R.regulars = () => 4, Math.round(R.pull(13) * 1000))")).toBe(173);   // 0,32 × 0,88 × 0,88 × 0,7 (hết ngày bánh quy)
  await G(page, "(st.update((d) => { d.reputation = 100; d.repLevel = 3; }), R.regulars = () => b.regulars.knownCount, 0)");
  await panel.locator('[data-panel="close"]').tap();

  // --- ngày 16: bên kia đồng giá 15K, mình qua nói chuyện thẳng thắn ---
  await G(page, "(t.set(16, H(7, 10)), b.rivalTick(), 0)");
  await answer(page, "rival-price", 2);
  expect(await G(page, "[R.promo(16), b.events.flag('rival-talk')]")).toEqual(["war", true]);
  await G(page, "step(2)");
  expect(await G(page, "w.rivalShown.texts")).toContain("ĐỒNG GIÁ 15K");
  expect(await G(page, "R.promo(20)")).toBe("normal");

  // --- ngày 20: máy pha bên kia hư, bán lại đá và cà phê, chỉ Khang pha phin ---
  await G(page, "(st.update((d) => { d.stock = { ...d.stock, ice: 50, beans: 100 }; }), t.set(20, H(14, 5)), b.rivalTick(), 0)");
  const m1 = await G(page, "s.money");
  await answer(page, "rival-trouble", 0);
  expect(await G(page, "[s.money - " + m1 + ", s.stock.ice, s.stock.beans, b.events.flag('rival-helped')]")).toEqual([60_000, 30, 60, true]);

  // --- ngày 24: Khang sang đề nghị mỗi quán một gu, bắt tay ---
  await G(page, "(t.set(24, H(7, 40)), b.rivalTick(), 0)");
  await answer(page, "rival-peace", 0);
  await G(page, "(b.rivalTick(), step(2), 0)");
  await expect(page.locator(".toast")).toContainText("Hai quán đã bắt tay");
  expect(await G(page, "[R.stage, R.promo(24), Math.round(R.pull(24) * 1000)]")).toEqual(["friends", "friends", 35]);   // 0,05 × 0,7 thẻ
  expect(await G(page, "w.rivalShown.texts")).toContain("TRÀ SỮA NHÀ LÀM");
  await page.screenshot({ path: shot(info, "hai_quan_bat_tay") });
  // hết chuyện để kể
  expect(await G(page, "R.nextStory(40, true, true, null)")).toBe(null);

  // --- tổng kết ngày có dòng khách sang quán đối diện ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(cs.clear(), st.update((d) => { d.today = { ...(d.today ?? {}), rival: 3 }; }), t.set(24, 23 * 60 + 58), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="rival"]')).toContainText("Khách vãng lai sang quán đối diện: 3 người");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 25);

  // --- sang ngày mới vẫn giữ: ki-ốt, đã bắt tay, thẻ tích điểm ---
  expect(await G(page, "[s.rival.stage, s.rival.card, w.rivalShown.visible]")).toEqual(["friends", true, true]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 56: tắt tính năng thì không có quán đối diện", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  expect(await G(page, "(st.update((d) => { d.reputation = 100; d.repLevel = 3; }), t.set(12, H(9)), b.rivalTick(), step(2), [R.stage, R.shouldAnnounce(12), w.rivalShown.visible, cs.rivalWay() === null])")).toEqual(["none", false, false, true]);
  expect(errors, errors.join("\n")).toEqual([]);
});
