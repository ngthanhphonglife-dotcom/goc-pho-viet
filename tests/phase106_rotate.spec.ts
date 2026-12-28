import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.107.3: xoay máy khi đang trong nhà. iPhone báo "resize" lúc chưa xoay xong (số đo còn cũ), nên phòng phải tự dàn lại khi kích thước đã yên;
// ra phố thì phố phải còn nguyên, không trống.
const G = (page: Page, code: string) => page.evaluate((c) => { const g = (window as any).__gpv, b = g.boot, s = g.state.value, w = g.world; return new Function("g", "b", "s", "w", "st", "t", `return ${c}`)(g, b, s, w, g.state, b.time); }, code);
const play = async (page: Page) => {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
};
/** Bắt chước iPhone: trong 250 ms đầu sau khi xoay, số đo cửa sổ còn là của trước đó và không có thêm sự kiện nào báo lại. */
const lag = (page: Page) => page.addInitScript(() => {
  const real = { w: Object.getOwnPropertyDescriptor(window, "innerWidth")!, h: Object.getOwnPropertyDescriptor(window, "innerHeight")! };
  let w = 0, h = 0, until = 0;
  const now = () => { const W = real.w.get!.call(window), H = real.h.get!.call(window); if (W !== w || H !== h) { if (!until) until = performance.now() + 250; if (performance.now() >= until || !w) { w = W; h = H; until = 0; } } return [w, h]; };
  Object.defineProperty(window, "innerWidth", { configurable: true, get: () => now()[0] });
  Object.defineProperty(window, "innerHeight", { configurable: true, get: () => now()[1] });
});
const sizes = (page: Page) => { const v = page.viewportSize()!, a = Math.min(v.width, v.height), b = Math.max(v.width, v.height); return [{ width: a, height: b }, { width: b, height: a }]; };
const check = (page: Page) => page.evaluate(() => {
  const root = document.querySelector<HTMLElement>('[data-name="Inside"]')!, W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, out: string[] = [], q = (s: string) => root.querySelector(s)!.getBoundingClientRect();
  const land = W / H >= 1.2, c = Math.min(W / (land ? 956 : 440), H / (land ? 440 : 956), 2), sc = q(".in-scene"), pic = q(".in-pic"), desk = q(".in-desk"), who = q(".in-who");
  if (root.classList.contains("land") !== land) out.push("sai hướng");
  if (Math.abs(parseFloat(root.style.getPropertyValue("--c")) - c) > 0.01) out.push("sai cỡ chữ " + root.style.getPropertyValue("--c") + " cần " + c);
  if (pic.left > sc.left + 1 || pic.right < sc.right - 1 || pic.top > sc.top + 1 || pic.bottom < sc.bottom - 1) out.push("tranh không phủ kín");
  if (desk.left < sc.left - 1 || desk.right > sc.right + 1 || desk.bottom > sc.bottom + 1) out.push("bàn bị cắt");
  if (who.left < sc.left - 1 || who.right > sc.right + 1 || who.top < sc.top) out.push("người trực bị cắt");
  return out;
});
/** Phố còn được vẽ, và hình không phải một màu trống. */
const street = async (page: Page) => {
  const n = await G(page, "w.drawn") as number;
  await page.waitForFunction((k) => (window as any).__gpv.world.drawn > k + 2, n, { timeout: 15_000 });
  return page.evaluate(() => { const w = (window as any).__gpv.world; w.app.renderer.render(w.app.stage); const cv = w.app.canvas as HTMLCanvasElement, k = document.createElement("canvas"); k.width = 40; k.height = 40; const x = k.getContext("2d")!; x.drawImage(cv, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data, set = new Set<number>(); for (let i = 0; i < d.length; i += 4) set.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); return set.size; });
};

