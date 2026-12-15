import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 31 — Bộ máy sự kiện đời sống: mỗi sáng xét hoàn cảnh, cho xảy ra một chuyện phù hợp; có lựa chọn, có hậu quả kéo dài.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, E = g.events, D = g.debt, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const panel = (page: Page) => page.locator('[data-name="Event"]');

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => (window as any).__gpv.state.value.debt?.told === true || (window as any).__gpv.debt.enabled === false, null, { timeout: 60_000 }); // ván mới đã vào hẳn
  await page.waitForTimeout(400);
}
/** Cho chuyện `id` xảy ra và chờ bảng hiện. */
async function start(page: Page, id: string) {
  await G(page, `(E.start('${id}'), b.showEvent(0), 0)`);
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toHaveAttribute("data-event", id);
  await expect(panel(page)).toHaveAttribute("data-stage", "ask");
}
/** Chọn lựa chọn i, xem kết quả rồi bấm Tiếp tục. */
async function pick(page: Page, i: number) {
  const b = panel(page).locator(`[data-choice="${i}"]`);
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  await expect(panel(page)).toHaveAttribute("data-stage", "result");
}
async function done(page: Page) {
  const ok = panel(page).locator('[data-ev="ok"]');
  await ok.scrollIntoViewIfNeeded();
  await ok.tap();
  await expect(panel(page)).toBeHidden();
}

