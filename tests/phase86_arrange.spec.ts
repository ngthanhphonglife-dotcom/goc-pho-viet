import { expect, test } from "@playwright/test";
import { boot } from "./helpers";

// 0.101.71 — Sắp xếp bàn trong quán nhìn ngang: kéo bàn tới chỗ mới, lưu vào Cafe, khách và chủ quán vẫn tới được mọi ghế; đè bàn khác / bít lối thì bị từ chối.
test("Trong quán nhìn ngang: kéo thả bàn, bàn lưu lại, đường đi né bàn mới, không cho đặt đè / bít lối", async ({ page }) => {
  test.setTimeout(240_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await boot(page, undefined, { life: true, side: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv, w = g.world; w.customers.autoSpawn = false; w.customers.clear(); g.time.set(1, 12 * 60); g.state.update((d) => { d.reputation = 90; d.repLevel = 4; d.money = 9000000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { ...(d.cafe || {}), owned: ['table4', 'table5'] }; }); })()`);
  await page.waitForTimeout(2500);
  await page.evaluate(`window.__gpv.boot.toggleInside(true)`);
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true, undefined, { timeout: 40_000 });
  const J = <T>(code: string) => page.evaluate(code) as Promise<T>;
  expect(await J<boolean>(`typeof window.__gpv.world.interior.seatSpot === "function" && window.__gpv.world.interior.root.visible`)).toBe(true);
  // vào chế độ sắp xếp rồi kéo bàn 4 (chỉ số 3) xuống thấp hơn
  await J(`window.__gpv.boot.toggleArrange()`);
  expect(await J<boolean>(`window.__gpv.world.side.arrange`)).toBe(true);
  const drag = (i: number, x: number, y: number) => J<string>(`(() => { const it = window.__gpv.world.side, f = it.fit, t = it.seatSpot(${i} * 2); const sx = f.x + (t.x - 0) * f.k, sy = f.y + (t.y - 30) * f.k; const ok = it.arrangeDown(sx, sy); if (!ok) return 'nodown'; it.arrangeMove(f.x + ${x} * f.k, f.y + ${y} * f.k); const r = it.adrag ? (it.adrag.ok ? 'ok' : 'bad:' + it.adrag.reason) : 'none'; let got = ''; it.onArrangeFail = (m) => { got = m; }; it.arrangeUp(false); return r + '|' + got; })()`);
  const before = await J<{ x: number; y: number }>(`(() => { const s = window.__gpv.world.side.seatSpot(6); return { x: s.x, y: s.y }; })()`);
  // seatSpot(6) = ghế trái của bàn chỉ số 3 (x 790 - SEAT_DX)
  const r1 = await drag(3, 700, 1760);
  expect(r1).toMatch(/^ok/);
  const after = await J<{ x: number; y: number }>(`(() => { const s = window.__gpv.world.side.seatSpot(6); return { x: s.x, y: s.y }; })()`);
  expect(after.y).toBeGreaterThan(before.y + 40);
  expect(await J<number>(`window.__gpv.boot.cafe.tablePos?.[3]?.y ?? 0`)).toBeGreaterThan(1700);
  // kéo đè lên bàn khác: bị từ chối, vị trí giữ nguyên
  const r2 = await drag(3, 1010, 1535);
  expect(r2.startsWith("bad:")).toBe(true);
  expect((await J<{ x: number; y: number }>(`(() => { const s = window.__gpv.world.side.seatSpot(6); return { x: s.x, y: s.y }; })()`)).y).toBe(after.y);
  // kéo vào vùng quầy: bị từ chối
  const r3 = await drag(3, 1900, 1840);
  expect(r3.startsWith("bad:")).toBe(true);
  const r4 = await drag(3, 2215, 1500);
  expect(r4.startsWith("bad:")).toBe(true);   // sát cửa ra vào
  // tắt sắp xếp; khách vào, chủ quán vẫn bưng tới cả 10 ghế với bàn mới
  await J(`window.__gpv.boot.toggleArrange()`);
  expect(await J<boolean>(`window.__gpv.world.side.arrange`)).toBe(false);
  await J(`(() => { const w = window.__gpv.world; for (let i = 0; i < 400; i++) w.step(0.1); })()`);
  for (const seat of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const n = await J<number>(`(() => { const w = window.__gpv.world, it = w.interior; it.tripTo(${seat}, 'serve'); let n = 0; while (it.busy && n < 300) { w.step(0.1); n++; } return n; })()`);
    expect(n).toBeLessThan(250);
  }
  // đường đi của khách không xuyên bàn: mọi điểm trên đường tới 10 ghế nằm ngoài ô bàn (trừ điểm cuối là ghế)
  const bad = await J<number>(`(() => { const it = window.__gpv.world.side; let n = 0; for (let s = 0; s < 10; s++) { const pts = it.guestPath(s); for (let k = 0; k < pts.length - 2; k++) for (let f = 0; f <= 1; f += 0.1) { const p = { x: pts[k].x + (pts[k + 1].x - pts[k].x) * f, y: pts[k].y + (pts[k + 1].y - pts[k].y) * f }; if (p.y > 1480 && it.blocked(p.x, p.y)) n++; } } return n; })()`);
  expect(bad).toBe(0);
  expect(errs).toEqual([]);
});
