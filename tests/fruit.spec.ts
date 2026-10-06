import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// Xe trái cây (0.32): có Dì Chín đứng bán; sáng dì đẩy xe ra, chiều đẩy xe về — xe không còn đứng một mình.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = g.world.life, t = g.time; const H = (h, m = 0) => h * 60 + m; const me = () => L.snapshot().find((a) => a.id === 'dichin'); return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Xe trái cây có người bán: Dì Chín đứng sau xe, chiều đẩy xe về, sáng đẩy xe ra", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });

  // --- 10 giờ: dì đứng bán ngay sau xe, xe ở đúng chỗ, chạm vào xe / vào dì đều được ---
  const day = await G(page, "(t.set(1, H(10)), w.step(0.2), [me(), w.fruitCart, w.hotspotAt(2500, 1800)?.id ?? null, L.characterAt(2396, 1650)?.info.id ?? null])");
  expect([day[0].x, day[0].y, day[0].away, day[0].what, day[0].moving]).toEqual([2396, 1800, false, "Bán trái cây", false]);
  expect(day[1]).toEqual({ x: 2430, visible: true, pushed: false });
  expect(day.slice(2)).toEqual(["fruit", "dichin"]);
  expect(await G(page, "g.dialogueFor('dichin', b.quests, 0).nodes[g.dialogueFor('dichin', b.quests, 0).start].text")).toContain("Trái cây tươi đây con!");
  await G(page, "(w.centerOn(2500, false), w.step(0.05), 0)");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "xe_trai_cay_co_nguoi_ban") });

  // --- 18:30: dì đẩy xe về — xe đi trước dì, cùng rời phố; chỗ cũ không còn chạm được ---
  const go = await G(page, "(t.set(1, H(18, 29)), w.step(0.1), L.setClock(H(18, 31), 'sunny'), w.step(6), [me(), w.fruitCart, w.hotspotAt(2500, 1800)?.id ?? null])");
  expect([go[0].moving, go[0].away, go[0].what, go[0].x < 2300, go[0].dir]).toEqual([true, false, "Đẩy xe về", true, -1]);
  expect([go[1].visible, go[1].pushed, Math.round(go[1].x - (go[0].x - 34 - 236))]).toEqual([true, true, 0]);
  expect(go[2]).toBe(null);
  await G(page, "(w.centerOn(me().x, false), w.step(0.05), 0)");
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "day_xe_trai_cay_ve") });
  const gone = await G(page, "(() => { for (let i = 0; i < 300 && !me().away; i++) w.step(0.25); return [me().away, w.fruitCart.visible]; })()");
  expect(gone).toEqual([true, false]);

  // --- đêm: không có dì, không có xe ---
  expect(await G(page, "(t.set(1, H(23)), w.step(0.2), [me().away, w.fruitCart.visible, w.hotspotAt(2500, 1800)?.id ?? null])")).toEqual([true, false, null]);

  // --- 6 giờ sáng: dì đẩy xe ra từ đầu phố, tới chỗ thì dừng bán ---
  const out = await G(page, "(t.set(2, H(5, 58)), w.step(0.1), L.setClock(H(6, 1), 'sunny'), w.step(5), [me(), w.fruitCart])");
  expect([out[0].moving, out[0].away, out[0].dir, out[0].x < 1200]).toEqual([true, false, 1, true]);
  expect([out[1].visible, out[1].pushed, Math.round(out[1].x - (out[0].x + 34))]).toEqual([true, true, 0]);
  const back = await G(page, "(() => { for (let i = 0; i < 400 && me().moving; i++) w.step(0.25); w.step(0.2); return [me().x, me().y, me().what, w.fruitCart]; })()");
  expect(back).toEqual([2396, 1800, "Bán trái cây", { x: 2430, visible: true, pushed: false }]);
  expect(errors).toEqual([]);
});
