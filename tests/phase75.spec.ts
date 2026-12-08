import { test, expect } from "@playwright/test";
import { boot } from "./helpers";
// Phase 75: phố nhìn chéo liền với quán — đi bộ ra phố, xe cộ / người đi bộ chuyển động, va chạm nhà và bờ sông
async function enter(page: import("@playwright/test").Page, minute = 12 * 60) {
  await boot(page, undefined, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.evaluate(`(() => { const g = window.__gpv, w = g.world; w.customers.autoSpawn = false; w.customers.clear(); g.time.set(1, ${minute}); g.state.update((d) => { d.reputation = 90; d.repLevel = 3; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: [] }; }); })()`);
  // Phase 77: phố và quán là hai cảnh riêng — Ra phố (quán đã khai trương) là cảnh phố nhìn chéo
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
}
const walk = (page: import("@playwright/test").Page, x: number, y: number, secs: number) => page.evaluate(`(() => { const w = window.__gpv.world, it = w.interior; it.roam = { x: ${x}, y: ${y} }; for (let i = 0; i < ${secs * 10}; i++) w.step(0.1); it.roam = { x: 0, y: 0 }; w.step(0.1); return it.heroAt; })()`) as Promise<{ gx: number; gy: number }>;

test("Đi bộ ngoài phố: mặt tiền quán đặc, sang đường, tới bờ sông; camera đi theo; không xuyên nhà", async ({ page }) => {
  test.setTimeout(200_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  await page.evaluate(`(() => { const it = window.__gpv.world.interior; it.hp = { gx: 8.6, gy: 1.6 }; it.free = true; })()`);   // Phase 81: đẩy thẳng vào cửa (gy 3..4) là vào quán, nên thử tường cạnh cửa
  const cam0 = await page.evaluate(`({ ...window.__gpv.world.interior.cam })`) as { x: number; y: number };
  const pw = await walk(page, -0.894, -0.447, 1.5);      // đi vào mặt tiền quán: bị chặn, không xuyên vào phòng quán
  expect(pw.gx).toBeGreaterThan(7.1);
  expect(await page.evaluate(`window.__gpv.world.interior.root.visible && window.__gpv.world.outIso`)).toBe(true);
  await page.evaluate(`(() => { const it = window.__gpv.world.interior; it.hp = { gx: 12.3, gy: 7 }; })()`);
  const p2 = await walk(page, 0.894, 0.447, 5);          // qua đường, công viên, dừng ở lan can bờ sông
  expect(p2.gx).toBeGreaterThan(20.8); expect(p2.gx).toBeLessThan(21.5);
  const cam1 = await page.evaluate(`({ ...window.__gpv.world.interior.cam })`) as { x: number; y: number };
  expect(Math.hypot(cam1.x - cam0.x, cam1.y - cam0.y)).toBeGreaterThan(150);   // camera đã đi theo chủ quán
  // dọc phố theo +gy trên lòng đường, đi xa dần về phía cuối phố
  await page.evaluate(`(() => { const it = window.__gpv.world.interior; it.hp = { gx: 12.4, gy: 12 }; })()`);
  const p3 = await walk(page, -0.894, 0.447, 9);
  expect(p3.gy).toBeGreaterThan(24); expect(p3.gy).toBeLessThan(32.7);
  // nhà phố chặn: đi từ sân trước sang trái (gx giảm) tại gy 14 thì dừng ở mặt tiền nhà
  await page.evaluate(`(() => { const it = window.__gpv.world.interior; it.hp = { gx: 10, gy: 11.4 }; })()`);
  const p4 = await walk(page, -0.894, -0.447, 4);
  expect(p4.gx).toBeGreaterThan(8.1);
  expect(errs).toEqual([]);
});

test("Phố sống động: xe chạy, người đi bộ, nước, thuyền; xe nhường chủ quán đứng giữa đường", async ({ page }) => {
  test.setTimeout(200_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page);
  const snap = () => page.evaluate(`(() => { const s = window.__gpv.world.interior.street; return { v: s.vehs.map((v) => v.gy), p: s.peds.map((p) => p.gy + p.gx), b: s.boats.map((b) => b.gy) }; })()`) as Promise<{ v: number[]; p: number[]; b: number[] }>;
  const a = await snap();
  await page.evaluate(`(() => { const w = window.__gpv.world; for (let i = 0; i < 30; i++) w.step(0.1); })()`);
  const b = await snap();
  expect(a.v.length).toBeGreaterThanOrEqual(5);
  expect(a.p.length).toBeGreaterThanOrEqual(8);
  expect(a.b.length).toBeGreaterThanOrEqual(2);
  expect(b.p.filter((x, i) => Math.abs(x - a.p[i]) > 0.3).length).toBeGreaterThanOrEqual(4);   // người đi bộ có đi
  expect(b.b.filter((x, i) => Math.abs(x - a.b[i]) > 0.3).length).toBeGreaterThanOrEqual(1);    // thuyền trôi
  // chủ quán đứng giữa làn xuống: xe không đâm xuyên qua (dừng cách ít nhất 0,4 ô phía sau)
  await page.evaluate(`(() => { const w = window.__gpv.world, it = w.interior; it.hp = { gx: 12.75, gy: 5 }; it.free = true; for (let i = 0; i < 400; i++) w.step(0.1); })()`);
  const gap = await page.evaluate(`(() => { const s = window.__gpv.world.interior.street; const near = s.vehs.filter((v) => v.dir > 0 && v.gy < 5 + 0.2 && v.gy > 5 - 6).map((v) => 5 - v.gy - v.len / 2); return near.length ? Math.min(...near) : 9; })()`) as number;
  expect(gap).toBeGreaterThan(0.1);
  expect(errs).toEqual([]);
});

test("Ban đêm đèn đường sáng, ban ngày tắt", async ({ page }) => {
  test.setTimeout(200_000);
  await enter(page, 12 * 60);
  const day = await page.evaluate(`(() => { const w = window.__gpv.world; for (let i = 0; i < 5; i++) w.step(0.1); return w.interior.street.lamps.filter((l) => l.g.visible).length; })()`) as number;
  expect(day).toBe(0);
  await page.evaluate(`window.__gpv.time.set(1, 21*60)`);
  const night = await page.evaluate(`(() => { const w = window.__gpv.world; for (let i = 0; i < 5; i++) w.step(0.1); return w.interior.street.lamps.filter((l) => l.g.visible && l.g.alpha > 0.5).length; })()`) as number;
  expect(night).toBeGreaterThan(6);
});

test("Điểm tương tác ngoài phố: đứng gần tiệm / bảng tin thì mở bảng cũ, gần bờ sông thì chơi chill tại chỗ", async ({ page }) => {
  test.setTimeout(200_000);
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await enter(page, 20 * 60);
  const at = (gx: number, gy: number) => page.evaluate(`(() => { const g = window.__gpv, w = g.world, it = w.interior; window.__v = null; window.__c = null; g.boot.visit = (h) => { window.__v = h.id; }; g.boot.playChill = (id, st) => { window.__c = [id, st]; }; it.hp = { gx: ${gx}, gy: ${gy} }; it.free = true; for (let i = 0; i < 3; i++) w.step(0.1); const n = it.nearby([], [], 20 * 60); if (n) g.boot.insideNear = n; g.boot.interiorInteract(); return { n, v: window.__v, c: window.__c }; })()`) as Promise<{ n: { kind: string; id: string; hot?: string; chill?: string } | null; v: string | null; c: [string, boolean] | null }>;
  const coba = await at(9.4, 18.5);   // tạp hoá Cô Ba (nhà thứ ba phía vườn)
  expect(coba.n?.kind).toBe("poi");
  expect(coba.v).toBe(coba.n?.hot);
  const fish = await at(21.0, 7.0);
  expect(fish.n?.chill).toBe("fish");
  expect(fish.c).toEqual(["fish", true]);
  const none = await at(12.5, 0);
  expect(none.n).toBeNull();
  expect(errs).toEqual([]);
});
