import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 61 — Chạy mượt trên máy yếu: không vẽ những thứ ngoài khung nhìn (người, xe, đồ vật, ô nền phố), đo so sánh thời gian vẽ,
// chế độ nhẹ (bớt người, bớt xe, không cánh hoa), tự chỉnh theo máy thêm hai bậc (30 khung hình → chế độ nhẹ), bảng đo hiệu năng
// có số hình đang vẽ; khung hướng dẫn gọn hơn, thu gọn được.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, t = g.time, st = g.state, s = g.state.value, set = b.settings, T = g.tutorial; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;

test("Phase 61: không vẽ ngoài khung nhìn, chế độ nhẹ, đo hiệu năng", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, crowd: true, traffic: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  await G(page, "(w.setLimit(8820), t.set(1, H(8)), w.step(20), 0)");   // mở cả phố, có người qua lại, xe chạy

  // --- chỉ vẽ những gì gần khung nhìn ---
  const { on, off } = await G(page, "(() => { w.culling = false; w.cullView(); const off = { ...w.cullStats }; w.culling = true; w.cullView(); return { on: { ...w.cullStats }, off }; })()");
  console.log("HÌNH ĐANG VẼ", JSON.stringify({ on, off }));
  expect(off.drawn).toBe(off.total);
  expect(on.total).toBe(off.total);
  expect(on.drawn).toBeLessThan(off.drawn * 0.85);
  // người ở tận cuối phố không vẽ; quanh quầy thì vẽ
  const far = await G(page, "(w.culling = true, w.cullView(), (() => { const c = w.actors.children.filter((x) => x.x !== 0); const cam = w.camera; const rs = c.length ? 1 : 1; return { hidden: c.filter((x) => !x.renderable).length, shown: c.filter((x) => x.renderable).length }; })())");
  expect(far.hidden).toBeGreaterThan(0);
  expect(far.shown).toBeGreaterThan(0);

  // --- đo thời gian vẽ: có cắt bớt nhanh hơn (hoặc ít nhất không chậm hơn) ---
  const ms = await G(page, `(() => { const r = w.app.renderer, N = 12; const fin = () => { try { r.gl?.finish(); } catch {} }; const run = (cull) => { w.culling = cull; w.cullView(); r.render(w.app.stage); fin(); const t0 = performance.now(); for (let i = 0; i < N; i++) { w.cullView(); r.render(w.app.stage); fin(); } return (performance.now() - t0) / N; }; run(false); const a = run(false), b2 = run(true); w.culling = true; return { off: Math.round(a * 10) / 10, on: Math.round(b2 * 10) / 10 }; })()`);
  console.log("THỜI GIAN VẼ MỖI KHUNG (ms)", JSON.stringify(ms));

  // --- ô nền phố: chỉ những ô gần khung nhìn mới vẽ (đúng ở cả đầu phố và cuối phần phố đã mở) ---
  const check = (x: number) => G(page, `(w.centerOn(${x}, false), w.step(0.1), w.cullView(), (() => { const rs = w.rasterScale, box = w.layerBoxes.get('main'), cam = w.camera, lo = -700 * rs - 1, hi = (cam.viewWidth + 700) * rs + 1;
    const tiles = box.children.filter((s) => s.x !== 0).map((s) => ({ a: s.x + box.x, b: s.x + s.width + box.x, on: s.renderable }));   // toạ độ trên màn hình
    return { wrong: tiles.filter((t) => t.on !== (t.b >= lo && t.a <= hi)).length, on: tiles.filter((t) => t.on).length, all: tiles.length }; })())`);
  for (const x of [0, 99999]) { const r = await check(x); expect(r.wrong, JSON.stringify(r)).toBe(0); expect(r.on).toBeGreaterThan(0); }
  await G(page, "(w.centerHome(), w.step(0.2), 0)");

  // --- chế độ nhẹ: bớt người, bớt xe, không cánh hoa bay ---
  await G(page, "(set.set({ lite: true }), 0)");
  expect(await G(page, "[w.lite, w.life.thin, w.traffic.thin, w.graphics.petals]")).toEqual([true, 0.5, 0.5, 0]);
  await G(page, "(set.set({ lite: false }), 0)");
  expect(await G(page, "[w.lite, w.life.thin, w.traffic.thin]")).toEqual([false, 1, 1]);
  // trong Cài đặt có nút bật
  await G(page, "(b.settingsPanel.show(null), 0)");
  const sw = page.locator('[data-setting="lite"]');
  await expect(sw).toHaveCount(1);
  await sw.check();
  expect(await G(page, "[set.value.lite, w.lite]")).toEqual([true, true]);
  await sw.uncheck();
  expect(await G(page, "w.lite")).toBe(false);
  await G(page, "(b.settingsPanel.close(), 0)");

  // --- đo hiệu năng: bảng có số hình đang vẽ ---
  await G(page, "(b.benchmark(1), 0)");
  const perf = page.locator('[data-name="Perf"]');
  await expect(perf).toBeVisible({ timeout: 20_000 });
  await expect(perf.locator('[data-perf="drawn"]')).toContainText("ngoài màn hình thì không vẽ");
  await perf.locator('[data-panel="close"]').tap();
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 61: khung hướng dẫn gọn, chạm tên bước để thu gọn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, tutorial: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  await G(page, "(g.dialogue.close(), st.update((d) => { d.tutorial = { step: 'brew' }; }), b.paintTutorial(), 0)");
  const bar = page.locator('[data-name="Tutorial"]');
  await expect(bar).toBeVisible();
  const text = await bar.locator(".tut-text").textContent();
  expect((text ?? "").length).toBeLessThan(110);
  const tapTitle = () => G(page, "(document.querySelector('[data-name=\"Tutorial\"] .tut-title').click(), 0)");
  await tapTitle();
  await expect(bar).toHaveClass(/min/);
  await expect(bar.locator(".tut-text")).toBeHidden();
  await tapTitle();
  await expect(bar.locator(".tut-text")).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});
