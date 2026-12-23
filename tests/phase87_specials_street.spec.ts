import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.101.99 — Khách đặc biệt (Ông Bảy, Cô Sáu, Anh Phong) ghé xe cà phê ngoài phố, gọi món ruột, kể chuyện sau khi nhận món.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, V = b.vips, M = w.minds; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;

test("Khách đặc biệt ghé xe cà phê, gọi món ruột, kể chương 1", async ({ page }, info) => {
  test.setTimeout(300_000);
  await boot(page, info.project.metadata?.safe as Safe, { life: true, minds: true, vips: true, customers: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(w.customers.autoSpawn = true, w.customers.clear(), b.tutorial.active && b.tutorial.skip && b.tutorial.skip(), st.update((d) => { d.reputation = 100; d.repLevel = 3; d.money = 1_000_000; for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','lemon']) d.stock[k] = 2000; }), t.set(5, H(8, 0)), 0)");
  // 8:00 ông Bảy tới giờ quen, chương 1 không đòi việc gì
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toContain("ongbay");
  // chưa tới giờ thì không có: Cô Sáu (trưa), Anh Phong (tối)
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).not.toContain("cosau");
  const home = await G(page, "({ x: M.get('ongbay').c.wx, y: M.get('ongbay').c.wy })");
  // mời ông Bảy ra xe: ông gọi ly cà phê đen
  await page.waitForFunction(() => { const g = (window as any).__gpv; g.world.step(0.5); return g.world.customers.list.some((c: any) => c.who === "ongbay"); }, undefined, { timeout: 120_000 });
  expect(await G(page, "w.customers.list.find((c) => c.who === 'ongbay').recipe")).toBe("den");
  // phục vụ ông: bán thẳng ly (khay có sẵn) rồi chờ ông kể chuyện
  await G(page, "(w.customers.autoSpawn = false, b.biz.addReady('den', 2), 0)");
  await page.waitForFunction(() => { const g = (window as any).__gpv; g.world.step(0.5); const f = g.world.customers.front; return f && f.who === "ongbay"; }, undefined, { timeout: 120_000 });
  await G(page, "(b.serveReady(w.customers.front.uid), 0)");
  await page.waitForSelector(".dialogue.open", { timeout: 30_000 });
  expect(await G(page, "V.ch('ongbay')")).toBe(0);
  // đọc hết lời kể
  for (let i = 0; i < 6; i++) {
    const open = await page.locator(".dialogue.open").count();
    if (!open) break;
    await G(page, "(b.dialogue.advance(), 0)");
    await page.waitForTimeout(250);
  }
  await G(page, "(b.dialogue.choose(0), 0)");
  await page.waitForFunction(() => (window as any).__gpv.boot.vips.ch("ongbay") === 1, undefined, { timeout: 20_000 });
  // xong thì ông về lại đúng chỗ cũ, không còn khách thay thế, không bị nhân đôi
  await page.waitForFunction(() => { const g = (window as any).__gpv; g.world.step(0.5); return !g.world.customers.list.some((c: any) => c.who === "ongbay"); }, undefined, { timeout: 60_000 });
  const back = await G(page, "({ vis: M.get('ongbay').c.visible, x: M.get('ongbay').c.wx, y: M.get('ongbay').c.wy })");
  expect(back.vis).toBe(true);
  expect(Math.abs(back.x - home.x) + Math.abs(back.y - home.y)).toBeLessThan(80);
  // hôm nay đã kể, chương 2 đòi bán 3 ly đen trong một ngày
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).not.toContain("ongbay");
  await G(page, "(t.set(6, H(8, 0)), 0)");
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).not.toContain("ongbay");
  await G(page, "(st.update((d) => { d.today = d.today ?? {}; d.today.byRecipe = { den: 3 }; }), 0)");
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toContain("ongbay");
});
