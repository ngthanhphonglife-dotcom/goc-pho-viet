import { test, expect } from "@playwright/test";
import { boot } from "./helpers";
// Phase 73: chủ quán đi lại tự do trong quán bằng cần điều khiển, va chạm, tự tìm đường khi đi bưng món
async function enter(page: import("@playwright/test").Page) {
  await boot(page, undefined, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv, w = g.world; w.customers.autoSpawn = false; w.customers.clear(); g.time.set(1, 12*60); g.state.update((d) => { d.reputation = 90; d.repLevel = 3; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: ['table4','table5','pastry','kitchen','tranh','denlong','caycanh'] }; }); })()`);
  await page.waitForTimeout(500);
  await page.locator('[data-action="inside"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
}

test("Chủ quán đi tự do: cần điều khiển, không xuyên quầy / bàn, tìm đường tới bàn", async ({ page }) => {
  test.setTimeout(200_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  // dùng nhiều bàn để kiểm va chạm
  const walk = (x: number, y: number, secs: number) => page.evaluate(`(() => { const w = window.__gpv.world, it = w.interior; it.roam = { x: ${x}, y: ${y} }; for (let i = 0; i < ${secs * 10}; i++) w.step(0.1); it.roam = { x: 0, y: 0 }; w.step(0.1); return it.heroAt; })()`) as Promise<{ gx: number; gy: number }>;
  const home = await page.evaluate(`window.__gpv.world.interior.heroAt`) as { gx: number; gy: number };
  // 1) đi lên (gy giảm dần về phía tường trên) rồi sang phải: ra khỏi dải sau quầy
  const p1 = await walk(0, -1, 2);
  expect(p1.gy).toBeLessThan(home.gy - 0.5);
  const p2 = await walk(1, 0, 4);                      // phải màn hình = gx tăng, gy giảm
  expect(p2.gx).toBeGreaterThan(p1.gx + 1);
  // 2) quầy chắn: đi xuống màn hình (gx, gy cùng tăng) không xuyên qua quầy tới tủ mát
  const p3 = await walk(-1, 0, 6);                     // trái màn hình = gx giảm, gy tăng
  expect(p3.gx).toBeGreaterThan(0.25);
  // 3) khi bị chặn không lọt ra ngoài khu đất
  const p4 = await walk(0, 1, 12);
  expect(p4.gx).toBeLessThan(19.5); expect(p4.gy).toBeLessThan(32.7);   // Phase 75: khu đi lại mở ra cả phố, tới bờ sông
  // 4) tripTo từ chỗ đang đứng: đi đến bàn rồi đứng nguyên chỗ
  await page.evaluate(`window.__gpv.world.interior.tripTo(0, 'serve')`);
  const done = await page.evaluate(`(() => { const w = window.__gpv.world; for (let i = 0; i < 900 && w.interior.busy; i++) w.step(0.1); return !w.interior.busy; })()`);
  expect(done).toBe(true);
  // đang đi tự do nên đưa món xong đứng nguyên ở bàn (bàn 1: chỗ đứng (5.1, 4.85)), không tự về quầy
  const back = await page.evaluate(`window.__gpv.world.interior.heroAt`) as { gx: number; gy: number };
  expect(Math.hypot(back.gx - 5.1, back.gy - 4.85)).toBeLessThan(0.1);
  expect(Math.hypot(back.gx - home.gx, back.gy - home.gy)).toBeGreaterThan(2);
  expect(errs).toEqual([]);
});

test("Đứng gần khách chờ món thì hiện nút Phục vụ; bấm thì tự đưa món và đứng nguyên chỗ", async ({ page }) => {
  test.setTimeout(200_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  await page.evaluate(`(() => { const F = window.__gpv.boot.floor; F.rate = () => 0; F.spawn({ recipe: 'den', look: 'kh_vp1', type: 'office' }); for (let i=0;i<60;i++) window.__gpv.world.step(0.1); })()`);
  const info = await page.evaluate(`(() => { const F = window.__gpv.boot.floor, g = F.guests[0]; return { state: g.state, seat: g.seat, n: window.__gpv.world.interior.nearby(F.guests, []) }; })()`) as { state: string; seat: number; n: unknown };
  expect(info.state).toBe("order");
  expect(info.n).toBeNull();   // đang đứng ở quầy, xa bàn
  // đi tới gần bàn của khách: dùng tripTo(stay) giả lập bằng cách cho đi tự do rồi dịch tới ghế
  await page.evaluate(`(() => { const it = window.__gpv.world.interior; it.roam = { x: 0, y: -1 }; for (let i = 0; i < 20; i++) window.__gpv.world.step(0.1); it.roam = { x: 1, y: 0 }; for (let i = 0; i < 60; i++) window.__gpv.world.step(0.1); it.roam = { x: 0, y: 0 }; window.__gpv.world.step(0.1); })()`);
  for (let k = 0; k < 8; k++) {
    const n = await page.evaluate(`(() => { const F = window.__gpv.boot.floor; return window.__gpv.world.interior.nearby(F.guests, [...F.dirty]); })()`) as { label?: string } | null;
    if (n) break;
    await page.evaluate(`(() => { const it = window.__gpv.world.interior; it.roam = { x: 0.3, y: 1 }; for (let i = 0; i < 8; i++) window.__gpv.world.step(0.1); it.roam = { x: 0, y: 0 }; window.__gpv.world.step(0.1); })()`);
  }
  const near = await page.evaluate(`(() => { const F = window.__gpv.boot.floor; return window.__gpv.world.interior.nearby(F.guests, [...F.dirty]); })()`) as { kind: string; label: string } | null;
  test.info().annotations.push({ type: "near", description: JSON.stringify(near) });
  expect(near?.kind).toBe("guest");
  expect(near?.label).toMatch(/^Phục vụ bàn \d$/);
  // nút tương tác trên màn hình hiện đúng chữ; bấm thì mở pha món (chưa có món pha sẵn)
  await page.waitForTimeout(300);
  const btn = page.locator('[data-name="InteractButton"]');
  await expect(btn).toBeVisible();
  await expect(btn).toContainText("Phục vụ bàn");
  await btn.tap();
  await page.waitForFunction(() => !!(window as any).__gpv.boot.brewingFor, null, { timeout: 15000 });
  expect(errs).toEqual([]);
});

test("Bảng phiếu món: mỗi khách chờ món một phiếu, chạm phiếu thì đi phục vụ bàn đó", async ({ page }) => {
  test.setTimeout(200_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  await page.evaluate(`(() => { const F = window.__gpv.boot.floor; F.rate = () => 0; F.spawn({ recipe: 'den', look: 'kh_vp1', type: 'office' }); F.spawn({ recipe: 'sua', look: 'sv1', type: 'student' }); for (let i=0;i<60;i++) window.__gpv.world.step(0.1); })()`);
  await page.waitForTimeout(500);
  const tickets = page.locator('[data-name="Tickets"] .ticket');
  await expect(tickets).toHaveCount(2);
  await expect(tickets.first()).toContainText("Bàn");
  const box = (await page.locator('[data-name="Tickets"]').boundingBox())!;
  const vp = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
  await page.screenshot({ path: "docs/screens/quan_phieu_mon.png" });
  await tickets.first().tap();
  await page.waitForFunction(() => !!(window as any).__gpv.boot.brewingFor, null, { timeout: 15000 });
  expect(errs).toEqual([]);
});


test("Người phụ / phục vụ đi ra bàn rồi về chỗ; chủ quán tăng tốc êm", async ({ page }) => {
  test.setTimeout(120_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  await page.evaluate(`window.__gpv.state.update((d) => { d.cafe.waiter = true; d.cafe.waiterPaid = d.day; })`);
  await page.waitForTimeout(600);
  const r = await page.evaluate(`(() => { const w = window.__gpv.world, it = w.interior; w.step(0.1);
    it.errand("waiter", 0, "serve");
    const started = it.npc.size; let maxD = 0, steps = 0;
    for (; steps < 300 && it.npc.size; steps++) { w.step(0.1); const n = it.npc.get("waiter"); if (n) maxD = Math.max(maxD, Math.hypot(n.pos.gx - 2.2, n.pos.gy - 0.5)); }
    // tăng tốc êm: bước đầu tiên ngắn hơn bước thứ 10
    it.roam = { x: 1, y: 0 }; const a = it.heroAt; w.step(0.05); const b = it.heroAt; for (let i = 0; i < 8; i++) w.step(0.05); const c = it.heroAt; w.step(0.05); const d = it.heroAt;
    return { started, ended: it.npc.size, maxD, step1: Math.hypot(b.gx - a.gx, b.gy - a.gy), step10: Math.hypot(d.gx - c.gx, d.gy - c.gy) }; })()`) as { started: number; ended: number; maxD: number; step1: number; step10: number };
  expect(r.started).toBe(1);
  expect(r.ended).toBe(0);
  expect(r.maxD).toBeGreaterThan(1.5);
  expect(r.step1).toBeLessThan(r.step10);
  expect(errs).toEqual([]);
});

test("Luồng thật: có ly pha sẵn và khách chờ thì phục vụ đi ra bàn (thấy di chuyển), người phụ pha xong thì mang ra", async ({ page }) => {
  test.setTimeout(120_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  await page.evaluate(`window.__gpv.state.update((d) => { d.money = 10_000_000; d.cafe.waiter = true; d.cafe.waiterPaid = d.day; })`);
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());   // hết hiệu ứng chuyển cảnh thì đồng hồ quán mới chạy
  const r = await page.evaluate(`(() => { const g = window.__gpv, w = g.world, b = g.boot, F = b.floor, it = w.interior;
    F.spawn({ recipe: 'den', look: 'sv1', type: 'student' });
    for (let i = 0; i < 80; i++) w.step(0.1);              // khách vào, ngồi, gọi món
    b.biz.addReady('den', 3);
    let seen = 0, maxD = 0, served = 0;
    for (let i = 0; i < 300; i++) { w.step(0.1); const n = it.npc.get('waiter'); if (n) { seen++; maxD = Math.max(maxD, Math.hypot(n.pos.gx - 2.2, n.pos.gy - 0.5)); } }
    return { seen, maxD, served: window.__gpv.state.value.today?.floor?.served ?? 0, errands: it.npc.size }; })()`) as { seen: number; maxD: number; served: number; errands: number };
  expect(r.seen, JSON.stringify(r)).toBeGreaterThan(5);
  expect(r.maxD).toBeGreaterThan(1.5);
  expect(r.served, JSON.stringify(r)).toBeGreaterThanOrEqual(1);
  expect(errs).toEqual([]);
});
