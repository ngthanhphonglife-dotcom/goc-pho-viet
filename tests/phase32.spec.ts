import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 32 — Luật chung cho mọi người: người và xe trên phố tự phạm lỗi, lực lượng phụ trách tới xử lý ngay trên phố, ai cũng như ai.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, W = g.world.law, L = g.law, E = g.events, D = g.debt, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const until = (stage, max = 600) => { for (let i = 0; i < max; i++) { const x = W.state; if ((stage === null && !x) || (x && x.stage === stage)) return true; w.step(0.2); } return false; };
  const run = (who, kind) => { W.clear(); const ok = b.stageLaw(who, kind); const a = W.state; until('handling'); const h = W.state; until(null); return { ok, who: a && a.who, label: a && a.label, car: a && a.car, actor: a && a.actor, officer: a && a.officer.id, result: h && h.result, anim: h && h.officer.anim, near: h && Math.abs(h.officer.x - h.x) < 140, gone: !W.state }; };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await page.waitForTimeout(600);
}

test("Phase 32: ai vi phạm cũng bị xử lý như nhau — cảnh trên phố, nhắc nhở → phạt → phạt gấp đôi, sổ trật tự", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true });
  await newGame(page);
  const vp = page.viewportSize()!;
  await G(page, "(b.lawAuto = false, W.clear(), st.update((d) => { delete d.law; }), 0)"); // bài này tự điều khiển từng vụ
  expect(await G(page, "[L.enabled, W.enabled, W.busy, L.cases, L.judge('quan', 'park'), L.judge('player', 'park'), L.judge('hocsinh', 'jaywalk')]"))
    .toEqual([true, true, false, 0, { result: "warn", fine: 0 }, { result: "warn", fine: 0 }, { result: "school", fine: 0 }]);

  // --- giám đốc đậu xe hơi sai chỗ: xe đậu sát lề, có dấu báo lỗi; cảnh sát giao thông đi bộ tới ---
  expect(await G(page, "(t.set(3, H(10)), b.stageLaw('quan', 'park'))")).toBe(true);
  const a = await G(page, "W.state");
  expect([a.who, a.stage, a.car, a.actor, a.officer.id, a.label, a.markVisible]).toEqual(["quan", "notice", true, null, "csgt", "! Đậu xe sai chỗ", true]);
  expect(await G(page, "[b.stageLaw('taxi', 'park'), L.cases]"), "mỗi lúc một cảnh; vụ thứ hai được xử lý ngay, vẫn ghi sổ").toEqual([false, 1]);
  expect(await G(page, "(until('coming'), [W.state.stage, W.state.officer.anim])")).toEqual(["coming", "walk"]);
  expect(await G(page, "until('handling')")).toBe(true);
  const h = await G(page, "(w.centerOn(W.state.x, false), w.step(0.05), W.state)");
  expect([h.stage, h.result, h.label, h.officer.anim]).toEqual(["handling", "Nhắc nhở", "Nhắc nhở", "talk"]);
  expect(Math.abs(h.officer.x - h.x), "người xử lý đứng cạnh xe vi phạm").toBeLessThan(140);
  await expect(page.locator(".toast")).toContainText("Cảnh sát giao thông xử lý Anh Quân (Giám đốc công ty): Đậu xe sai chỗ. Nhắc nhở.");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "xu_ly_xe_hoi") });
  expect(await G(page, "(until(null), [W.busy, L.cases, L.log.map((c) => c.who + ':' + c.result)])")).toEqual([false, 2, ["taxi:warn", "quan:warn"]]);

  // --- cùng một luật cho mọi tầng lớp: lần 2 phạt, lần 3 phạt gấp đôi + lập biên bản ---
  for (const [who, kind, by, fine] of [["quan", "park", "csgt", 300_000], ["canbo", "park", "csgt", 300_000], ["dulich", "litter", "tratu", 100_000], ["hangxom", "noise", "congan", 150_000]] as const) {
    const r = await G(page, `(L.prior('${who}') ? 0 : run('${who}', '${kind}'), [run('${who}', '${kind}'), run('${who}', '${kind}')])`);
    expect([r[0].ok, r[0].officer, r[0].result, r[0].anim, r[0].near, r[0].gone], who + " lần 2").toEqual([true, by, `Phạt ${fine.toLocaleString("vi-VN")}đ`, "talk", true, true]);
    expect(r[1].result, who + " lần 3").toBe(`Phạt ${(fine * 2).toLocaleString("vi-VN")}đ, lập biên bản`);
    expect(r[0].car, who).toBe(kind === "park");
  }
  // học sinh: luôn nhắc nhở và báo về trường, không phạt tiền
  expect((await G(page, "[run('hocsinh', 'jaywalk'), run('hocsinh', 'jaywalk')]")).map((r: any) => [r.actor, r.result])).toEqual([["kh_hs1", "Nhắc nhở, báo về nhà trường"], ["kh_hs1", "Nhắc nhở, báo về nhà trường"]]);
  // hàng xóm có tên: cảnh diễn ra ngay chỗ Cô Ba đang đứng
  const cb = await G(page, "(() => { const c = w.life.get('coba'); W.clear(); b.stageLaw('coba', 'sidewalk'); const x = W.state; until(null); return [Math.abs(x.x - c.wx) < 2, x.car, x.actor, x.officer.id, x.label, L.log[L.log.length - 1]]; })()");
  expect(cb.slice(0, 5)).toEqual([true, false, null, "tratu", "! Lấn chiếm vỉa hè"]);
  expect([cb[5].who, cb[5].kind, cb[5].result, cb[5].fine]).toEqual(["coba", "sidewalk", "warn", 0]);
  expect(await G(page, "s.money"), "tiền của người chơi không đổi khi người khác bị phạt").toBe(1_000_000);

  // --- người chơi cũng vậy: nhắc nhở → phạt (trừ tiền, trừ uy tín) → phạt gấp đôi, không bao giờ âm tiền ---
  const me = await G(page, "(st.update((d) => { d.reputation = 10; }), [run('player', 'park').result, s.money, run('player', 'park').result, st.value.money, st.value.reputation, (st.update((d) => { d.money = 100000; }), run('player', 'sidewalk').result), st.value.money, st.value.reputation])");
  expect(me).toEqual(["Nhắc nhở", 1_000_000, "Phạt 300.000đ", 700_000, 9, "Phạt 100.000đ, lập biên bản", 0, 8]);
  // quá 14 ngày không tái phạm thì tính lại từ đầu
  expect(await G(page, "[L.prior('quan'), L.judge('quan', 'park').result, (t.set(18, H(10)), L.prior('quan')), L.judge('quan', 'park').result]")).toEqual([3, "double", 0, "warn"]);
  await G(page, "(t.set(3, H(11)), 0)");

  // --- Sổ trật tự khu phố: mở từ Khu hành chính phường; thấy đủ mọi tầng lớp, có cả mình ---
  await G(page, "(b.officesPanel.show(), 0)");
  const law = page.locator('[data-name="Offices"] [data-office="law"]');
  await law.scrollIntoViewIfNeeded();
  await law.tap();
  const p = page.locator('[data-name="Law"]');
  await expect(p).toBeVisible();
  const n = await G(page, "[L.cases, L.fines]");
  expect(n).toEqual([19, 300_000 * 3 * 2 + 100_000 * 3 + 150_000 * 3 + 300_000 + 100_000]);
  await expect(p.locator('[data-law="total"]')).toHaveText(`Đã xử lý 19 vụ · tiền phạt ${n[1].toLocaleString("vi-VN")}đ`);
  await expect(p.locator("[data-rule]")).toHaveCount(7);
  await expect(p.locator("[data-case]").first()).toContainText("Bạn");
  await expect(p.locator("[data-case]").first()).toHaveClass(/me/);
  await expect(p.locator("[data-case]").first()).toContainText("Lấn chiếm vỉa hè · Trật tự đô thị");
  await expect(p.locator('[data-person="quan"]')).toHaveText("Anh Quân (Giám đốc công ty)3 vụ · 3 vụ trong 14 ngày qua");
  for (const id of ["canbo", "dulich", "hangxom", "hocsinh", "coba", "taxi", "player"]) await expect(p.locator(`[data-person="${id}"]`)).toHaveCount(1);
  const card = (await p.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "sổ tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  expect(await p.locator(".law-case, .law-rule").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length), "dòng bị tràn ngang").toBe(0);
  await page.screenshot({ path: shot(info, "so_trat_tu") });
  await G(page, "(b.lawPanel.close(), 0)");

  // --- vụ tự phát: tới giờ thì có người / xe trên phố phạm lỗi; đủ tầng lớp, không bao giờ là người chơi; sau 21 giờ là lỗi gây ồn ---
  const auto = await G(page, `(() => { const out = []; st.update((d) => { delete d.law; }); for (const r of [0.05, 0.12, 0.3, 0.45, 0.6, 0.75, 0.9, 0.999]) { W.clear(); b.lawRng = () => r; b.lawNext = -1; t.set(4, H(9)); b.lawTick(H(9)); const at = b.lawNext; const early = W.busy; b.lawTick(Math.ceil(at) + 1); out.push([early, W.state && W.state.who, b.lawNext > at]); } W.clear(); b.lawRng = () => 0.05; b.lawNext = -1; t.set(4, H(21, 5)); b.lawTick(H(21, 5)); b.lawTick(Math.ceil(b.lawNext) + 1); const late = W.state && W.state.label; W.clear(); b.lawNext = -1; b.lawTick(H(23)); b.lawTick(H(23, 50)); return { out, late, night: W.busy }; })()`);
  expect(auto.out.every((x: any) => x[0] === false && typeof x[1] === "string" && x[1] !== "player" && x[2] === true)).toBe(true);
  expect(new Set(auto.out.map((x: any) => x[1])).size, "nhiều người khác nhau").toBeGreaterThanOrEqual(5);
  expect([auto.late, auto.night]).toEqual(["! Gây ồn sau 21 giờ", false]);
  expect(errors).toEqual([]);
});

