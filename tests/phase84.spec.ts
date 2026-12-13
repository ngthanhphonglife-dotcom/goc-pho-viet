import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 84 — Ra phố mặc định là phố 2D cũ (nhìn ngang); phố nhìn chéo chỉ khi bật trong Cài đặt. Phố nhìn chéo có tài xế chibi trong taxi / buýt / xe cứu thương.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

test("Phase 84: mặc định phố 2D cũ, bật Cài đặt mới sang phố nhìn chéo, xe có tài xế", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, noiso: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  expect(await G(page, "b.settings.value.isoStreet")).toBe(false);
  await G(page, "(cs.autoSpawn = false, cs.clear(), st.update((d) => { d.reputation = 80; d.repLevel = 3; d.money = 5_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), t.set(1, H(10)), 0)");
  await page.waitForTimeout(3000);
  expect(await G(page, "[w.outIso, w.inside]")).toEqual([false, false]);   // quán đã khai trương mà vẫn là phố 2D
  await G(page, "(b.settings.set({ isoStreet: true }), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
  // xe bốn bánh trong phố nhìn chéo đều có tài xế
  let seen = 0;
  for (let k = 0; k < 120 && !seen; k++) {
    await G(page, "(() => { for (let i = 0; i < 20; i++) w.step(0.1); return 0; })()");
    seen = await G(page, "it.street.vehs.filter((v) => (v.kind === 'taxi' || v.kind === 'buyt' || v.kind === 'cuuthuong') && v.drv).length");
  }
  expect(seen).toBeGreaterThan(0);
  await G(page, "(b.settings.set({ isoStreet: false }), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === false, undefined, { timeout: 40_000 });
  expect(errors).toEqual([]);
});
