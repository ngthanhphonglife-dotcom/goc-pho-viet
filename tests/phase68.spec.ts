import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 68 — Nhân vật quay mặt ra khi đi thẳng xuống lối giữa trong quán.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, F = b.floor, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 68: khách đi lối giữa quay mặt ra, vào ghế đi nghiêng", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(9)), st.update((d) => { d.reputation = 90; d.repLevel = 3; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), 0)");
  await page.waitForTimeout(500);
  await page.locator('[data-action="inside"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
  await G(page, "(F.rate = () => 0, F.spawn({ recipe: 'den', look: 'kh_vp1', type: 'office' }), F.spawn({ recipe: 'den', look: 'sv1', type: 'student' }), F.spawn({ recipe: 'den', look: 'cn1', type: 'casual' }), F.spawn({ recipe: 'den', look: 'kh_hs1', type: 'student' }), F.spawn({ recipe: 'den', look: 'kh_vp2', type: 'office' }), 0)");
  // giữa đường: khách ngồi bàn dưới đang đi thẳng xuống lối giữa
  await G(page, "(() => { for (const gu of F.guests) gu.t = 1.6; w.step(0.02); })()");
  const fronts = await G(page, "w.interior.root.children.flatMap((c) => c.children ?? []).filter((c) => c.label === 'interior-char').map((c) => c.front)");
  expect(fronts.some((f: boolean) => f)).toBe(true);
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "quan_di_lai") });
  await G(page, "step(40)");
  expect(await G(page, "F.guests.every((g) => g.state === 'order')")).toBe(true);
  // ra về: đi ngược lên lối giữa thì quay lưng (đầu nhìn từ sau)
  await G(page, "(() => { for (const gu of F.guests) { gu.state = 'leave'; gu.t = 0.35; } w.step(0.02); })()");
  const backs = await G(page, "w.interior.root.children.flatMap((c) => c.children ?? []).filter((c) => c.label === 'interior-char').map((c) => c.back)");
  expect(backs.some((f: boolean) => f)).toBe(true);
  await page.screenshot({ path: shot(info, "quan_ra_ve") });
  expect(errors, errors.join("\n")).toEqual([]);
});