test("0.107.3: xoay máy trong cả 8 toà nhà, phòng luôn vừa khung; ra phố thì phố còn nguyên", async ({ page }, info) => {
  await lag(page);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true, fx: true, customers: true, crowd: true, life: true, seasons: true } as any);
  await play(page);
  const [P, L] = sizes(page), bad: string[] = [];
  for (const [id, h] of [["home", 19.3], ["nhavanhoa", 19.4], ["nhakhoa", 19.6], ["ubnd", 9], ["nganhang", 9], ["yte", 9], ["congan", 9], ["qltt", 9]] as const) {
    await page.setViewportSize(P); await page.waitForTimeout(700);
    await G(page, `(t.set(2, ${Math.round(h * 60)}), 0)`);
    await G(page, `b.enterRoom('${id}')`);
    for (const [k, v] of [L, P, L, P].entries()) {
      await page.setViewportSize(v); await page.waitForTimeout(1500);
      for (const e of await check(page)) bad.push(`${id} lần ${k + 1} (${v.width}x${v.height}): ${e}`);
      if (k < 2) await page.screenshot({ path: `test-results/shots/p106-${id}-${k ? "doc" : "ngang"}.png` });
    }
    if (id === "nhakhoa") { await page.setViewportSize(L); await page.waitForTimeout(250); await page.setViewportSize(P); await page.waitForTimeout(100); }   // ra phố ngay khi vừa xoay
    await G(page, "(b.leaveRoom(), 0)");
    await page.waitForFunction(() => !(window as any).__gpv.boot.insidePanel.isOpen && !(window as any).__gpv.boot.fader.busy);
    const c = await street(page).catch((e) => -1);
    if (c < 20) bad.push(`${id}: ra phố thấy trống (${c} màu)`);
    await page.screenshot({ path: `test-results/shots/p106-${id}-pho.png` });
  }
  expect(bad, bad.join("\n")).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("0.107.3: ở trong nhà thì không dựng lại phố; mất ngữ cảnh vẽ rồi được trả lại thì phố hiện lại", async ({ page }, info) => {
  test.skip(!/440x956/.test(info.project.name), "chỉ cần một cỡ máy");
  await boot(page, info.project.metadata?.safe as Safe, { zones: true, life: true, customers: true, crowd: true } as any);
  await play(page);
  const [P, L] = sizes(page);
  await G(page, "(t.set(1, 9 * 60), w.__n = 0, w.__r = w.rasterize, w.rasterize = function (k) { this.__n++; return this.__r(k); }, 0)");
  await G(page, "b.enterRoom('ubnd')");
  for (const v of [L, P, L, P, L]) { await page.setViewportSize(v); await page.waitForTimeout(900); }
  expect(await G(page, "w.__n")).toBe(0);
  await G(page, "(b.leaveRoom(), 0)");
  await page.waitForFunction(() => !(window as any).__gpv.boot.insidePanel.isOpen && !(window as any).__gpv.boot.fader.busy);
  expect(await G(page, "w.__n")).toBe(1);                       // ra phố ở hướng mới: dựng đúng một lần
  expect(await street(page)).toBeGreaterThan(20);
  await page.setViewportSize(P); await page.waitForTimeout(1500);
  expect(await street(page)).toBeGreaterThan(20);
  await page.evaluate(async () => { const x = (window as any).__gpv.world.app.renderer.gl.getExtension("WEBGL_lose_context"); x.loseContext(); await new Promise((r) => setTimeout(r, 400)); x.restoreContext(); });
  await page.waitForTimeout(2500);
  expect(await street(page)).toBeGreaterThan(20);
  await page.screenshot({ path: "test-results/shots/p106-tra-lai.png" });
  // dựng phố hỏng giữa chừng (thiếu bộ nhớ) thì tự thử lại
  await G(page, "(w.__k = 0, w.rasterize = function (k) { if (this.__k++ < 2) { this.textures.length && 0; throw new Error('thiếu bộ nhớ'); } return this.__r(k); }, w.rasterScale = 0, w.layout(true), 0)");
  await page.waitForTimeout(2500);
  expect(await street(page)).toBeGreaterThan(20);
});

test("0.107.3: xoay máy khi đứng quầy trong quán: quầy dàn lại đúng, ra phố còn nguyên", async ({ page }, info) => {
  await lag(page);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true, dream: true, life: true, customers: true, crowd: true } as any);
  await play(page);
  const [P, L] = sizes(page), bad: string[] = [];
  await page.setViewportSize(P); await page.waitForTimeout(700);
  await G(page, "(st.update((d) => { d.dream = { stage: 'open', day: 1 }; }), t.set(3, 600), 0)");
  await G(page, "(void b.enterCafe(), 0)");
  await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy; });
  for (const [k, v] of [L, P, L, P].entries()) {
    await page.setViewportSize(v); await page.waitForTimeout(1500);
    bad.push(...await page.evaluate((k) => {
      const root = document.querySelector<HTMLElement>(".counter")!, W = document.documentElement.clientWidth, H = document.documentElement.clientHeight, land = W / H >= 1.2, out: string[] = [];
      if (root.classList.contains("land") !== land) out.push(`lần ${k + 1}: sai hướng`);
      const c = parseFloat(root.style.getPropertyValue("--c")), S = Math.min(W, H), B = Math.max(W, H);
      if (Math.abs(c - Math.min(S / 440, B / 956, 2)) > 0.12) out.push(`lần ${k + 1}: cỡ ${c}`);
      for (const e of root.querySelectorAll<HTMLElement>(".ct-tray, .ct-out")) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1 || r.bottom > H + 1)) out.push(`lần ${k + 1}: ngoài màn ${e.className}`); }
      return out;
    }, k));
    if (k < 2) await page.screenshot({ path: `test-results/shots/p106-quan-${k ? "doc" : "ngang"}.png` });
  }
  await G(page, "(b.leaveCafe(true), 0)");
  await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return !b.counterPanel.isOpen && !b.fader.busy; });
  if (await street(page) < 20) bad.push("ra phố thấy trống");
  expect(bad, bad.join("\n")).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});
