import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 18 — Tuần tra, kiểm tra & giao thông.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, P = b.papers, I = b.inspections, T = w.traffic, R = w.patrol, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m; const of = (id) => R.snapshot().find((o) => o.id === id); return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
/** Chờ khung hội thoại mở, trả về người nói + câu đầu; rồi đi hết hội thoại. */
async function talkThrough(page: Page) {
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 30_000 });
  await G(page, "g.dialogue.advance()");
  const first = await G(page, "g.dialogue.state");
  const texts: string[] = [first.text];
  for (let i = 0; i < 40; i++) {
    const d = await G(page, "g.dialogue.state");
    if (!d.open) break;
    if (!texts.includes(d.text)) texts.push(d.text);
    if (d.typing) await G(page, "g.dialogue.advance()");
    else if (d.choices.length) await G(page, "g.dialogue.choose(0)");
    else await G(page, "g.dialogue.advance()");
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(200);
  return { speaker: first.speaker as string, texts };
}
/** Chạy một lượt kiểm tra (không qua nhân vật đi bộ) và đi hết hội thoại. */
async function inspect(page: Page, kind: string) {
  await G(page, `(window.__out = null, b.inspect("${kind}").then((o) => { window.__out = o; }), 0)`);
  const talk = await talkThrough(page);
  await page.waitForFunction(() => (window as any).__out !== null);
  return { out: await page.evaluate(() => (window as any).__out), ...talk };
}

