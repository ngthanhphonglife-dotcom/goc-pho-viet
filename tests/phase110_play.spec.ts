import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 110 (0.112.0) — chơi dọc và ngang: phố không bao giờ trống, quầy pha ngang dùng hết bề rộng, nút dễ bấm, trang không bị đẩy lệch.
const play = async (page: Page) => {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
};
/** Số hình trên phố đang giữ ảnh đã huỷ (một hình là đủ làm phố trống). */
const dead = (page: Page) => page.evaluate(() => { let n = 0; const go = (c: any) => { if (c.texture && !c.context && c.constructor.name !== "Graphics" && (c.texture.destroyed || !c.texture.source || c.texture.source.destroyed)) n++; for (const k of c.children ?? []) go(k); }; go((window as any).__gpv.world.app.stage); return n; });

test("Phase 110: khai trương quán và xoay máy lúc phố đông thì phố vẫn hiện", async ({ page }, info) => {
  const warn: string[] = []; page.on("console", (m) => { if (m.text().includes("vẽ phố lỗi")) warn.push(m.text()); });
  await boot(page, info.project.metadata?.safe as Safe, { seasons: true, zones: true, dream: true, life: true, minds: true, classes: true, crowd: true, customers: true, traffic: true, patrol: true } as any);
  await play(page);
  await page.waitForTimeout(3000);
  await page.evaluate(() => { const g = (window as any).__gpv; g.state.update((d: any) => { d.reputation = 200; d.repLevel = 4; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; }); g.boot.applyZones(); });
  await page.waitForTimeout(2500);
  expect(await dead(page)).toBe(0);
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: vp.height, height: vp.width }); await page.waitForTimeout(1500);
  expect(await dead(page)).toBe(0);
  await page.setViewportSize(vp); await page.waitForTimeout(1500);
  expect(await dead(page)).toBe(0);
  const a = await page.evaluate(() => (window as any).__gpv.world.drawn); await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as any).__gpv.world.drawn)).toBeGreaterThan(a);
  expect(warn).toEqual([]);
});

test("Phase 110: hình giữ ảnh đã huỷ chỉ mất riêng hình đó, phố không trống", async ({ page }, info) => {
  let caught = 0; page.on("console", (m) => { if (m.text().includes("vẽ phố lỗi")) caught++; });
  await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await play(page);
  // thêm một hình hỏng vào giữa phố (như xe ôm giữ ảnh cũ sau khi dựng lại)
  await page.evaluate(() => {
    const w = (window as any).__gpv.world; const find = (c: any, f: (x: any) => boolean): any => { if (f(c)) return c; for (const k of c.children ?? []) { const r = find(k, f); if (r) return r; } return null; };
    const s = find(w.app.stage, (c) => !c.context && c.texture?.source && c.texture.width > 20);
    const bad = new s.constructor(new s.texture.constructor({ source: s.texture.source })); bad.label = "hong"; bad.position.set(0, 200);
    find(w.app.stage, (c) => c.label === "actors").addChild(bad); bad.texture.destroy(false); bad.texture._source = null;
  });
  await page.waitForTimeout(2500);
  expect(caught).toBeGreaterThan(0);
  expect(await dead(page)).toBe(0);
  const a = await page.evaluate(() => (window as any).__gpv.world.drawn); await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as any).__gpv.world.drawn)).toBeGreaterThan(a);
});

test("Phase 110: quầy pha không tràn, không đè; nằm ngang dùng gần hết bề rộng", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, {});
  await play(page);
  // trang không bị đẩy lệch khỏi mép (vùng chạm nới ra không được thò khỏi màn hình)
  const off = await page.evaluate(() => { const r = document.querySelector("#world")!.getBoundingClientRect(), a = document.querySelector("#app")!.getBoundingClientRect(); return Math.abs(r.left - a.left) + Math.abs(r.top - a.top); });
  expect(off).toBeLessThan(0.5);
  for (const id of ["sua", "tradao", "banhmi", "bacxiu"]) {
    await page.evaluate((id) => { const b = (window as any).__gpv.boot; b.brewPanel.show(b.biz.recipe(id), { name: "Mai", look: "mai" }); }, id);
    await page.waitForTimeout(600);
    const m = await page.evaluate(() => {
      const W = innerWidth, H = innerHeight, vis = (e: Element) => !!(e as HTMLElement).offsetParent && !e.closest(".bd-gone"), bad: string[] = [];
      for (const e of [...document.querySelectorAll(".brew-stage .bd-tool, .brew-stage button, .bs-machimg, .bd-mat, .bs-bin, .brew-hint")].filter(vis)) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)) bad.push(((e as HTMLElement).dataset.tool ?? e.className) + " ra ngoài"); }
      const im = [...document.querySelectorAll(".brew-stage .bd-tool > img")].filter(vis).map((e) => ({ n: (e.parentElement as HTMLElement).dataset.tool, r: e.getBoundingClientRect() }));
      for (let i = 0; i < im.length; i++) for (let j = i + 1; j < im.length; j++) { const a = im[i].r, b = im[j].r; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6) bad.push(`${im[i].n} đè ${im[j].n}`); }
      const s = document.querySelector(".brew-stage")!.getBoundingClientRect();
      return { bad, wide: s.width / W, land: W > H, step: parseFloat(getComputedStyle(document.querySelector(".brew-steps")!).fontSize) };
    });
    expect(m.bad, id).toEqual([]);
    if (m.land) { expect(m.wide).toBeGreaterThan(0.8); expect(m.step).toBeGreaterThanOrEqual(11); }
    await page.locator('[data-name="Brew"] [data-panel="cancel"]').tap();
    await page.waitForTimeout(300);
  }
});
