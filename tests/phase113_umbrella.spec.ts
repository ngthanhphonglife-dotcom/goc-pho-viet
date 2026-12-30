import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Phase 113 (0.115.0) — dù cầm tay: cán và tay nằm sau người, tán nằm trên đầu; đội nón lá, mũ bảo hiểm hay bận tay thì không cầm; bong bóng gọi món nằm trên tán dù.
const G = (page: Page, js: string) => page.evaluate((js) => new Function("g", "b", "w", `return (${js})`)((window as any).__gpv, (window as any).__gpv.boot, (window as any).__gpv.world), js);

test("Phase 113: trời mưa, dù cầm ở tay, không đè lên mặt, bong bóng nằm trên tán", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(() => { const cs = w.customers; b.time.forced = "heavyRain"; b.time.set(1, 9 * 60); cs.autoSpawn = false; cs.clear(); for (const [t, r, x] of [["office", "den", 2100], ["student", "sua", 2200], ["shipper", "tratac", 2300]]) cs.spawn(t, r, true, { x, y: 1736 }); for (let i = 0; i < 200 && cs.waiting < 3; i++) w.step(0.1); })()`);
  const r = (await G(page, `w.customers.list.map((cu) => { const c = cu.c, box = (o) => { const q = o.getBounds(); return [q.x, q.y, q.x + q.width, q.y + q.height]; };
    return { type: cu.type, shown: c.umbrellaShown, back: c.brollyBack.visible, under: c.children.indexOf(c.brollyBack) < c.children.indexOf(c.walkS), body: box(c.walkS), top: box(c.brollyTop), hand: c.brollyShaft.getGlobalPosition().y, bubble: box(cu.bubble) }; })`)) as any[];
  for (const c of r) {
    if (c.type === "shipper") { expect(c.shown || c.back, "đội mũ bảo hiểm thì không cầm dù").toBe(false); continue; }
    expect([c.shown, c.back, c.under], c.type).toEqual([true, true, true]);
    const h = c.body[3] - c.body[1];
    expect(c.top[3], "tán dù chỉ chạm tóc, không che mặt").toBeLessThan(c.body[1] + h * 0.1);
    expect(c.top[2] - c.top[0]).toBeGreaterThan((c.body[2] - c.body[0]) * 0.8);
    expect((c.hand - c.body[1]) / h, "tay cầm ngang ngực").toBeGreaterThan(0.42);
    expect((c.hand - c.body[1]) / h).toBeLessThan(0.62);
    expect(c.bubble[3], "bong bóng nằm trên tán dù").toBeLessThan(c.top[1] + h * 0.08);
  }
  await G(page, `(b.time.forced = "sunny", b.time.set(1, 9 * 60 + 5), w.step(0.4), 0)`);
  expect(await G(page, "w.customers.list.some((cu) => cu.c.umbrellaShown || cu.c.brollyBack.visible)")).toBe(false);
});