test("Phase 31: chuyện tìm tới, phải chọn, hậu quả ngay và kéo dài, chuyện nối tiếp", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { events: true });
  await newGame(page);
  const vp = page.viewportSize()!;
  expect(await G(page, "[E.enabled, E.all.length >= 24, E.pending, E.rateMul, b.rateParts().length, E.roll(1), E.roll(2)]")).toEqual([true, true, null, 1, 12, null, null]);   // Phase 37 thêm thương hiệu, Phase 38 tuyến truyện, Phase 45 khách quen

  // --- sếp cũ đi ngang: bảng không có nút đóng, chạm nền / Esc không thoát được ---
  await start(page, "old-boss");
  const p = panel(page);
  await expect(p.locator('[data-ev="title"]')).toHaveText("Sếp cũ đi ngang");
  await expect(p.locator('[data-ev="text"]')).toContainText("Chỗ cũ anh vẫn để trống đó");
  await expect(p.locator("[data-choice]")).toHaveCount(3);
  await expect(p.locator(".head .x")).toBeHidden();
  await expect.poll(() => p.locator(".ev-face").evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const card = (await p.locator(".card").boundingBox())!;
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width, "bảng tràn ngang").toBeLessThanOrEqual(vp.width + 0.5);
  expect(card.y + card.height, "bảng tràn dọc").toBeLessThanOrEqual(vp.height + 0.5);
  for (const b of await p.locator("[data-choice]").all()) await expect.poll(async () => (await b.boundingBox())!.height, { message: "nút lựa chọn đủ lớn (đợi bảng mở xong)" }).toBeGreaterThanOrEqual(40);
  await page.keyboard.press("Escape");
  await p.click({ position: { x: 3, y: 3 }, force: true });
  await page.waitForTimeout(300);
  await expect(p).toBeVisible();
  // đang có chuyện thì đồng hồ dừng, không kết thúc ngày được
  const m0 = await G(page, "s.minuteOfDay");
  await page.waitForTimeout(1200);
  expect(await G(page, "[s.minuteOfDay, (void b.daySummary(true), b.summaryPanel.isOpen)]")).toEqual([m0, false]);
  await page.screenshot({ path: shot(info, "chuyen_sep_cu") });

  // --- chọn "nhờ giới thiệu": khách +10% trong 5 ngày, và 3 ngày sau có đơn đặt hàng tìm tới ---
  await pick(page, 1);
  await expect(p.locator('[data-ev="picked"]')).toHaveText("Nhờ anh giới thiệu quầy với mọi người trong công ty.");
  await expect(p.locator('[data-ev="result"]')).toContainText("Để anh nhắn nhóm công ty");
  await expect(p.locator('[data-ev="notes"] li')).toHaveText(["Dân văn phòng cũ ghé ủng hộ: +10% khách trong 5 ngày"]);
  await page.screenshot({ path: shot(info, "chuyen_ket_qua") });
  await done(page);
  expect(await G(page, "[E.pending, Math.round(E.rateMul * 100), Math.round(b.rateParts()[7] * 100), s.events.queue, s.events.log, s.events.mods[0].until, E.eligible().some((e) => e.id === 'old-boss')]"))
    .toEqual([null, 110, 110, [{ id: "colleague-order", day: 4 }], [{ day: 1, id: "old-boss", choice: 1 }], 5, false]);

  // Sổ thu chi liệt kê chuyện đang ảnh hưởng tới quán
  await G(page, "(b.debt.enabled = true, b.debtPanel.show(), 0)");
  await expect(page.locator('[data-name="Debt"] [data-debt="mods"] li')).toHaveText(["Dân văn phòng cũ ghé ủng hộ: +10% khách, còn 5 ngày"]);
  await G(page, "(b.debtPanel.close(), b.debt.enabled = false, 0)");

  // --- ngày 4: chuyện đã hẹn tới đúng ngày (trước đó thì chưa) ---
  expect(await G(page, "(E.rng = () => 0.99, t.set(3, H(6)), E.roll(3))")).toBe(null);
  expect(await G(page, "(t.set(4, H(6)), E.roll(4).id)")).toBe("colleague-order");
  await G(page, "(b.showEvent(0), 0)");
  await expect.poll(() => G(page, "[b.eventPanel.el.dataset.event, b.eventWait]"), { timeout: 20_000 }).toEqual(["colleague-order", ""]);
  await pick(page, 0);
  await done(page);
  expect(await G(page, "[s.events.queue, E.flag('order-taken')]")).toEqual([[{ id: "order-due", day: 5 }], true]);

  // --- ngày 5: tới giờ giao mà kho thiếu → lựa chọn bị khoá kèm lý do; đủ kho thì giao được ---
  await G(page, "(t.set(5, H(6)), st.update((d) => { d.stock.beans = 100; d.stock.cup = 50; d.money = 100000; d.reputation = 10; }), E.roll(5), b.showEvent(0), 0)");
  await expect(p).toHaveAttribute("data-event", "order-due");
  await expect(p.locator('[data-ev="text"]')).toContainText("không đủ đồ làm 15 ly");
  await expect(p.locator('[data-choice="0"]')).toBeDisabled();
  await expect(p.locator('[data-choice="0"] [data-ev="why"]')).toHaveText("Kho không đủ 300g cà phê hạt và 15 ly nhựa");
  await expect(p.locator('[data-choice="1"]')).toBeEnabled();
  expect(await G(page, "[E.blocked(0), E.choose(0), E.pending.id]")).toEqual(["Kho không đủ 300g cà phê hạt và 15 ly nhựa", null, "order-due"]);
  await G(page, "(b.eventPanel.abort(), st.update((d) => { d.stock.beans = 500; }), b.showEvent(0), 0)");
  await expect(p).toHaveAttribute("data-stage", "ask");
  await expect(p.locator('[data-ev="text"]')).toContainText("Kho đủ đồ");
  await pick(page, 0);
  await expect(p.locator('[data-ev="notes"] li')).toHaveText(["Mất buổi sáng, 7:30 mới mở quầy", "Cà phê hạt −300", "Ly nhựa −15", "Tiền +400.000đ", "Uy tín +3", "Phòng chị Vy khen, rủ nhau ghé: +8% khách trong 4 ngày"]);
  await done(page);
  // hai hậu quả cùng lúc nhân với nhau; đồng hồ nhảy tới 7:30
  expect(await G(page, "[s.money, s.reputation, s.stock.beans, s.stock.cup, s.minuteOfDay, Math.round(E.rateMul * 1000), E.mods.length]")).toEqual([500_000, 13, 200, 35, 450, 1080, 1]);

  // --- hậu quả hết hạn thì tự hết; hệ số luôn nằm trong khoảng cho phép ---
  expect(await G(page, "(t.set(9, H(6)), E.roll(9), [E.rateMul, s.events.mods ?? null])")).toEqual([1, null]);
  expect(await G(page, "(st.update((d) => { d.events.mods = [1, 2, 3, 4].map((i) => ({ id: 'x' + i, rate: 1.4, until: 99, note: 'n' })); }), E.rateMul)")).toBe(1.4);
  expect(await G(page, "(st.update((d) => { d.events.mods = [1, 2, 3, 4].map((i) => ({ id: 'x' + i, rate: 0.6, until: 99, note: 'n' })); }), E.rateMul)")).toBe(0.6);
  await G(page, "(st.update((d) => { delete d.events.mods; }), 0)");

  // --- chọn theo hoàn cảnh: không lặp lại chuyện "một lần", cách nhau ít nhất một ngày, đúng điều kiện ---
  const pool = await G(page, "(t.set(12, H(6)), t.forced = 'sunny', st.update((d) => { d.story = { gender: 'm', motive: 'dream', cart: 'good' }; d.history = [{ day: 11, revenue: 0, tips: 0, cost: 0, profit: 0, cups: 20 }]; }), E.eligible().map((e) => e.id))");
  expect(pool).toContain("m-dream");
  expect(pool).toContain("rumor-good");
  for (const no of ["old-boss", "m-freedom", "m-family", "flat-tire", "rain-leak", "rumor-bad", "bank-visit", "rent-late", "order-due"]) expect(pool, no + " không được tự xảy ra lúc này").not.toContain(no);
  expect(await G(page, "(t.forced = 'heavyRain', E.mark('_lost3', true), st.update((d) => { d.story.cart = 'old'; }), E.eligible().map((e) => e.id).filter((id) => ['flat-tire', 'rain-leak', 'rumor-bad', 'sick'].includes(id)).sort())")).toEqual(["flat-tire", "rain-leak", "rumor-bad", "sick"]);
  const rolled = await G(page, "(E.rng = () => 0, t.forced = 'sunny', [E.roll(12).id, s.events.last, (E.choose(0), t.set(13, H(6)), E.roll(13)), (t.set(14, H(6)), !!E.roll(14))])");
  expect(rolled.slice(1)).toEqual([12, null, true]);
  await G(page, "(E.choose(E.pending.choices.findIndex((c, i) => !E.blocked(i))), 0)");

  // --- chuyện nào cũng có ít nhất một lối đi, kể cả khi trắng tay ---
  const all = await G(page, `(st.update((d) => { d.money = 0; d.stock = {}; d.relations = {}; d.events = {}; }), E.all.map((e) => { E.start(e.id); const c = E.ctx(); const r = { id: e.id, text: e.text(c).length, open: e.choices.filter((_, i) => !E.blocked(i)).length, n: e.choices.length, results: e.choices.every((x) => x.result.length > 20) }; st.update((d) => { delete d.events.pending; }); return r; }))`);
  for (const e of all) { expect(e.text, e.id).toBeGreaterThan(40); expect(e.n, e.id).toBeGreaterThanOrEqual(2); expect(e.open, e.id + " không còn lối đi").toBeGreaterThanOrEqual(1); expect(e.results, e.id).toBe(true); }
  expect(errors).toEqual([]);
});

