import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.35 phần 2 — Đủ các tầng lớp trên phố: mỗi nhóm có giờ ra đường và thói quen riêng; chú Bảy xe ôm chờ khách, chở khách đi rồi quay lại.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, M = g.world.minds, L = g.world.life, T = g.world.traffic, st = g.state, s = g.state.value;
  const step = (sec) => { for (let i = 0; i < sec * 5; i++) w.step(0.2); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
test.setTimeout(240_000);

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await page.waitForTimeout(400);
}

test("0.35: người qua đường thuộc các tầng lớp — giờ ra đường, đi cặp, chụp ảnh, rao bán, rao mua ve chai, người vội không tán gẫu", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, crowd: true, minds: true, classes: true, hud: true } as any);
  await newGame(page);
  // giờ nào nhóm nấy: 6:30 sáng toàn người đi ca / đi học / người trong xóm; 15:00 có khách du lịch, shipper
  const dist = await G(page, `(() => { const out = {}; for (const m of [6 * 60 + 30, 15 * 60]) { const n = {}; for (let i = 0; i < 400; i++) { L.minute = m; const p = L.spawnPasser(true); if (!p) { L.crowd.splice(0).forEach((q) => { M.remove(q.c); q.c.destroy(); }); continue; } n[p.cls.id] = (n[p.cls.id] || 0) + 1; } out[m] = n; L.crowd.splice(0).forEach((q) => { M.remove(q.c); q.c.parent && q.c.parent.removeChild(q.c); q.c.destroy(); }); } return out; })()`);
  const am = dist[390], pm = dist[900];
  expect(Object.keys(am).sort(), "6:30 sáng").toEqual(expect.arrayContaining(["worker", "pupil"]));
  expect(am.tourist ?? 0).toBe(0);
  expect(pm.tourist ?? 0).toBeGreaterThan(0);
  expect(pm.pupil ?? 0).toBe(0);
  await G(page, "(g.time.set(1, 10 * 60), w.centerOn(1500, false), L.crowd.splice(0).forEach((q) => { M.remove(q.c); q.c.parent && q.c.parent.removeChild(q.c); q.c.destroy(); }), 0)");
  // khách du lịch: tới lúc thì dừng lại chụp ảnh, có bong bóng
  const tour = await G(page, "(() => { const p = L.spawnPasser(true, 'tourist'); p.c.wx = 1300; p.t = 0; step(0.4); const snap = L.crowdSnapshot().find((x) => x.x === p.c.wx); return [p.cls.id, snap.paused, p.c.anim, M.shown.some((b) => b.text.includes('Chụp'))]; })()");
  expect(tour).toEqual(["tourist", true, "idle", true]);
  // đồng nát đi chậm, rao mua ve chai
  const rec = await G(page, "(() => { const p = L.spawnPasser(true, 'recycler'); p.c.wx = 1700; p.t = 0; step(0.4); return [p.cls.habit, p.speed < 75, M.shown.some((b) => b.text.includes('ve chai') || b.text.includes('giấy vụn'))]; })()");
  expect(rec).toEqual(["call", true, true]);
  // bán xôi: gặp người thì dừng lại mời
  const sell = await G(page, "(() => { L.crowd.splice(0).forEach((q) => { M.remove(q.c); q.c.parent && q.c.parent.removeChild(q.c); q.c.destroy(); }); M.list.forEach((m) => { m.sayT = 0; }); const a = L.spawnPasser(true, 'office'); a.c.wx = 2100; a.speed = 0; const p = L.spawnPasser(false, 'vendor'); p.c.wx = 2160; p.c.wy = a.c.wy; p.t = 0; step(0.4); return [p.c.anim, p.c.dir, M.shown.some((b) => b.text === 'Mua xôi ăn sáng không con?')]; })()");
  expect(sell).toEqual(["talk", -1, true]);
  // sinh viên hay đi thành cặp, đi cùng tốc độ, sát nhau
  const pair = await G(page, "(() => { for (let i = 0; i < 30; i++) { L.crowd.splice(0).forEach((q) => { M.remove(q.c); q.c.parent && q.c.parent.removeChild(q.c); q.c.destroy(); }); const p = L.spawnPasser(true, 'student'); if (p && p.buddy) return [p.buddy.speed === p.speed, Math.abs(p.buddy.c.wx - p.c.wx) < 120, p.buddy.c.dir === p.c.dir, p.buddy.cls.id]; } return null; })()");
  expect(pair).toEqual([true, true, true, "student"]);
  // người vội (đi ca, giao hàng) và người nghe điện thoại không dừng lại tán gẫu
  expect(await G(page, "(() => { L.crowd.splice(0).forEach((q) => { M.remove(q.c); q.c.parent && q.c.parent.removeChild(q.c); q.c.destroy(); }); const p = L.spawnPasser(true, 'worker'), q = L.spawnPasser(true, 'business'), r = L.spawnPasser(true, 'student'); return [M.of(p.c).cool > 1000, M.of(q.c).cool > 1000, M.of(r.c).cool < 1000]; })()")).toEqual([true, true, true]);
  await G(page, "(step(1), 0)");
  await page.screenshot({ path: shot(info, "cac_tang_lop") });
  expect(errors).toEqual([]);
});

test("0.35: chú Bảy xe ôm chờ khách sát lề, có khách thì chở đi theo làn xe, một lúc sau quay lại; tối về nhà", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, crowd: true, traffic: true, minds: true, classes: true, hud: true } as any);
  await newGame(page);
  await G(page, "(g.time.set(1, 9 * 60), step(2), 0)");
  const a0 = await G(page, "(() => { const a = L.agent('xeom'); const bike = w.actors.children.find((c) => c.label === 'xeom:bike'); return [a.away, a.c.visible, Math.round(a.c.wx), Math.round(a.c.wy), !!bike && bike.visible, w.xeom.riding]; })()");
  expect(a0).toEqual([false, true, 2380, 1790, true, 0]);
  await G(page, "(w.centerOn(2380, false), step(0.4), 0)");
  await page.screenshot({ path: shot(info, "xe_om") });
  // có khách: khách lên xe, chú biến khỏi chỗ chờ, một chiếc xe máy chạy ra làn gần
  const r = await G(page, "(() => { const p = L.spawnPasser(true, 'neighbor'); p.c.wx = 2420; const n0 = T.vehicles.length; const ok = w.xeomRide(p.c); const v = T.vehicles[T.vehicles.length - 1]; return [ok, L.crowd.includes(p), L.agent('xeom').c.visible, T.vehicles.length - n0, v && Math.abs(v.x - 2490) < 5, w.xeom.rides]; })()");
  expect(r).toEqual([true, false, false, 1, true, 1]);
  expect(await G(page, "(step(3), w.actors.children.find((c) => c.label === 'xeom:bike').visible)")).toBe(false);
  await G(page, "(step(70), 0)");
  expect(await G(page, "[L.agent('xeom').c.visible, w.xeom.riding <= 0, w.actors.children.find((c) => c.label === 'xeom:bike').visible]")).toEqual([true, true, true]);
  // tối về nhà: không còn ở góc chờ, xe cũng đi theo
  await G(page, "(g.time.set(1, 22 * 60), step(30), 0)");
  expect(await G(page, "[L.agent('xeom').away, w.actors.children.find((c) => c.label === 'xeom:bike').visible]")).toEqual([true, false]);
  expect(errors).toEqual([]);
});
