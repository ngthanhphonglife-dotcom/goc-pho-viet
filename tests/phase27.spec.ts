import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 27 — Hiệu năng & phát hành: đo khung hình, tự chỉnh chất lượng, đo hiệu năng trong Cài đặt, thử tải nặng; hiệu ứng mưa và lá ở các khu.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, V = g.vfx, P = g.perf, set = b.settings, cs = w.customers, D = b.decor, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
/** Nạp n khung hình giả, mỗi khung dt mili-giây. */
/** Nạp n khung hình giả (mỗi khung dt mili-giây) rồi tính ngay trong cùng một lượt, để khung hình thật không chen vào. */
const fed = (n: number, dt: number, expr: string) => `(() => { P.reset(); for (let i = 0; i < ${n}; i++) P.frame(${dt}, 2, 5); return ${expr}; })()`;

test("Phase 27: đo khung hình, tự hạ chất lượng khi giật, ô số khung hình, đo hiệu năng trong Cài đặt", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await newGame(page);

  // --- bộ đo: trung bình, lúc chậm nhất, lần khựng không làm lệch trung bình ---
  const m = await G(page, `(() => { const Q = new g.perfTools.Perf(); for (let i = 0; i < 200; i++) Q.frame(1000 / 60, 2, 5); const a = Q.stats;
    for (let i = 0; i < 10; i++) Q.frame(50); Q.frame(900); Q.frame(0); Q.frame(-5); Q.frame(NaN); const b2 = Q.stats;
    Q.reset(); for (let i = 0; i < 1000; i++) Q.frame(20); return { a, b: b2, keep: Q.stats.samples }; })()`);
  expect([m.a.fps, m.a.low, m.a.samples, m.a.hitches, m.a.updateMs, m.a.renderMs]).toEqual([60, 60, 200, 0, 2, 5]);
  expect([m.b.samples, m.b.hitches, m.b.worstMs]).toEqual([210, 1, 50]);
  expect(m.b.fps).toBeGreaterThan(54);
  expect(m.b.low).toBeLessThan(25);            // 5% khung chậm nhất là các khung 50 ms
  expect(m.keep, "chỉ giữ số liệu gần đây").toBe(360);
  // bộ đo của game đang nhận khung hình thật
  await page.waitForTimeout(1500);
  expect((await G(page, "P.stats")).samples + (await G(page, "P.stats")).hitches).toBeGreaterThan(0);
  // lời khuyên theo kết quả đo
  const adv = await G(page, `(() => { const A = g.perfTools.advise, m = (fps, low) => ({ fps, low, frameMs: 0, updateMs: 0, renderMs: 0, worstMs: 0, samples: 300, hitches: 0 });
    return [A(m(59, 50), "high", 60), A(m(47, 30), "high", 60), A(m(47, 30), "low", 60), A(m(22, 12), "high", 60), A(m(29, 25), "med", 30)].map((x) => [x.verdict, x.quality, x.fps]); })()`);
  expect(adv).toEqual([["good", "high", 60], ["ok", "med", 60], ["ok", "low", 60], ["slow", "low", 30], ["good", "med", 30]]);
  expect(await G(page, "[g.perfTools.slowBelow(60), g.perfTools.slowBelow(30), g.perfTools.lowerQuality('high'), g.perfTools.lowerQuality('med'), g.perfTools.lowerQuality('low')]")).toEqual([42, 21, "med", "low", null]);

  // --- tự chỉnh: giật (25 khung hình) → hạ một bậc, báo cho người chơi; có khoảng nghỉ trước lần hạ tiếp ---
  expect(await G(page, "[set.value.autoQuality, set.value.quality, set.value.fps, set.value.showFps]"), "0.101.64: mặc định mát máy").toEqual([true, "med", 30, false]);
  await G(page, "(set.set({ quality: 'high', fps: 60 }), w.setQuality('high'), 0)");
  expect(await G(page, fed(60, 40, "b.autoQualityCheck()")), "chưa đủ số liệu thì chưa đổi").toBeNull();
  expect(await G(page, fed(120, 40, "[b.autoQualityCheck(), set.value.quality, w.graphics.quality]"))).toEqual(["med", "med", "med"]);
  await expect(page.locator(".toast")).toContainText("đã hạ chất lượng hình một bậc");
  expect(await G(page, fed(120, 40, "[b.autoQualityCheck(), set.value.quality]")), "đang trong khoảng nghỉ").toEqual([null, "med"]);
  expect(await G(page, fed(120, 40, "(b.perfCool = 0, [b.autoQualityCheck(), set.value.quality])"))).toEqual(["low", "low"]);
  await G(page, "(b.perfCool = 0, 0)");
  // Phase 61: đã thấp nhất mà vẫn giật → 30 khung hình, rồi chế độ nhẹ, rồi mới thôi
  expect(await G(page, fed(120, 40, "[b.autoQualityCheck(), set.value.quality, set.value.fps, set.value.lite]")), "thấp nhất → 30 khung hình").toEqual(["low", "low", 30, false]);
  await G(page, "(b.perfCool = 0, 0)");
  expect(await G(page, fed(120, 60, "[b.autoQualityCheck(), set.value.fps, set.value.lite, w.lite]")), "30 khung hình vẫn giật → chế độ nhẹ").toEqual(["low", 30, true, true]);
  await G(page, "(b.perfCool = 0, 0)");
  expect(await G(page, fed(120, 60, "[b.autoQualityCheck(), set.value.quality]")), "đã nhẹ nhất thì thôi").toEqual([null, "low"]);
  await G(page, "(set.set({ fps: 60, lite: false }), 0)");
  // chạy mượt thì không đụng tới; khoá 30 khung hình thì 25 khung hình vẫn coi là ổn; tắt tự chỉnh thì không hạ
  await G(page, "(set.set({ quality: 'high' }), b.perfCool = 0, 0)");
  expect(await G(page, fed(200, 17, "[b.autoQualityCheck(), set.value.quality]"))).toEqual([null, "high"]);
  await G(page, "(set.set({ fps: 30 }), 0)");
  expect(await G(page, fed(200, 40, "[b.autoQualityCheck(), set.value.quality]"))).toEqual([null, "high"]);
  await G(page, "(set.set({ fps: 60, autoQuality: false }), 0)");
  expect(await G(page, fed(200, 40, "[b.autoQualityCheck(), set.value.quality]"))).toEqual([null, "high"]);
  await G(page, "(set.set({ autoQuality: true }), 0)");

  // --- Cài đặt: công tắc mới; tự bấm chọn mức hình thì tắt tự chỉnh; ô số khung hình ---
  await page.locator('[data-name="SettingsButton"]').tap();
  const panel = page.locator('[data-name="SettingsPanel"]');
  await expect(panel).toBeVisible();
  for (const sel of ['[data-setting="autoQuality"]', '[data-setting="showFps"]', '[data-panel="benchmark"]']) await expect(panel.locator(sel)).toHaveCount(1);
  expect(await panel.locator('[data-setting="autoQuality"]').isChecked()).toBe(true);
  const med = panel.locator('[data-quality="med"]');
  await med.scrollIntoViewIfNeeded();
  await med.tap();
  expect(await G(page, "[set.value.quality, set.value.autoQuality]")).toEqual(["med", false]);
  expect(await panel.locator('[data-setting="autoQuality"]').isChecked()).toBe(false);
  const badge = page.locator('[data-name="FpsBadge"]');
  await expect(badge).toBeHidden();
  const fpsSw = panel.locator('[data-setting="showFps"]');
  await fpsSw.scrollIntoViewIfNeeded();
  await fpsSw.tap();
  await expect(badge).toBeVisible({ timeout: 5000 });
  await expect(badge).toHaveText(/^\d+ FPS · [\d.]+ ms$/);
  const over = await panel.locator(".set-row").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(over, "Dòng cài đặt bị tràn ngang").toBe(0);
  await page.screenshot({ path: shot(info, "cai_dat_hieu_nang") });
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem("gpv.settings")!))).toMatchObject({ quality: "med", autoQuality: false, showFps: true });

  // --- Đo hiệu năng: chạy vài giây rồi hiện kết quả + lời khuyên; áp dụng được ---
  const bench = panel.locator('[data-panel="benchmark"]');
  await bench.scrollIntoViewIfNeeded();
  await bench.tap();
  await expect(panel).toBeHidden();
  const perf = page.locator('[data-name="Perf"]');
  await expect(perf).toBeVisible({ timeout: 40_000 });
  for (const k of ["verdict", "advice", "low", "update", "render", "hitches", "now", "device", "canvas"]) await expect(perf.locator(`[data-perf="${k}"]`)).toHaveCount(1);
  await expect(perf.locator('[data-perf="now"]')).toContainText("Hình Vừa · 60 khung hình");
  const vp = page.viewportSize()!;
  await expect(perf.locator('[data-perf="device"]')).toContainText(`${vp.width}×${vp.height}`);
  const card = (await perf.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Bảng kết quả tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  await page.screenshot({ path: shot(info, "do_hieu_nang") });
  // máy kiểm thử vẽ rất chậm → lời khuyên là hạ xuống; bấm áp dụng thì cài đặt đổi theo đúng lời khuyên
  const verdict = await perf.locator('[data-perf="verdict"]').getAttribute("class");
  const apply = perf.locator('[data-panel="apply"]');
  if (await apply.count()) {
    const want = (await apply.innerText()).trim();
    await apply.tap();
    const now = await G(page, "[set.value.quality, set.value.fps, set.value.autoQuality]");
    expect(now[2]).toBe(false);
    expect(want).toContain(`${now[1]} khung hình`);
    expect(verdict).toMatch(/ok|slow/);
  } else {
    expect(verdict).toContain("good");
    await perf.locator('[data-panel="close"]').tap();
  }
  await expect(perf).toBeHidden();
  // tắt ô số khung hình
  await G(page, "(set.set({ showFps: false }), 0)");
  await expect(badge).toBeHidden({ timeout: 5000 });

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 27: tải nặng — phố đông, mưa to, hiệu ứng dày vẫn trong giới hạn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true, crowd: true, traffic: true, patrol: true, zones: true, seasons: true });
  await newGame(page);
  // mở hết các khu, quầy tối đa, 12 món trang trí, mưa to lúc 18:00, hàng chờ đầy
  await G(page, `(() => {
    st.update((d) => { d.reputation = 300; d.repLevel = 5; d.money = 50_000_000; d.upgrades = { canopy: 3, machine: 3, menu: 3, seats: 3 }; });
    b.papers.grantAll(); b.applyZones(); b.showStall();
    const ids = ['lantern_stand', 'light_pole', 'bike_flower', 'bench_wood'];
    for (let i = 0; i < 12; i++) { D.grant(ids[i % 4]); D.place(ids[i % 4], { x: 300 + i * 230, y: 1500 + (i % 3) * 110 }); }
    b.showDecor();
    t.forced = 'heavyRain'; t.set(1, H(18));
    for (let i = 0; i < 6; i++) { const c = cs.spawn(); if (c) c.patience = c.max = 99999; }
  })()`);
  await page.waitForFunction(() => (window as any).__gpv.world.chunksLoaded.length >= 5, null, { timeout: 60_000 });
  // chạy 60 giây game, đo thời gian tính của mỗi nhịp (30 nhịp một giây)
  const run = await page.evaluate(async () => {
    const g = (window as any).__gpv, w = g.world, V = g.vfx, cs = w.customers;
    const tex = () => w.app.renderer.texture.managedTextures.length;
    const heap = () => (performance as any).memory?.usedJSHeapSize ?? 0;
    const perSec: number[] = []; let maxV = 0, maxCs = 0, maxVeh = 0, maxAgents = 0;
    let tex10 = 0, heap10 = 0;
    for (let sec = 0; sec < 60; sec++) {
      V.emit("spark", w.player.home.x, w.player.home.y - 300, 12); V.emit("heart", w.player.home.x, w.player.home.y - 300, 3);
      while (cs.queue.length < 6) { const c = cs.spawn(); if (!c) break; c.patience = c.max = 99999; }
      const t0 = performance.now();
      w.step(1);
      perSec.push(performance.now() - t0);
      maxV = Math.max(maxV, V.stats.total); maxCs = Math.max(maxCs, cs.list.length); maxVeh = Math.max(maxVeh, w.traffic.vehicles.length); maxAgents = Math.max(maxAgents, w.life.agents.length + w.life.crowd.length);
      if (sec === 39) { tex10 = tex(); heap10 = heap(); }
      if (sec % 10 === 9) await new Promise((r) => setTimeout(r, 30));
    }
    const sorted = [...perSec].sort((a, b) => a - b);
    return { avgTick: perSec.reduce((a, b) => a + b, 0) / perSec.length / 30, p95Tick: sorted[Math.floor(sorted.length * 0.95)] / 30, maxV, maxCs, maxVeh, maxAgents, tex10, tex60: tex(), heap10, heap60: heap(), v: V.stats, rainLevel: w.atmo.rain };
  });
  info.annotations.push({ type: "stress", description: JSON.stringify(run) });
  console.log("STRESS " + info.project.name + " " + JSON.stringify(run));
  expect(run.rainLevel).toBeGreaterThan(0.9);
  expect(run.maxV, "số hạt hiệu ứng luôn trong giới hạn").toBeLessThanOrEqual(60);
  expect(run.maxCs, "khách: hàng chờ 6 + vài người đang rời đi").toBeLessThanOrEqual(12);
  expect(run.maxVeh, "xe trên cả con phố dài").toBeLessThanOrEqual(24);
  expect(run.maxAgents).toBeLessThanOrEqual(40);
  // phần tính toán của một nhịp phải nhỏ hơn nhiều so với 16,7 ms của một khung hình 60 FPS (máy kiểm thử chậm hơn điện thoại)
  expect(run.avgTick, "tính toán trung bình mỗi nhịp (ms)").toBeLessThan(6);
  expect(run.p95Tick, "nhịp chậm (ms)").toBeLessThan(12);
  // không rò hình (texture) và bộ nhớ khi chạy lâu
  // (hình xe, hình khách được nạp dần: mỗi kiểu xe chỉ nạp một lần, gồm thân + bánh, nên xe hiếm xuất hiện muộn
  //  vẫn thêm vài hình; đã kiểm 240 giây: giây 120→240 chỉ thêm 4 hình = nạp dần có giới hạn, không rò)
  expect(run.tex60 - run.tex10, "số hình trong bộ nhớ đồ hoạ không được tăng dần").toBeLessThanOrEqual(40);   // 0.101.64: 24 → 40, hình xe hiếm nạp dần nên dao động theo lần chạy (đo lại 240 giây không rò)
  expect(run.tex60, "tổng số hình trong bộ nhớ đồ hoạ").toBeLessThan(600);
  if (run.heap10) expect((run.heap60 - run.heap10) / 1e6, "bộ nhớ tăng trong 20 giây cuối (MB)").toBeLessThan(40);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "tai_nang_mua_to") });

  // --- hiệu ứng mưa: vòng nước loang, nước nhỏ giọt ở mái che, xe chạy bắn nước; tạnh mưa thì hết ---
  expect(run.v.ripple, "phải có vòng nước loang").toBeGreaterThan(0);
  const wet = await G(page, `(() => { let drip = 0, spray = 0; for (let i = 0; i < 300; i++) { if (i % 30 === 0 && w.traffic.vehicles.length < 4) w.traffic.spawn(); w.step(0.1); drip = Math.max(drip, V.stats.drip); spray = Math.max(spray, V.stats.spray); } return { drip, spray, veh: w.traffic.vehicles.length }; })()`);
  expect(wet.drip, "nước nhỏ giọt ở mép mái che").toBeGreaterThan(0);
  expect(wet.spray, "xe chạy làm nước bắn lên").toBeGreaterThan(0);
  await G(page, "(() => { t.forced = 'sunny'; t.set(1, H(10)); for (let i = 0; i < 600; i++) w.step(0.1); })()");
  const dry = await G(page, "V.stats");
  expect([dry.rain, dry.ripple, dry.drip, dry.spray]).toEqual([0, 0, 0, 0]);

  // --- lá rơi ở khu mới: đưa camera sang công viên thì có lá ở đó ---
  await G(page, "(() => { V.clear(); w.centerOn(6000, false); for (let i = 0; i < 400; i++) w.step(0.1); })()");
  const leaves = await G(page, "(() => { const xs = V['list'].filter((p) => p.k === 'leaf').map((p) => Math.round(p.x)); return { n: xs.length, min: Math.min(...xs), max: Math.max(...xs), view: V.view }; })()");
  expect(leaves.n, "công viên phải có lá rơi").toBeGreaterThan(0);
  expect(leaves.min).toBeGreaterThan(leaves.view.x0 - 600);
  expect(leaves.max).toBeLessThan(leaves.view.x1 + 900);

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 27: mẹo lần đầu ở Lịch mùa và Nhật ký hàng xóm", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, seasons: true });
  await newGame(page);
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
  // chọn "Bỏ qua hướng dẫn" ngay trong lời Chú Tư
  await page.evaluate(async () => { const d = (window as any).__gpv.dialogue; for (let i = 0; i < 60 && d.state.open; i++) { const s = d.state; if (s.typing) d.advance(); else if (s.choices.length) d.choose(1); else d.advance(); await new Promise((r) => setTimeout(r, 30)); } });
  expect(await G(page, "[g.tutorial.step, g.tutorial.skipped]")).toEqual(["done", true]);
  await page.waitForTimeout(600);
  await page.locator('[data-name="CalendarPanel"]').tap();
  const season = page.locator('[data-name="Season"]');
  await expect(season).toBeVisible();
  await expect(season.locator(".tip")).toContainText("Mỗi mùa 7 ngày, có món riêng");
  const vp = page.viewportSize()!, card = (await season.locator(".card").boundingBox())!;
  expect(card.y + card.height, "Bảng Lịch mùa có mẹo tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  await season.locator(".tip-ok").tap();
  await season.locator(".btn.x").tap();
  await expect(season).toBeHidden();
  await G(page, "(b.journalPanel.show(), 0)");
  const journal = page.locator('[data-name="Journal"]');
  await expect(journal).toBeVisible();
  await expect(journal.locator(".tip")).toContainText("Nói chuyện, tặng nước để thêm tim");
  await journal.locator(".btn.x").tap();
  expect(await G(page, "s.tips")).toEqual(["Season", "Journal"]);
  expect(errors, errors.join("\n")).toEqual([]);
});