test("Phase 31: thiếu tiền trọ thì bà Tám tìm tới, ba tuần thì mất chỗ gửi xe; lưu – tải giữ chuyện đang chờ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { events: true, debt: true });
  await newGame(page);
  const p = panel(page), sum = page.locator('[data-name="DaySummary"]');
  const endWeek = async (day: number) => {
    await G(page, `(E.rng = () => 0.99, st.update((d) => { d.money = 0; delete d.events?.pending; }), t.set(${day}, H(20)), void b.daySummary(true), 0)`);
    await expect(sum).toBeVisible();
    await sum.locator('[data-panel="next"]').scrollIntoViewIfNeeded();
    await sum.locator('[data-panel="next"]').tap();
    await expect(sum).toBeHidden();
  };

  // --- tuần 1 thiếu tiền trọ → sáng Thứ Hai bà Tám gõ cửa (tự hiện, không cần gọi) ---
  await endWeek(7);
  await expect(p).toBeVisible({ timeout: 30_000 });
  await expect(p).toHaveAttribute("data-event", "rent-late");
  await expect(p.locator('[data-ev="title"]')).toHaveText("Bà Tám gõ cửa");
  expect(await G(page, "[s.day, D.arrears, D.lateWeeks, D.yardLost, s.minuteOfDay]")).toEqual([8, 350_000, 1, false, 360]);
  await expect(p.locator('[data-choice="1"]')).toBeDisabled(); // không có 100.000đ để gửi trước
  await page.screenshot({ path: shot(info, "ba_tam_go_cua") });
  // quét sân trừ nợ: bớt 100.000đ, 9 giờ mới mở quầy
  await pick(page, 2);
  await expect(p.locator('[data-ev="notes"] li')).toHaveText(["Tiền trọ còn thiếu −100.000đ", "Mất buổi sáng, 9:00 mới mở quầy"]);
  await done(page);
  expect(await G(page, "[D.arrears, D.lateWeeks, s.minuteOfDay, E.pending]")).toEqual([250_000, 1, 540, null]);

  // --- tuần 2 vẫn thiếu: bà Tám lại tới; xin khất ---
  await endWeek(14);
  await expect(p).toHaveAttribute("data-event", "rent-late", { timeout: 30_000 });
  await expect(p).toBeVisible();
  await pick(page, 0);
  await done(page);
  expect(await G(page, "[D.arrears, D.lateWeeks, D.yardLost, E.flag('rent-promise')]")).toEqual([600_000, 2, false, true]);

  // --- tuần 3: mất chỗ gửi xe trong sân → 8 giờ mới mở quầy, có tranh phòng trọ ---
  await endWeek(21);
  await expect(p).toHaveAttribute("data-event", "rent-yard", { timeout: 30_000 });
  await expect(p).toBeVisible();
  expect(await G(page, "[s.day, D.arrears, D.lateWeeks, D.yardLost, s.minuteOfDay]")).toEqual([22, 950_000, 3, true, 480]);
  await expect(p.locator('[data-ev="art"]')).toHaveAttribute("src", /story\/room_m\.jpg/);
  await expect.poll(() => p.locator('[data-ev="art"]').evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.screenshot({ path: shot(info, "mat_cho_gui_xe") });

  // --- thoát ra giữa chừng: chuyện vẫn chờ; vào lại thì hiện lại ---
  await G(page, "(b.saveNow(), 0)");
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await expect(p).toBeVisible({ timeout: 30_000 });
  await expect(p).toHaveAttribute("data-event", "rent-yard");
  await pick(page, 0);
  await done(page);
  // Sổ thu chi nói rõ vì sao mở trễ; trả hết tiền trọ thì được gửi xe lại
  await G(page, "(b.debtPanel.show(), 0)");
  await expect(page.locator('[data-name="Debt"] [data-debt="yard"]')).toContainText("mất chỗ gửi xe trong sân trọ, sáng 8 giờ mới mở quầy được");
  expect(await G(page, "(b.debtPanel.close(), st.update((d) => { d.money = 2000000; }), D.repayRent(Infinity), [D.arrears, D.yardLost, s.money])")).toEqual([0, false, 1_050_000]);

  // --- mẹ gọi khi đang mượn mẹ: kể thật thì được hẹn thêm 7 ngày ---
  expect(await G(page, "(D.borrow('family', 500000), D.loan('family').due)")).toBe(36);
  await start(page, "mom-call");
  await expect(p.locator('[data-ev="text"]')).toContainText("Mẹ không hối chuyện tiền đâu");
  await pick(page, 0);
  await expect(p.locator('[data-ev="notes"] li')).toHaveText(["Được hẹn thêm 7 ngày"]);
  await done(page);
  expect(await G(page, "D.loan('family').due")).toBe(43);

  // --- trễ kỳ góp: xin giãn lịch → mỗi kỳ nhẹ hơn, xoá ghi nhận trễ ---
  expect(await G(page, "(D.repay('family', Infinity), st.update((d) => { d.reputation = 200; d.debt.loans = [{ kind: 'bank', left: 1620000, weekly: 540000, due: 42, late: 1 }]; }), [D.overdue, E.ctx().bankLate])")).toEqual([true, true]);
  await start(page, "bank-late");
  await pick(page, 1);
  await done(page);
  expect(await G(page, "[D.loan('bank'), D.overdue]")).toEqual([{ kind: "bank", left: 1_652_000, weekly: 324_000, due: 63 }, false]);

  // --- dữ liệu lưu hỏng được làm sạch ---
  await G(page, "(st.update((d) => { d.events = { last: 'x', seen: { 'old-boss': 3, 'khong-co': 1 }, flags: ['a', 5, 'a'], mods: [{ id: 'm', rate: 99, until: 30, note: 'n' }, { bad: 1 }], queue: [{ id: 'khong-co', day: 2 }, { id: 'mom-call', day: 30 }], pending: 'khong-co', log: [{ day: 1, id: 'old-boss', choice: 0 }, 7] }; }), b.saveNow(), 0)");
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  expect(await G(page, "s.events")).toEqual({ seen: { "old-boss": 3 }, flags: ["a"], mods: [{ id: "m", rate: 1.5, until: 30, note: "n" }], queue: [{ id: "mom-call", day: 30 }], log: [{ day: 1, id: "old-boss", choice: 0 }] });
  expect(errors).toEqual([]);
});

