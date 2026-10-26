import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 52 — Kiểm tra toàn bộ: bật hết mọi tính năng cùng lúc (khách tự đến, đám đông, xe cộ, chuyện đời sống, tiền trọ,
// thời tiết lớn, hội chợ, sức khoẻ, mặt bằng, bàn ghế, khách quen, món của quán, đơn giao hàng) rồi để một "người chơi máy"
// bán hàng qua chiều thứ Bảy → Chủ Nhật (có hội chợ → sáng thứ Hai). Không được có lỗi, không kẹt khách, số liệu hợp lý.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;

/** Một lượt của người chơi máy (gộp 15 bước trong trang cho nhanh; dừng khi có bảng mở): giao ly cho khách đầu hàng, bàn gọi thêm, dọn bàn, nhận đơn giao hàng và để sẵn món, mệt thì chợp mắt. */
const BOT = `(() => { const g = window.__gpv; for (let k = 0; k < 15; k++) { const r = (() => {
  const b = g.boot, w = g.world, cs = w.customers, biz = b.biz, s = g.state.value;
  if (document.querySelector('.overlay.open, .dialogue.open')) return "panel";
  const f = cs.front;
  if (f && f.state === "waiting") {
    if (f.usual && !f.guessed) b.guessUsual(f.uid, f.recipe);
    if (!biz.ready.some((c) => c.recipe === f.recipe)) biz.addReady(f.recipe, 3);
    b.serveReady(f.uid);
  }
  for (const c of cs.seated) if (c.more && c.state === "seated") { if (!biz.ready.some((x) => x.recipe === c.more)) biz.addReady(c.more, 3); b.serveTable(c.uid); }
  for (const i of [...cs.dirty]) b.cleanTable(i);
  const now = s.day * 1440 + s.minuteOfDay;
  for (const o of b.delivery.open) {
    if (o.state === "offer") b.acceptDelivery(o.id);
    else if (o.pickup - now <= 8) for (const r of o.items) if (biz.ready.filter((c) => c.recipe === r).length < o.items.filter((x) => x === r).length) biz.addReady(r, 3);
  }
  if (b.health.enabled && s.health && s.health.energy < 30 && !b.health.napBlocked(s.day, s.minuteOfDay)) b.napRoom();
  // đồng hồ game chạy theo khung hình thật (0,8 giây / phút); tua nhanh: 2 phút game mỗi lượt
  if (!g.time.ended) g.time.advance(2);
  w.step(1.6);
  return "ok";
})(); if (r !== "ok" || g.time.ended) return r; } return "ok"; })()`;

test("Phase 52: bật hết tính năng, người chơi máy bán qua cuối tuần — không lỗi, không kẹt", async ({ page }, info) => {
  test.setTimeout(3_000_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, {
    life: true, customers: true, crowd: true, traffic: true, patrol: true, events: true, debt: true, seasons: true, lights: true,
    ...({ bigwx: true, fair: true, health: true, dream: true, seats: true, rival: true, ch2: true, album: true, growth: true, slots: true, minds: true, classes: true } as object),
  });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  // ván đã chạy được một tuần: uy tín Lv.3, có vốn, có món của quán trên bảng phấn, đã mở bán trên ứng dụng giao hàng, đã đăng ký gian hội chợ
  await G(page, `(st.update((d) => { d.reputation = 100; d.repLevel = 3; d.money = 3_000_000; }), t.set(6, H(15)),
    b.big.force(6, 'none'), b.big.force(7, 'nong'), b.big.force(8, 'none'),
    (() => { const r = b.specials.save({ name: 'Trà Hiên Nhà', price: 26000, base: 'tra', adds: ['sugar', 'kumquat'], style: 'lac' }); b.specials.markTried(r.id); b.specials.setMenu(r.id, true); })(),
    b.delivery.join(), b.registerFair(7), 0)`);
  const money0 = await G(page, "s.money");
  const seen = { panels: 0, events: 0, summary: 0, fairResult: false, maxQueue: 0, sat: 0, delivered: 0 };
  for (let i = 0; i < 2500; i++) {
    if (i % 10 === 0) console.log("tiến độ", i, JSON.stringify(await G(page, "[s.day, s.minuteOfDay, cs.queue.length, s.money]")));
    const r = await G(page, BOT);
    const st = await G(page, "({ day: s.day, m: s.minuteOfDay, q: cs.queue.length, sat: cs.seated.length })");
    seen.maxQueue = Math.max(seen.maxQueue, st.q);
    seen.sat = Math.max(seen.sat, st.sat);
    if (st.day >= 8 && st.m >= 7 * 60) break;
    if (r !== "panel") continue;
    seen.panels++;
    // trả lời các bảng tự mở: chuyện đời sống, tổng kết ngày, kết quả hội chợ, bản tin…
    const what = await page.evaluate(() => {
      const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
      const ev = q('.overlay.open[data-name="Event"]');
      if (ev) { const c = ev.querySelector('[data-choice]:not([disabled])') as HTMLElement | null; if (ev.dataset.stage !== "result" && c) { c.click(); return "event-choice"; } (ev.querySelector('[data-ev="ok"]') as HTMLElement | null)?.click(); return "event-ok"; }
      const sum = q('.overlay.open[data-name="DaySummary"]');
      if (sum) { (sum.querySelector('[data-panel="next"]') as HTMLElement | null)?.click(); return "summary"; }
      const any = q('.overlay.open');
      if (any) { if (any.querySelector('[data-fair="result"]')) (window as any).__fairResult = true; const x = any.querySelector('[data-panel="close"], .close, [data-close]') as HTMLElement | null; x?.click(); return "close:" + (any.dataset.name ?? ""); }
      return document.querySelector(".dialogue.open") ? "dialogue" : "none";
    });
    if (what === "event-choice") seen.events++;
    if (what === "summary") { seen.summary++; await page.waitForTimeout(1500); }
    if (what.startsWith("close:")) { await page.keyboard.press("Escape"); await page.waitForTimeout(150); }
    if (what === "dialogue") await G(page, "(() => { const d = g.boot.dialogue; for (let k = 0; k < 40 && d.state.open; k++) { if (d.state.typing) d.advance(); else if (d.state.choices.length) d.choose(0); else d.advance(); } return 0; })()");
    if (seen.panels > 400) throw new Error("kẹt ở bảng: " + what);
  }
  const end = await G(page, `({ day: s.day, money: s.money, cups: (s.lifetime ?? {}).cups ?? 0, fair: b.fair.day(7), energy: s.health?.energy, hist: s.history?.map((h) => [h.day, h.cups, h.profit]), queue: cs.queue.length, big: s.bigwx?.hit })`);
  console.log("KẾT QUẢ", JSON.stringify({ ...end, seen, money0 }));
  expect(end.day).toBeGreaterThanOrEqual(8);
  expect(seen.summary).toBeGreaterThanOrEqual(2);
  expect(end.cups).toBeGreaterThan(40);
  expect(end.fair.done).toBe(true);
  expect(end.fair.cups).toBeGreaterThan(0);
  expect(end.big["7:nong"]).toBeTruthy();
  expect(seen.maxQueue).toBeLessThanOrEqual(6);
  expect(typeof end.energy).toBe("number");
  expect(errors, errors.join("\n")).toEqual([]);
});
