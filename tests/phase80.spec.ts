import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 80 — Mặt tiền quán vẽ bằng AI (cho thuê / đang mở), xe ôm chở khách, xe công an, xe CSGT, xe cứu thương chạy trên phố.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;

test("Phase 80: mặt tiền ảnh AI theo trạng thái quán; xe lực lượng, xe ôm, cứu thương có trong dòng xe", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, preiso: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(10)), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
  await G(page, "(step(5), 0)");
  const tex = (k: string) => `it.facadeObjs.some((o) => o.texture === it.itex.get('st:${k}'))`;
  expect(await G(page, `[${tex("q_rent")}, it.signT.text, it.facadeObjs.length]`)).toEqual([true, "CHO THUÊ", 2]);
  await G(page, "(st.update((d) => { d.dream = { stage: 'signed', signed: 1 }; }), step(3), 0)");
  expect(await G(page, `[${tex("q_rent")}, it.signT.text]`)).toEqual([true, "SẮP KHAI TRƯƠNG"]);
  await G(page, "(st.update((d) => { d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), step(3), 0)");
  expect(await G(page, `${tex("q_open")}`)).toBe(true);
  expect(await G(page, "it.signT.text")).not.toBe("CHO THUÊ");
  // dòng xe: chạy lâu sẽ gặp đủ loại xe mới
  const seen = new Set<string>();
  const NEW = ["xeom", "congan", "csgt", "cuuthuong"];
  for (let k = 0; k < 220 && !NEW.every((n) => seen.has(n)); k++) {
    for (const v of await G(page, "(step(30), it.street.vehs.map((v) => v.kind))")) seen.add(v);
  }
  for (const k of NEW) expect(seen.has(k), k).toBe(true);
  expect(errors).toEqual([]);
});