test("Phase 31: bản tiếng Anh, xoay ngang, tắt được cho test cũ, không chen vào lúc học việc", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { events: true });
  await newGame(page);
  const p = panel(page);
  // xoay ngang: bảng vẫn nằm gọn, bấm được
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: Math.max(vp.width, vp.height), height: Math.min(vp.width, vp.height) });
  await page.waitForTimeout(500);
  await start(page, "rent-yard");
  const card = (await p.locator(".card").boundingBox())!, now = page.viewportSize()!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "bảng tràn dọc khi xoay ngang").toBeLessThanOrEqual(now.height + 0.5);
  expect(card.x + card.width).toBeLessThanOrEqual(now.width + 0.5);
  await page.screenshot({ path: shot(info, "chuyen_xoay_ngang") });
  await pick(page, 0);
  await done(page);
  await page.setViewportSize(vp);
  await page.waitForTimeout(400);

  // tiếng Anh: mọi chuyện, mọi lựa chọn, mọi kết quả đều đã dịch
  await G(page, "(b.saveNow(), b.backToMenu())");
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="settings"]').tap();
  await page.waitForTimeout(350);
  const en = page.locator('[data-name="SettingsPanel"] [data-lang="en"]');
  await en.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), en.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await start(page, "old-boss");
  await expect(p.locator(".head")).toContainText("Today's story");
  await expect(p.locator('[data-ev="title"]')).toHaveText("The old boss passes by");
  await expect(p.locator('[data-ev="text"]')).toContainText("Your old seat is still empty.");
  await expect(p.locator('[data-choice="1"]')).toContainText("Ask him to tell everyone at the company about the stall.");
  await page.screenshot({ path: shot(info, "chuyen_en") });
  await pick(page, 1);
  await expect(p.locator('[data-ev="notes"] li')).toHaveText(["Old office colleagues come to support you: +10% customers for 5 days"]);
  await done(page);
  const left: string[] = await page.evaluate(() => {
    const g = (window as any).__gpv, E = g.events, out: string[] = [];
    const check = (vi: string) => { const en = g.tr(vi); if (/[ăâêôơưđ]|[àáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ][a-z]*\s[a-zà-ỹ]+\s[a-zà-ỹ]*[àáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụ]/i.test(en.replace(/Hiên Nhà|Tám|Hạnh|Quân|Tín|Sáu|Bảy|Út|Tư|[0-9.]+đ/g, "")) || (en === vi && /[À-ỹ]/.test(vi))) out.push(vi.slice(0, 60)); };
    g.state.update((d: any) => { d.money = 0; d.stock = {}; });
    for (const e of E.all) {
      check(e.title); if (e.name) check(e.name);
      for (const flags of [[], ["wallet-late", "quiet-sign"]]) { g.state.update((d: any) => { d.events = { flags }; }); check(e.text(E.ctx())); }
      for (const c of e.choices) { check(c.text); check(c.result); for (const f of c.effects) if (f.t === "mod") check(f.note); const why = c.need?.(E.ctx()); if (why) check(why); }
    }
    return out;
  });
  expect(left, "còn chữ chưa dịch").toEqual([]);
  expect(errors).toEqual([]);
});

test("Phase 31: mặc định tắt cho test cũ; đang học việc thì chưa có chuyện", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, {});
  await newGame(page);
  expect(await G(page, "[E.enabled, E.start('old-boss'), E.rateMul, E.roll(9), E.notes(9), b.rateParts()[7]]")).toEqual([false, null, 1, null, [], 1]);
  await G(page, "(t.set(9, H(20)), void b.daySummary(true), 0)");
  const sum = page.locator('[data-name="DaySummary"]');
  await expect(sum).toBeVisible();
  await sum.locator('[data-panel="next"]').scrollIntoViewIfNeeded();
  await sum.locator('[data-panel="next"]').tap();
  await expect(sum).toBeHidden();
  await page.waitForTimeout(3500);
  await expect(panel(page)).toBeHidden();
  expect(await G(page, "[s.day, s.events ?? null]")).toEqual([10, null]);
  expect(errors).toEqual([]);
});
