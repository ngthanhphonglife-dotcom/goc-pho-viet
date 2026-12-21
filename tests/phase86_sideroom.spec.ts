import { expect, test } from "@playwright/test";
import { boot } from "./helpers";

// 0.101.67 — Trong quán nhìn ngang (mặt cắt 2D): khách vào ngồi đúng ghế, chủ quán đi tới mọi bàn bưng / dọn, đi bằng cần điều khiển không xuyên bàn, đẩy vào cửa là ra phố.
test("Trong quán nhìn ngang: khách ngồi ghế, bưng món tới các bàn, đi tự do, ra cửa", async ({ page }) => {
  test.setTimeout(240_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await boot(page, undefined, { life: true, side: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv, w = g.world; w.customers.autoSpawn = false; w.customers.clear(); g.time.set(1, 12 * 60); g.state.update((d) => { d.reputation = 90; d.repLevel = 4; d.money = 9000000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { ...(d.cafe || {}), tables: 5 }; }); })()`);
  await page.waitForTimeout(2500);
  await page.evaluate(`window.__gpv.boot.toggleInside(true)`);
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true, undefined, { timeout: 40_000 });
  const J = <T>(code: string) => page.evaluate(code) as Promise<T>;
  expect(await J<boolean>(`typeof window.__gpv.world.interior.seatSpot === "function" && window.__gpv.world.interior.root.visible`)).toBe(true);
  // chủ quán đứng sau quầy
  const home = await J<{ x: number; y: number }>(`({ ...window.__gpv.world.interior.hp })`);
  expect(home.y).toBeGreaterThan(1850);
  expect(await J<boolean>(`window.__gpv.boot.floor.counterMode`)).toBe(true);
  // khách tự vào, đứng ở quầy gọi món (tối đa 3)
  await J(`(() => { const w = window.__gpv.world; for (let i = 0; i < 400; i++) w.step(0.1); })()`);
  const atCounter = await J<number>(`(() => { const F = window.__gpv.boot.floor; return F.guests.filter((g) => g.slot !== undefined && g.state === 'order').length; })()`);
  expect(atCounter).toBeGreaterThanOrEqual(2);
  expect(await J<number>(`window.__gpv.boot.floor.guests.filter((g) => g.slot !== undefined).length`)).toBeLessThanOrEqual(3);
  // chạm đúng khách ở quầy thì ra "guest"
  const tapped = await J<string>(`(() => { const it = window.__gpv.world.interior, F = window.__gpv.boot.floor; const g = F.guests.find((x) => x.state === 'order' && x.slot !== undefined); if (!g) return 'none'; const sp = it.spotOf(g); const h = it.hit(it.fit.x + sp.x * it.fit.k, it.fit.y + (sp.y - 150) * it.fit.k, F.guests, [...F.dirty]); return h ? h.kind + ':' + (h.uid === g.uid) : 'null'; })()`);
  expect(tapped).toBe("guest:true");
  // đưa ly: khách tự đi về đúng ghế rồi ngồi
  const sat = await J<number>(`(() => { const w = window.__gpv.world, it = w.interior, F = window.__gpv.boot.floor; const g = F.guests.find((x) => x.state === 'order' && x.slot !== undefined); F.serve(g.uid, 2); for (let i = 0; i < 60; i++) w.step(0.1); const c = it.chars.get('g#' + g.uid), sp = it.seatSpot(g.seat); return c ? Math.hypot(c.wx - sp.x, c.wy - sp.y) : 9999; })()`);
  expect(sat).toBeLessThan(3);
  // bưng món tới cả 10 ghế: tới nơi, về quầy, không kẹt
  for (const seat of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const r = await J<{ steps: number; y: number }>(`(() => { const w = window.__gpv.world, it = w.interior; it.tripTo(${seat}, 'serve'); let n = 0; while (it.busy && n < 300) { w.step(0.1); n++; } return { steps: n, y: it.hp.y }; })()`);
    expect(r.steps).toBeLessThan(250);
  }
  await J(`(() => { const w = window.__gpv.world, it = w.interior; it.free = false; it.hp = { x: 1980, y: 1912 }; })()`);
  // đi tự do bằng cần điều khiển: không ra ngoài sàn, không xuyên bàn
  const path = await J<{ x: number; y: number }[]>(`(() => { const w = window.__gpv.world, it = w.interior; const out = []; for (const [vx, vy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1]]) { it.roam = { x: vx, y: vy }; for (let i = 0; i < 30; i++) { w.step(0.1); const p = it.hp; if (it.blocked(p.x, p.y) && !it.behindOk) out.push({ x: p.x, y: p.y }); } } it.roam = { x: 0, y: 0 }; return out; })()`);
  expect(path.length).toBe(0);
  // đẩy lên phía cửa là ra phố (doorPush tăng)
  const dp = await J<number>(`(() => { const w = window.__gpv.world, it = w.interior; it.hp = { x: 2215, y: 1500 }; it.free = true; it.roam = { x: 0, y: -1 }; for (let i = 0; i < 60; i++) w.step(0.1); const d = it.doorPush; it.roam = { x: 0, y: 0 }; return d; })()`);
  expect(dp).not.toBe(0);   // >0: đang đẩy cửa; <0: Boot đã nhận và đổi cảnh (đặt -1,5 để nghỉ)
  // ra phố rồi vào lại: nạp / giải phóng ảnh quán không lỗi, cảnh dựng lại đủ
  await page.evaluate(`(() => { const g = window.__gpv; g.boot.floor.clear(); })()`);
  await page.evaluate(`window.__gpv.boot.toggleInside(false)`);
  await page.waitForFunction(() => (window as any).__gpv.world.inside === false, undefined, { timeout: 40_000 });
  expect(await J<boolean>(`window.__gpv.world.side.ready`)).toBe(false);
  await page.waitForTimeout(1500);
  await page.evaluate(`window.__gpv.boot.toggleInside(true)`);
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true, undefined, { timeout: 40_000 });
  expect(await J<boolean>(`window.__gpv.world.side.ready && window.__gpv.world.side.root.visible`)).toBe(true);
  await J(`(() => { const w = window.__gpv.world; for (let i = 0; i < 100; i++) w.step(0.1); })()`);
  expect(errs).toEqual([]);
});
