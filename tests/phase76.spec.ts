import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 76 — Ra phố bằng phố nhìn chéo: chủ quán đứng ở xe cà phê, khách xếp hàng, chạm khách / nút Bán hàng mở bảng đơn.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

test("Phase 76: Ra phố là phố nhìn chéo — xe cà phê, khách xếp hàng, tương tác, vào quán / ra phố, đường lui phố 2D", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  // chưa có quán: vẫn là phố 2D
  expect(await G(page, "[w.outIso, w.inside]")).toEqual([false, false]);
  await G(page, "(cs.autoSpawn = false, cs.clear(), st.update((d) => { d.reputation = 80; d.repLevel = 3; d.money = 5_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), t.set(1, H(10)), 0)");
  // quán khai trương → màn Ra phố tự đổi sang phố nhìn chéo
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
  expect(await G(page, "[w.outIso, w.inside, it.root.visible, it.outdoor]")).toEqual([true, false, true, true]);
  const hero = await G(page, "it.heroAt");
  expect(hero.gx).toBeCloseTo(10.5, 1); expect(hero.gy).toBeCloseTo(5.4, 1);
  await page.waitForTimeout(600);
  // đứng gần xe: nút tương tác là Bán hàng
  expect(await G(page, "b.insideNear && b.insideNear.kind")).toBe("cart");

  // khách đến xe: đi dọc vỉa hè tới đúng chỗ trong hàng
  await G(page, "(cs.spawn('office', 'sua'), cs.spawn('student', 'sua'), 0)");
  await G(page, "(() => { for (let i = 0; i < 600 && !cs.front; i++) w.step(0.1); })()");
  expect(await G(page, "!!cs.front")).toBe(true);
  const q = await G(page, "cs.queue.map((c) => [c.uid, c.slot, c.state])");
  expect(q.length).toBeGreaterThanOrEqual(1);
  const front = q.find((x: number[]) => x[1] === 0) ?? q[0];
  const pos = await G(page, `(() => { const p = it.cartPos.get(${front[0]}); return p ? { gx: p.g.gx, gy: p.g.gy } : null; })()`);
  expect(pos).not.toBeNull();
  expect(Math.abs(pos.gx - 11.75)).toBeLessThan(0.3);      // đứng ở hàng chờ dọc vỉa hè cạnh xe
  // chạm vào khách mở bảng đơn
  const px = await G(page, `(() => { const p = it.cartPos.get(${front[0]}).g, X = 540 + (p.gx - p.gy) * 84, Y = 640 + (p.gx + p.gy) * 42 - 90; return { x: it.fit.x + X * it.fit.k, y: it.fit.y + Y * it.fit.k }; })()`);
  await page.touchscreen.tap(px.x, px.y);
  await expect(page.locator('[data-name="Orders"]')).toBeVisible();
  await page.locator('[data-name="Orders"] [data-panel="close"]').tap().catch(() => {});
  await G(page, "(document.querySelectorAll('.overlay.open').forEach((e) => e.classList.remove('open')), 0)");

  // vào quán (khi hết khách chờ) rồi ra phố: vẫn là phố nhìn chéo, chủ quán lại đứng ở xe
  await G(page, "(cs.clear(), 0)");
  await G(page, "(b.toggleInside(true), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true, undefined, { timeout: 20_000 });
  expect(await G(page, "[w.outIso, it.outdoor]")).toEqual([false, false]);
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
  await G(page, "(b.toggleInside(false), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 20_000 });
  expect(await G(page, "it.outdoor")).toBe(true);

  // đường lui: bật "Dùng phố 2D cũ" thì Ra phố là phố 2D
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
  await G(page, "(b.settings.set({ isoStreet: false }), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === false, undefined, { timeout: 20_000 });
  expect(await G(page, "[w.inside, it.root.visible]")).toEqual([false, false]);
  expect(errors).toEqual([]);
});