test("Phase 32: chuyện giữa buổi, lựa chọn dẫn tới xử lý trên phố, tiền tip và giá nhập, lưu – tải", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, events: true });
  await newGame(page);
  const p = page.locator('[data-name="Event"]');
  const pick = async (i: number) => { const b = p.locator(`[data-choice="${i}"]`); await b.scrollIntoViewIfNeeded(); await b.tap(); await expect(p).toHaveAttribute("data-stage", "result"); };
  const done = async () => { const ok = p.locator('[data-ev="ok"]'); await ok.scrollIntoViewIfNeeded(); await ok.tap(); await expect(p).toBeHidden(); };
  const start = async (id: string) => { await G(page, `(E.start('${id}'), b.showEvent(0), 0)`); await expect(p).toBeVisible(); await expect(p).toHaveAttribute("data-event", id); await expect(p).toHaveAttribute("data-stage", "ask"); };
  await G(page, "(b.lawRng = () => 0.5, b.lawAuto = false, W.clear(), st.update((d) => { delete d.law; }), 0)"); // không cho vụ tự phát chen vào bài này

  // --- chuyện buổi sáng và chuyện giữa buổi tách riêng; tới giờ hẹn thì tự hiện ---
  const slots = await G(page, "(t.set(6, H(6)), t.forced = 'sunny', st.update((d) => { d.history = [{ day: 5, revenue: 0, tips: 0, cost: 0, profit: 0, cups: 20 }]; }), [E.eligible().filter((e) => e.slot === 'day').length, E.eligible(E.ctx(), 'day').map((e) => e.id).sort(), E.eligible(E.ctx(), 'day').every((e) => e.slot === 'day')])");
  expect(slots).toEqual([0, ["faint", "law-coba", "law-me", "tourists"], true]); // + "faint" (Phase 33)
  expect(await G(page, "(E.mark('boss-respect', true), E.eligible(E.ctx(), 'day').some((e) => e.id === 'law-quan'))")).toBe(true);
  // hẹn giờ: rng 0.99 → không có chuyện sáng; 0.1 → có chuyện giữa buổi lúc 9:48
  expect(await G(page, "(() => { const seq = [0.99, 0.1, 0.1]; let i = 0; E.rng = () => seq[Math.min(i++, seq.length - 1)]; const m = E.roll(6); return [m, s.events.dayAt, E.tick(H(9, 30)), E.pending]; })()")).toEqual([null, { day: 6, minute: 588 }, null, null]);
  await G(page, "(E.rng = () => 0.3, t.set(6, H(9, 47)), 0)"); // 0.3 rơi vào chuyện thứ hai trong danh sách (Cô Ba)
  await expect(p).toBeVisible({ timeout: 60_000 });
  await expect(p).toHaveAttribute("data-event", "law-coba");
  expect(await G(page, "[s.events.dayAt ?? null, s.minuteOfDay >= 588, E.tick(H(12))]")).toEqual([null, true, null]);

  // --- đứng nhìn: trật tự đô thị tới chỗ Cô Ba, xử lý như mọi người ---
  await pick(1);
  await expect(p.locator('[data-ev="result"]')).toContainText("lỗi nào thì xử lý theo lỗi đó");
  expect(await G(page, "[W.busy, W.state.who, W.state.officer.id, W.state.stage, L.cases]")).toEqual([true, "coba", "tratu", "notice", 0]);
  await done();
  expect(await G(page, "(until('handling'), w.centerOn(W.state.x, false), w.step(0.05), [W.state.result, L.log[0].who, L.log[0].kind, L.log[0].result])")).toEqual(["Nhắc nhở", "coba", "sidewalk", "warn"]);
  await expect(page.locator(".toast")).toContainText("Trật tự đô thị xử lý Cô Ba (Tiểu thương): Lấn chiếm vỉa hè. Nhắc nhở.");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "xu_ly_co_ba") });
  await G(page, "(until(null), 0)");

  // --- lỗi của chính mình: xin thông cảm cũng không được bỏ qua ---
  await start("law-me");
  await page.screenshot({ path: shot(info, "chuyen_xe_khach") });
  await pick(1);
  await done();
  expect(await G(page, "(until('handling'), [W.state.who, W.state.officer.id, W.state.result, L.log[1].who, L.log[1].result, s.money])")).toEqual(["player", "csgt", "Nhắc nhở", "player", "warn", 1_000_000]);
  await expect(page.locator(".toast")).toContainText("Cảnh sát giao thông xử lý quầy của bạn: Đậu xe sai chỗ. Nhắc nhở.");
  await G(page, "(until(null), 0)");
  // lần sau thì bị phạt như mọi người; còn nếu ra xếp xe thì không có vụ nào
  await start("law-me");
  await pick(1);
  await done();
  expect(await G(page, "(until('handling'), until(null), [L.log[2].result, L.log[2].fine, s.money, L.cases])")).toEqual(["fine", 300_000, 700_000, 3]);
  await start("law-me");
  await pick(0);
  await done();
  expect(await G(page, "[W.busy, L.cases]")).toEqual([false, 3]);

  // --- Chú Tư bị phạt → hôm sau nhờ "nói giúp"; từ chối xin xỏ, phụ chú làm cho đúng ---
  expect(await G(page, "[E.flag('chutu-fined'), run('chutu', 'sidewalk').result, E.flag('chutu-fined'), run('chutu', 'sidewalk').result, E.flag('chutu-fined'), E.eligible().some((e) => e.id === 'law-ask')]")).toEqual([false, "Nhắc nhở", false, "Phạt 200.000đ", true, true]);
  await start("law-ask");
  await pick(0);
  await expect(p.locator('[data-ev="result"]')).toContainText("làm đúng thì khỏi phải xin ai");
  await done();

  // --- hậu quả kéo dài mới: tiền tip và giá nhập ---
  await start("tourists");
  await pick(0);
  await expect(p.locator('[data-ev="notes"] li').first()).toHaveText("Khách du lịch truyền tai nhau quầy dễ mến: +50% tiền tip trong 2 ngày");
  await done();
  const price0 = await G(page, "[E.tipMul, E.rateMul, E.costMul, b.biz.price(g.PACKS ? g.PACKS[0].id : 'beans')]");
  expect(price0.slice(0, 3)).toEqual([1.5, 1, 1]);
  await start("bean-price");
  await pick(0);
  await expect(p.locator('[data-ev="notes"] li')).toHaveText(["Mối hàng tăng giá: giá nhập +12% trong 5 ngày"]);
  await done();
  const price1 = await G(page, "[E.costMul, b.biz.price('beans')]");
  expect(price1).toEqual([1.12, Math.round((price0[3] * 1.12) / 500) * 500]);
  await G(page, "(b.debt.enabled = true, b.debtPanel.show(), 0)");
  await expect(page.locator('[data-name="Debt"] [data-debt="mods"] li')).toHaveText(["Khách du lịch truyền tai nhau quầy dễ mến: +50% tiền tip, còn 2 ngày", "Mối hàng tăng giá: giá nhập +12%, còn 5 ngày"]);
  await G(page, "(b.debtPanel.close(), b.debt.enabled = false, 0)");
  expect(await G(page, "(st.update((d) => { d.events.mods = [1, 2, 3].map((i) => ({ id: 'x' + i, rate: 1, tip: 3, cost: 2, until: 99, note: 'n' })); }), [E.tipMul, E.costMul, (st.update((d) => { d.events.mods = [{ id: 'y', rate: 1, tip: 0.1, cost: 0.1, until: 99, note: 'n' }]; }), E.tipMul), E.costMul])")).toEqual([2, 1.3, 0.5, 0.8]);

  // --- đợt kiểm tra vỉa hè của người chơi cũng ghi vào cùng cuốn sổ; lưu – tải; dữ liệu hỏng được làm sạch ---
  expect(await G(page, "(L.note('player', 'sidewalk', 'fine', 200000), [L.cases, L.log[L.log.length - 1].who, s.money])")).toEqual([6, "player", 700_000]);
  await G(page, "(st.update((d) => { d.law.log.push({ who: 'khong-co', kind: 'park', result: 'warn', day: 1, minute: 1, fine: 0 }, { who: 'quan', kind: 'bay', result: 'warn', day: 1, minute: 1, fine: 0 }, { who: 'quan', kind: 'park', result: 'fine', day: 2, minute: 5000, fine: -5 }); d.law.fines = 'x'; d.events.dayAt = { day: 7, minute: 99999 }; }), b.saveNow(), 0)");
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  const after = await G(page, "[s.law.log.length, s.law.log[s.law.log.length - 1], s.law.cases, s.law.fines ?? null, s.events.dayAt, W.busy]");
  expect(after).toEqual([7, { day: 2, minute: 1439, who: "quan", kind: "park", result: "fine", fine: 0 }, 7, null, { day: 7, minute: 1439 }, false]);
  expect(errors).toEqual([]);
});

