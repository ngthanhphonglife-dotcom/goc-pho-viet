import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 79 — Nhân vật có tên của phố (Chú Tư, Cô Ba, bác sĩ, công an phường, QLTT, CSGT) đứng / đi lại quanh cửa tiệm của mình.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;

test("Phase 79: 6 nhân vật có tên hiện trong phố, đi lại quanh nơi của mình", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, preiso: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(10)), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
  await G(page, "(step(5), 0)");
  const a = await G(page, "it.npcState");
  expect(a.map((n: any) => n.id).sort()).toEqual(["bacsi", "coba", "congan", "csgt", "chutu", "qltt"].sort());
  expect(a.every((n: any) => n.shown)).toBe(true);
  // chạy ~60 giây: người tuần tra (công an, QLTT) phải đã đi, và không ai rời vỉa hè / sân trước nhà
  let moved = false;
  for (let k = 0; k < 12; k++) {
    await G(page, "(step(50), 0)");
    const b = await G(page, "it.npcState");
    if (b.some((n: any) => (n.id === "congan" || n.id === "qltt") && Math.hypot(n.gx - a.find((m: any) => m.id === n.id).gx, n.gy - a.find((m: any) => m.id === n.id).gy) > 1)) moved = true;
    for (const n of b) { expect(n.gx).toBeGreaterThan(8.9); expect(n.gx).toBeLessThan(12.3); }
  }
  expect(moved).toBe(true);
  // vào quán: nhân vật phố ẩn cùng cảnh phố
  expect(errors).toEqual([]);
});

test("Sửa lỗi 0.91.1: chơi → Về Menu → ván mới vẫn ra phố nhìn chéo (trước đây lần nạp thứ hai lỗi, màn hình trống)", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, preiso: true } as object) });
  const warns: string[] = [];
  page.on("console", (m) => { if (m.text().includes("Không nạp được")) warns.push(m.text()); });
  for (let round = 0; round < 3; round++) {
    await page.locator('[data-menu="new"]').tap();
    await page.locator('[data-panel="start"]').tap();
    await page.waitForFunction(() => (window as any).__gpv.screen === "game");
    await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
    await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
    await G(page, "(step(5), 0)");
    expect(await G(page, "[w.isoView, it.npcState.length, it.shop]")).toEqual([true, 6, "rent"]);
    await G(page, "b.backToMenu()");
    await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  }
  expect(warns).toEqual([]);
  expect(errors).toEqual([]);
});
