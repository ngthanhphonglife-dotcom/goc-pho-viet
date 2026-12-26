import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 99 (0.102.1) — đỡ nóng máy, đỡ hao pin, máy 4 GB (iPhone XS) vào được game.
const canvasMeter = () => {
  // cộng dồn dung lượng mọi canvas từng tạo mà chưa trả lại (iOS không dọn ngay)
  const M = ((window as any).__c = { peak: 0, now: 0 }), H = HTMLCanvasElement.prototype;
  const w = Object.getOwnPropertyDescriptor(H, "width")!, h = Object.getOwnPropertyDescriptor(H, "height")!;
  const live = new WeakMap<HTMLCanvasElement, number>();
  const upd = (c: HTMLCanvasElement) => { const n = (w.get!.call(c) * h.get!.call(c) * 4) / 1048576; M.now += n - (live.get(c) ?? 0); live.set(c, n); M.peak = Math.max(M.peak, M.now); };
  Object.defineProperty(H, "width", { configurable: true, get() { return w.get!.call(this); }, set(v) { w.set!.call(this, v); upd(this); } });
  Object.defineProperty(H, "height", { configurable: true, get() { return h.get!.call(this); }, set(v) { h.set!.call(this, v); upd(this); } });
};
const play = async (page: Page) => {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
};
const ready = (page: Page) => page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });

test("Phase 99: chơi tiếp ván đã mở hết khu và xoay máy không dồn bộ nhớ tranh", async ({ page }, info) => {
  await page.addInitScript(canvasMeter);
  await boot(page, info.project.metadata?.safe as Safe, { zones: true });
  await play(page);
  await page.evaluate(() => { const g = (window as any).__gpv; g.state.update((d: any) => { d.reputation = 400; d.repLevel = 5; }); g.boot.saveNow(true); sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.reload();
  await ready(page);
  const rs0 = await page.evaluate(() => { const w = (window as any).__gpv.world, o = w.rasterize.bind(w); (window as any).__n = 0; w.rasterize = (r: number) => { (window as any).__n++; return o(r); }; return (window as any).__c.peak; });
  expect(rs0).toBeLessThan(150);
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await page.waitForTimeout(800);
  const st = await page.evaluate(() => ({ n: (window as any).__n, peak: (window as any).__c.peak, chunks: (window as any).__gpv.world.chunksLoaded.length }));
  expect(st.chunks).toBeGreaterThan(2);
  expect(st.n).toBeLessThanOrEqual(2);            // trước đây mỗi khúc phố một lần
  expect(st.peak).toBeLessThan(200);              // trước đây khoảng 900
  const vp = page.viewportSize()!;
  for (let i = 0; i < 2; i++) { await page.setViewportSize({ width: vp.height, height: vp.width }); await page.waitForTimeout(700); await page.setViewportSize(vp); await page.waitForTimeout(700); }
  expect(await page.evaluate(() => (window as any).__c.peak)).toBeLessThan(220);
});

test("Phase 99: mở bảng thì phố đứng hình, đóng bảng thì chạy lại; chạm máy thì hết chế độ rảnh", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await play(page);
  const drawn = async (ms: number) => page.evaluate(async (ms) => { const w = (window as any).__gpv.world, a = w.drawn; await new Promise((r) => setTimeout(r, ms)); return w.drawn - a; }, ms);
  expect(await drawn(1500)).toBeGreaterThan(5);
  await page.evaluate(() => (window as any).__gpv.boot.stallPanel.show());
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as any).__gpv.world.power.resting)).toBe(true);
  expect(await drawn(1500)).toBeLessThanOrEqual(2);
  await page.evaluate(() => (window as any).__gpv.boot.stallPanel.close());
  await page.waitForTimeout(500);
  expect(await drawn(1500)).toBeGreaterThan(5);
  // rảnh tay
  await page.evaluate(() => { (window as any).__gpv.world.lastTouch = performance.now() - 60_000; });
  expect(await page.evaluate(() => (window as any).__gpv.world.power.idle)).toBe(true);
  await page.touchscreen.tap(20, 300);
  expect(await page.evaluate(() => (window as any).__gpv.world.power.idle)).toBe(false);
  // không còn hiệu ứng CSS lặp mãi trên màn chơi
  await page.waitForTimeout(6000);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).map((a) => (a as CSSAnimation).animationName))).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 99: lần trước bị tắt giữa chừng thì tự bật Tiết kiệm pin; công tắc trong Cài đặt", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe);
  const set = () => page.evaluate(() => { const s = (window as any).__gpv.boot.settings.value; return [s.quality, s.fps, s.lite]; });
  expect(await set()).toEqual(["med", 30, false]);
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload(); await ready(page);
  expect(await set()).toEqual(["med", 30, false]);           // thoát bình thường: không đổi gì
  await page.addInitScript(() => { if (!sessionStorage.getItem("t.once")) { sessionStorage.setItem("t.once", "1"); localStorage.setItem("gpv.running", "1"); } });   // giả lập bị hệ máy tắt
  await page.reload(); await ready(page);
  expect(await set()).toEqual(["low", 30, true]);
  await play(page);
  await expect(page.locator(".toast")).toContainText("Tiết kiệm pin", { timeout: 8000 });
  await page.evaluate(() => (window as any).__gpv.boot.settingsPanel.show());
  const sw = page.locator('[data-setting="saver"]');
  await expect(sw).toBeChecked();
  await sw.evaluate((e: HTMLElement) => e.click());
  expect(await set()).toEqual(["med", 30, false]);
});

test("Phase 99: máy thu hồi WebGL (ứng dụng nằm nền lâu) thì phố vẽ lại được", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe);
  await play(page);
  // mái nhà, tường, biển hiệu: chỗ không có người và xe đi qua
  const look = () => page.evaluate(() => [[200, 190], [230, 190], [90, 200], [160, 262], [240, 215]].map(([x, y]) => (window as any).__gpv.world.samplePixel(x, y).slice(0, 3)));
  const before = await look();
  await page.evaluate(async () => { const gl = (window as any).__gpv.world.app.renderer.gl, x = gl.getExtension("WEBGL_lose_context"); x.loseContext(); await new Promise((r) => setTimeout(r, 500)); x.restoreContext(); await new Promise((r) => setTimeout(r, 1500)); });
  const after = await look();
  const same = after.filter((p, i) => p.reduce((s: number, v: number, k: number) => s + Math.abs(v - before[i][k]), 0) < 60).length;
  expect(same, JSON.stringify([before, after])).toBeGreaterThanOrEqual(4);   // tuyết có thể rơi trúng một điểm
});