test("Phase 18: kiểm tra vỉa hè và an toàn thực phẩm — nhắc trước, phạt sau, đạt thì cộng uy tín", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await newGame(page);

  // --- quầy không bày thêm gì ra vỉa hè → không cần giấy phép ---
  let r = await inspect(page, "sidewalk");
  expect([r.out.result, r.out.fine, r.out.reputation, r.speaker]).toEqual(["clean", 0, 0, "Trật tự đô thị"]);
  await expect(page.locator(".dlg-portrait")).toHaveAttribute("src", /portrait_tratu\.png/);
  expect(await G(page, "[P.data.checks, s.money, s.reputation]")).toEqual([1, 1_000_000, 0]);

  // --- bày bàn ghế mà chưa có giấy phép: lần đầu nhắc nhở, lần sau phạt 150.000đ và −3 uy tín ---
  await G(page, "(b.decor.grant('pot_small'), b.decor.place('pot_small', { x: 1020, y: 1545 }), st.update({ reputation: 10 }))");
  expect(await G(page, "[I.usingSidewalk, I.preview('sidewalk').result]")).toEqual([true, "warn"]);
  r = await inspect(page, "sidewalk");
  expect([r.out.result, r.out.fine, r.out.missing]).toEqual(["warn", 0, ["Giấy phép sử dụng tạm thời vỉa hè còn hạn"]]);
  expect(r.texts.join(" ")).toContain("nhắc nhở");
  expect(await G(page, "[P.data.warn.sidewalk, s.money, s.reputation]")).toEqual([1, 1_000_000, 10]);
  await expect(page.locator(".toast")).toContainText("Bị nhắc nhở");
  r = await inspect(page, "sidewalk");
  expect([r.out.result, r.out.fine, r.out.reputation]).toEqual(["fine", 150_000, -3]);
  expect(r.texts.join(" ")).toContain("lập biên bản xử phạt 150.000đ");
  expect(await G(page, "[P.data.warn.sidewalk, s.money, s.reputation, P.data.fines]")).toEqual([2, 850_000, 7, 150_000]);
  await page.screenshot({ path: shot(info, "fine_toast") });
  // tiền không đủ thì chỉ trừ tới 0, uy tín không âm
  await G(page, "st.update({ money: 50_000, reputation: 1 })");
  r = await inspect(page, "sidewalk");
  expect([r.out.fine, await G(page, "s.money"), await G(page, "s.reputation")]).toEqual([50_000, 0, 0]);

  // --- có giấy phép còn hạn: đạt, xoá nhắc nhở cũ, +1 uy tín (mỗi ngày một lần) ---
  await G(page, "(st.update({ money: 1_000_000, reputation: 10 }), t.set(1, H(8)), P.apply('sidewalk'))");
  r = await inspect(page, "sidewalk");
  expect([r.out.result, r.out.reputation]).toEqual(["ok", 1]);
  expect(r.texts.join(" ")).toContain("Giấy phép còn hạn tới hết Ngày 7");
  expect(await G(page, "[P.data.warn.sidewalk, s.reputation, P.data.lastOk.sidewalk]")).toEqual([0, 11, 1]);
  r = await inspect(page, "sidewalk");
  expect([r.out.result, r.out.reputation, await G(page, "s.reputation")]).toEqual(["ok", 0, 11]);

  // --- an toàn thực phẩm: thiếu cả hai giấy → nhắc; vẫn thiếu → phạt 300.000đ, −5; đủ → +3 ---
  r = await inspect(page, "food");
  expect([r.out.result, r.out.missing, r.speaker]).toEqual(["warn", ["Giấy khám sức khoẻ còn hạn", "Cam kết an toàn thực phẩm"], "Cán bộ y tế phường"]);
  await expect(page.locator(".dlg-portrait")).toHaveAttribute("src", /portrait_yte\.png/);
  const m0 = await G(page, "s.money");
  r = await inspect(page, "food");
  expect([r.out.result, r.out.fine, r.out.reputation]).toEqual(["fine", 300_000, -5]);
  expect(await G(page, "[s.money, s.reputation]")).toEqual([m0 - 300_000, 6]);
  await G(page, "(P.apply('health'), P.passQuiz(P.quiz().map((q) => q.answer)))");
  r = await inspect(page, "food");
  expect([r.out.result, r.out.reputation, await G(page, "P.data.warn.food")]).toEqual(["ok", 3, 0]);
  expect(r.texts.join(" ")).toContain("Quầy đạt yêu cầu");

  // --- thẻ Giấy tờ có mục Kiểm tra & nhắc nhở ---
  await page.locator('[data-action="inventory"]').tap();
  const bag = page.locator('[data-name="Bag"]');
  await bag.locator('[data-tab="papers"]').tap();
  const checks = await G(page, "P.data.checks");
  await expect(bag.locator('[data-paper="checks"]')).toContainText(`Đã được kiểm tra ${checks} lần`);
  await expect(bag.locator('[data-paper="checks"]')).toContainText("500.000đ"); // 150k + 50k + 300k
  await expect(bag.locator('[data-paper="checks"]')).toContainText("Chấp hành tốt");
  const vp = page.viewportSize()!;
  const card = (await bag.locator(".card").boundingBox())!;
  expect(card.y + card.height).toBeLessThanOrEqual(vp.height + 0.5);
  await bag.locator('[data-panel="close"]').tap();

  // --- nợ thuế để sang tuần sau: +10% và −3 uy tín ---
  await G(page, "(P.grantAll(), st.update((d) => { d.reputation = 20; d.papers.tax = { week: 0, amount: 100_000, paid: false }; d.history = [{ day: 14, revenue: 0, tips: 0, cost: 0, profit: 0, cups: 0 }]; }), t.set(15, H(6)))");
  const notes: string[] = await G(page, "P.onNewDay(15)");
  expect(notes.join("|")).toContain("Nợ thuế quá hạn: uy tín −3");
  expect(await G(page, "[P.taxOwed, s.reputation]")).toEqual([110_000, 17]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 18: xe cộ trên đường, xe buýt theo giờ, cảnh sát giao thông, tuần tra tới đúng giờ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, traffic: true, patrol: true });
  await newGame(page);
  const W = await G(page, "w.camera.worldWidth");

  // --- mật độ xe: cao điểm > giữa ngày > đêm; mưa to vắng hơn ---
  const rate = (h: number, k: string) => page.evaluate(([hh, kk]) => (window as any).__gpv.trafficRate((hh as number) * 60, kk), [h, k]);
  const [rush, noon, night, rain] = [await rate(8, "sunny"), await rate(12, "sunny"), await rate(2, "sunny"), await rate(8, "heavyRain")];
  expect(rush).toBeGreaterThan(noon);
  expect(noon).toBeGreaterThan(night);
  expect(rain).toBeLessThan(rush);

  // --- giờ cao điểm: có xe trên cả hai làn, đúng chiều, không chồng lên nhau ---
  const lanes = await G(page, `(t.forced = "sunny", t.set(1, H(7, 30)), (() => { let worst = Infinity, both = [false, false], wrong = 0, n = 0;
    for (let i = 0; i < 160; i++) { w.step(0.25); const v = T.snapshot(); n = Math.max(n, v.length);
      for (const a of v) { if (a.y === 2000) both[0] = true; else if (a.y === 2140) both[1] = true; else wrong++; if ((a.y === 2000) !== (a.dir === -1)) wrong++;
        for (const c of v) if (c !== a && c.y === a.y && c.x > a.x) worst = Math.min(worst, c.x - a.x - (a.len + c.len) / 2); } }
    return { worst, both, wrong, n }; })())`);
  expect(lanes.both).toEqual([true, true]);
  expect(lanes.wrong).toBe(0);
  expect(lanes.n).toBeGreaterThanOrEqual(3);
  expect(lanes.worst, "Hai xe cùng làn chồng lên nhau").toBeGreaterThan(0);
  await G(page, "w.centerOn(2700, false)");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "traffic") });

  // --- xe buýt tuyến 08: tới đầu giờ, dừng ở trạm rồi đi tiếp ---
  await G(page, "(T.clear(), t.set(1, H(8, 58)), w.step(0.3))");
  const bus = await G(page, `(() => { let seen = false, stopped = null; const b0 = T.buses;
    for (let i = 0; i < 400; i++) { w.step(0.25); const bus = T.snapshot().find((v) => v.id === "bus"); if (bus) { seen = true; if (bus.waiting && stopped === null) stopped = bus.x; } else if (seen) break; }
    return { seen, stopped, arrived: T.buses - b0, gone: !T.snapshot().some((v) => v.id === "bus"), minute: s.minuteOfDay }; })()`);
  expect(bus.seen).toBe(true);
  expect(Math.abs(bus.stopped - 2890), "Xe buýt không dừng đúng trạm").toBeLessThan(30);
  expect([bus.arrived, bus.gone]).toEqual([1, true]);
  expect(bus.minute).toBeGreaterThanOrEqual(9 * 60);

  // --- cảnh sát giao thông: nhảy tới 07:00 → đứng sẵn ở chốt; hết ca 08:30 thì rời đi; 16:30 tự ra chốt ---
  expect(await G(page, "(t.set(1, H(12)), w.step(0.3), R.snapshot().every((o) => o.mode === 'away' && !o.visible))")).toBe(true);
  expect(await G(page, "(t.set(1, H(7)), w.step(0.3), [of('csgt').mode, of('csgt').visible, Math.round(of('csgt').x), Math.round(of('csgt').y)])")).toEqual(["post", true, 2560, 1768]);
  const anims: string[] = await G(page, "(() => { const a = new Set(); for (let i = 0; i < 40; i++) { w.step(0.25); a.add(of('csgt').anim); } return [...a].sort(); })()");
  expect(anims).toEqual(["idle", "wave"]);
  expect(await G(page, "(t.set(1, H(8, 29)), w.step(0.3), w.step(2), of('csgt').mode)")).toBe("leave");
  expect(await G(page, "(w.step(14), [of('csgt').mode, of('csgt').visible])")).toEqual(["away", false]);
  expect(await G(page, "(t.set(1, H(16, 29)), w.step(0.3), w.step(2), of('csgt').mode)")).toBe("toPost");
  expect(await G(page, "(w.step(12), [of('csgt').mode, Math.round(of('csgt').x)])")).toEqual(["post", 2560]);

  // --- công an phường đi tuần 09:00: vào từ đầu phố, dừng trước quầy rồi đi hết phố ---
  await G(page, "(T.enabled = false, t.set(1, H(8, 59)), w.step(0.3), w.step(2))");
  expect(await G(page, "[of('congan').mode, of('congan').visible]")).toEqual(["pass", true]);
  const pass = await G(page, `(() => { let paused = false, maxX = -1e9; for (let i = 0; i < 400 && of("congan").mode !== "away"; i++) { w.step(0.25); const o = of("congan"); if (o.mode === "pause") paused = true; maxX = Math.max(maxX, o.x); } return { paused, maxX, mode: of("congan").mode }; })()`);
  expect([pass.paused, pass.mode]).toEqual([true, "away"]);
  expect(pass.maxX).toBeGreaterThan(W);

  // --- trật tự đô thị 10:00: đi tới trước quầy, kiểm tra (đang bày bàn ghế, chưa có giấy phép → nhắc nhở), xong thì rời đi ---
  await G(page, "(b.decor.grant('pot_small'), b.decor.place('pot_small', { x: 1020, y: 1545 }), b.showStall(), t.set(1, H(9, 59)), w.step(0.3), w.step(2))");
  expect(await G(page, "of('tratu').mode")).toBe("toStall");
  await G(page, "(() => { for (let i = 0; i < 200 && of('tratu').mode !== 'inspect'; i++) w.step(0.25); })()");
  expect(await G(page, "[of('tratu').mode, Math.round(of('tratu').x), Math.round(of('tratu').y)]")).toEqual(["inspect", 1640, 1724]);
  await G(page, "w.centerHome()");
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 30_000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "inspection") });
  const talk = await talkThrough(page);
  expect(talk.speaker).toBe("Trật tự đô thị");
  await page.waitForFunction(() => (window as any).__gpv.world.patrol.snapshot().find((o: any) => o.id === "tratu").mode !== "inspect", null, { timeout: 20_000 });
  expect(await G(page, "[of('tratu').mode, P.data.warn.sidewalk]")).toEqual(["leave", 1]);
  expect(await G(page, "(() => { for (let i = 0; i < 300 && of('tratu').mode !== 'away'; i++) w.step(0.25); return of('tratu').mode; })()")).toBe("away");

  // --- y tế phường: chỉ tới vào Ngày 3, 8, 13… lúc 14:00 ---
  expect(await G(page, "(t.set(2, H(13, 59)), w.step(0.3), w.step(2), of('yte').mode)")).toBe("away");
  expect(await G(page, "(t.set(3, H(13, 59)), w.step(0.3), w.step(2), of('yte').mode)")).toBe("toStall");
  await G(page, "(() => { for (let i = 0; i < 200 && of('yte').mode !== 'inspect'; i++) w.step(0.25); })()");
  const talk2 = await talkThrough(page);
  expect(talk2.speaker).toBe("Cán bộ y tế phường");
  await page.waitForFunction(() => (window as any).__gpv.world.patrol.snapshot().find((o: any) => o.id === "yte").mode !== "inspect", null, { timeout: 20_000 });
  expect(await G(page, "P.data.warn.food")).toBe(1);

  // --- tắt: dọn sạch xe và người tuần tra ---
  await G(page, "(T.enabled = true, w.step(3), T.enabled = false, R.enabled = false, w.step(0.5), t.set(3, H(15)), w.step(0.5))");
  expect(await G(page, "[T.snapshot().length, R.snapshot().every((o) => !o.visible)]")).toEqual([0, true]);
  expect(errors, errors.join("\n")).toEqual([]);
});
