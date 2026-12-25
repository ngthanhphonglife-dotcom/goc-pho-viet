import { expect, test } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.101.106 — người chơi báo "mua đồ trang trí nhưng không đặt được": thông báo thiếu giấy phép bị bảng che mất.
test("Trang trí: thiếu giấy phép vỉa hè thì báo rõ và có lối đi xin", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  const panel = page.locator('[data-name="Decorate"]');
  await page.locator('[data-action="decorate"]').tap();
  await expect(panel.locator('[data-decor="permit"]')).toContainText("Giấy phép vỉa hè");
  await panel.locator('[data-buy="pot_flower"]').tap();
  await panel.locator('[data-place="pot_flower"]').tap();
  await expect(page.locator(".toast")).toHaveClass(/show/);
  await expect(page.locator(".toast")).toContainText("Giấy phép");
  const onTop = await page.evaluate(() => {
    const t = document.querySelector<HTMLElement>(".toast")!, r = t.getBoundingClientRect();
    t.style.pointerEvents = "auto";
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    t.style.pointerEvents = "";
    return top === t;
  });
  expect(onTop, "Thông báo bị bảng che").toBe(true);
  await page.evaluate(() => { const g = (window as any).__gpv; g.time.set(1, 9 * 60); g.boot.papers.apply("sidewalk"); g.boot.decoratePanel.show(); });
  await expect(panel.locator('[data-decor="permit"]')).toHaveCount(0);
  await panel.locator('[data-place="pot_flower"]').tap();
  expect(await page.evaluate(() => (window as any).__gpv.boot.decor.placed.length)).toBe(1);
});
