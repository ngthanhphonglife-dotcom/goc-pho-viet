import { test } from "@playwright/test";
import { boot } from "./helpers";
// Chụp ảnh nhỏ năm khu phố cho bảng Bản đồ và Xe thứ hai ngay từ game (chạy tay: ZONE_THUMBS=/tmp/zt).
const OUT = process.env.ZONE_THUMBS;
test("Ảnh nhỏ các khu cho Bản đồ", async ({ page }) => {
  test.skip(!OUT, "chỉ chạy khi có ZONE_THUMBS");
  await boot(page, undefined, { life: false, zones: true } as any);
  await page.locator('[data-menu="new"]').tap(); await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(() => { const g = (window as any).__gpv; g.time.set(12, 600); g.state.update((d: any) => { d.reputation = 400; d.repLevel = 5; }); g.time.big = { kindAt: () => "sunny", decorate: (x: any) => x }; g.time.set(13, 660); g.boot.applyZones?.(false); });
  await page.addStyleTag({ content: "#ui, #controls, #screens, .toast { visibility: hidden !important }" });
  for (const [id, x] of [["hoasua", 1760], ["admin", 3800], ["cho", 5120], ["congvien", 7010], ["bosong", 7680]] as const) {
    await page.evaluate((x) => { const w = (window as any).__gpv.world; w.step(0.05); w.setCamera(x - w.camera.viewWidth / 2); }, x);
    await page.waitForTimeout(1200);
    const p = await page.evaluate(([x, dy]) => { const w = (window as any).__gpv.world, a = w.toScreen(x - 450, 690 + dy), b = w.toScreen(x + 450, 1440 + dy); return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y }; }, [x, id === "hoasua" ? 260 : 0] as const);
    await page.screenshot({ path: `${OUT}/${id}.png`, clip: p });
  }
});
