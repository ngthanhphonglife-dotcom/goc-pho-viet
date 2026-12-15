import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 77 — Tách hai cảnh: Ra phố chỉ có phố (quán là mặt tiền đặc có cửa), Vào quán chỉ có phòng quán (có lối ra phố).

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const scene = (page: Page) => G(page, "({ street: it.street.shown, floor: it.floorG.renderable, wall: it.wall.renderable, out: it.outObjs.filter((o) => o.renderable).length, room: it.roomObjs.filter((o) => o.renderable).length, nOut: it.outObjs.length, nRoom: it.roomObjs.length })");

test("Phase 77: ngoài phố và trong quán là hai cảnh riêng, đi qua cửa để đổi cảnh", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(cs.autoSpawn = false, cs.clear(), st.update((d) => { d.reputation = 80; d.repLevel = 3; d.money = 5_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), t.set(1, H(10)), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());

  // ngoài phố: phố + mặt tiền quán + sân hiên hiện; sàn, tường, bàn ghế trong quán ẩn
  const o = await scene(page);
  expect(o.street).toBe(true); expect(o.floor).toBe(false); expect(o.wall).toBe(false);
  expect(o.nOut).toBeGreaterThan(10); expect(o.out).toBe(o.nOut); expect(o.room).toBe(0);
  // mặt tiền quán đặc: đi vào quán qua tường bị chặn
  await G(page, "(it.hp = { gx: 8.6, gy: 1.2 }, it.free = true, it.roam = { x: -0.894, y: -0.447 }, 0)");
  await G(page, "(step(20), it.roam = { x: 0, y: 0 }, 0)");
  expect((await G(page, "it.heroAt")).gx).toBeGreaterThan(7.1);
  // đứng trước cửa: nút tương tác là "Vào quán"
  await G(page, "(it.hp = { gx: 7.6, gy: 3.5 }, it.free = true, step(3), 0)");
  expect(await G(page, "b.insideNear")).toEqual({ kind: "door", label: "Vào quán" });
  await G(page, "(b.interiorInteract(), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true, undefined, { timeout: 20_000 });
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);

  // trong quán: chỉ có phòng quán
  const i = await scene(page);
  expect(i.street).toBe(false); expect(i.floor).toBe(true); expect(i.wall).toBe(true);
  expect(i.out).toBe(0); expect(i.room).toBe(i.nRoom); expect(i.nRoom).toBeGreaterThan(10);
  // camera chỉ nhìn phòng quán (không còn kéo ra phố)
  await G(page, "(it.panBy(-4000, 0), it.panBy(0, -4000), 0)");
  const cam = await G(page, "({ ...it.cam })");
  expect(cam.x).toBeGreaterThan(400); expect(cam.x).toBeLessThan(700);
  // chủ quán chỉ đi trong phòng: đi hết mặt phải qua lối ra cũng không ra tới sân hiên
  await G(page, "(it.hp = { gx: 9.6, gy: 3.5 }, it.free = true, it.roam = { x: 0.894, y: 0.447 }, 0)");
  await G(page, "(step(30), it.roam = { x: 0, y: 0 }, step(2), 0)");
  const hp = await G(page, "it.heroAt");
  expect(hp.gx).toBeGreaterThan(10.2); expect(hp.gx).toBeLessThan(10.9);
  expect(await G(page, "b.insideNear")).toEqual({ kind: "door", label: "Ra phố" });
  await G(page, "(b.interiorInteract(), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 20_000 });
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
  const o2 = await scene(page);
  expect(o2.street).toBe(true); expect(o2.floor).toBe(false);
  expect(errors).toEqual([]);
});