test("Phase 32: bản tiếng Anh, xoay ngang", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, events: true });
  await newGame(page);
  await G(page, "(b.lawAuto = false, W.clear(), run('quan', 'park'), run('player', 'park'), b.saveNow(), b.backToMenu())");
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
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  // chữ trên phố và thông báo đều bằng tiếng Anh
  expect(await G(page, "(b.lawAuto = false, W.clear(), b.stageLaw('quan', 'park'), W.state.label)")).toBe("! Parking in the wrong place");
  expect(await G(page, "(until('handling'), W.state.result)")).toBe("Fined 300.000đ");
  await expect(page.locator(".toast")).toContainText("Traffic police dealt with Mr. Quân (Company director): Parking in the wrong place. Fined 300.000đ.");
  await G(page, "(until(null), 0)");
  // sổ trật tự: xoay ngang vẫn gọn, không còn chữ Việt
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: Math.max(vp.width, vp.height), height: Math.min(vp.width, vp.height) });
  await page.waitForTimeout(500);
  await G(page, "(b.lawPanel.show(), 0)");
  const p = page.locator('[data-name="Law"]');
  await expect(p).toBeVisible();
  await expect(p.locator(".head")).toContainText("Neighbourhood order book");
  await expect(p.locator('[data-law="total"]')).toHaveText("3 cases handled · fines 300.000đ");
  await expect(p.locator('[data-person="quan"]')).toHaveText("Mr. Quân (Company director)2 cases · 2 in the past 14 days");
  const card = (await p.locator(".card").boundingBox())!, now = page.viewportSize()!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "sổ tràn dọc khi xoay ngang").toBeLessThanOrEqual(now.height + 0.5);
  const text = await p.evaluate((e) => e.textContent ?? "");
  expect(text.replace(/Quân|[0-9.]+đ/g, "").match(/[ăâêôơưđạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúý][^.]{0,24}/gi) ?? [], "còn chữ chưa dịch").toEqual([]);
  await page.screenshot({ path: shot(info, "so_trat_tu_en") });
  // mọi tên lỗi, tên người, tầng lớp, lời kết đều có bản dịch
  const left: string[] = await page.evaluate(() => { const g = (window as any).__gpv, out: string[] = []; const L = g.lawData; for (const v of L) { const e = g.tr(v); if (e === v && /[À-ỹ]/.test(v)) out.push(v); } return out; });
  expect(left, "còn chữ chưa dịch").toEqual([]);
  expect(errors).toEqual([]);
});

test("Phase 32: mặc định tắt cho test cũ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);
  expect(await G(page, "[L.enabled, W.enabled, b.stageLaw('quan', 'park'), W.busy, (b.lawTick(H(9)), b.lawTick(H(15)), W.busy), L.handle('quan', 'park'), s.law ?? null, E.tick(H(12)), E.tipMul, E.costMul]")).toEqual([false, false, false, false, false, null, null, null, 1, 1]);
  await G(page, "(b.officesPanel.show(), 0)");
  await expect(page.locator('[data-name="Offices"]')).toBeVisible();
  await expect(page.locator('[data-name="Offices"] [data-office="law"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
