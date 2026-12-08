import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 82 — Sửa hình phố nhìn chéo: không còn nền tối ở mép (cỏ liền, đường / sông kéo dài), xe cùng làn không chồng lên nhau, màn chính dùng ảnh phố mới.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;

test("Phase 82: mép phố không còn nền tối; xe cùng làn giữ khoảng cách; màn chính là ảnh phố mới", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, preiso: true } as object) });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-screen="menu"]')!).backgroundImage)).toContain("menu_iso.jpg");
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(10)), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
  // kéo camera ra bốn góc: điểm ảnh giữa màn hình không phải màu nền tối (0x2b1d1a)
  for (const [dx, dy] of [[1500, 1500], [-3000, 0], [0, -3000], [3000, 0]]) {
    await G(page, `(it.panBy(${dx}, ${dy}), step(2), 0)`);
    const px = await G(page, "w.samplePixel(195, 422)");
    expect(px[0] + px[1] + px[2], `${dx},${dy}`).toBeGreaterThan(200);
  }
  // xe cùng làn không chồng lên nhau
  for (let k = 0; k < 20; k++) {
    const bad = await G(page, "(step(25), it.street.vehs.some((a) => it.street.vehs.some((b) => a !== b && a.dir === b.dir && Math.abs(a.gy - b.gy) < (a.len + b.len) / 2 - 0.05)))");
    expect(bad).toBe(false);
  }
  expect(errors).toEqual([]);
});
