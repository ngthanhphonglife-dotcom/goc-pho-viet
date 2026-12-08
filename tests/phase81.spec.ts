import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 81 — Phố cũ hiện hình trong phố nhìn chéo: lịch tuần tra (CSGT đứng chốt, trật tự đô thị ghé kiểm tra xe), ki-ốt quán đối diện có anh Khang,
// xe trái cây Dì Chín, xe ôm chở khách, đi thẳng vào cửa là vào / ra quán.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;

async function start(page: Page, info: { project: { metadata?: { safe?: unknown } } }) {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, preiso: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(10)), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
  await G(page, "(step(5), 0)");
  return errors;
}
const npc = (id: string) => `it.npcState.find((n) => n.id === '${id}')`;

test("Phase 81: tuần tra, quán đối diện, xe trái cây, xe ôm hiện trong phố nhìn chéo", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await start(page, info);
  // trật tự đô thị ghé kiểm tra: QLTT đi tới trước xe cà phê
  await G(page, "(w.patrol.enabled = true, w.patrol.start('tratu', 'inspect'), step(3), 0)");
  expect(await G(page, "it.streetState.officers.tratu")).toBe("toStall");
  let d = 99;
  for (let k = 0; k < 30 && d > 0.3; k++) d = await G(page, `(step(20), Math.hypot(${npc("qltt")}.gx - 11.5, ${npc("qltt")}.gy - 4.5))`);
  expect(d).toBeLessThan(0.3);
  // CSGT vào ca: ra đứng ở vạch qua đường
  await G(page, "(t.set(1, H(7)), step(3), 0)");   // giờ cao điểm sáng: CSGT đứng chốt
  expect(await G(page, "it.streetState.officers.csgt")).toBe("post");
  let gx = 0;
  for (let k = 0; k < 40 && Math.abs(gx - 12.15) > 0.1; k++) gx = await G(page, `(step(20), ${npc("csgt")}.gx)`);
  expect(gx).toBeCloseTo(12.15, 1);
  // quán đối diện: ki-ốt hiện, có nút tương tác, chủ quán không đi xuyên qua
  await G(page, "(w.setRival('open', ''), w.setRival = () => {}, step(3), 0)");   // giữ nguyên giai đoạn (bình thường cốt truyện quyết định)
  expect(await G(page, "it.streetState.rival")).toBe("open");
  await G(page, "(it.hp = { gx: 17.7, gy: 11.65 }, it.free = true, step(3), 0)");
  expect(await G(page, "b.insideNear && b.insideNear.id")).toBe("rival");
  expect(await G(page, "it.street.extraBoxes.length")).toBeGreaterThan(0);
  // xe trái cây Dì Chín
  if (await G(page, "it.streetState.fruit")) {
    await G(page, "(it.hp = { gx: 11.2, gy: 19.8 }, step(3), 0)");
    expect(await G(page, "b.insideNear && b.insideNear.id")).toBe("fruit");
  }
  // xe ôm chở khách: phố nhìn chéo có thêm một xe ôm
  const n0 = await G(page, "it.street.vehs.filter((v) => v.kind === 'xeom').length");
  await G(page, "(it.xeomRide(), step(1), 0)");
  expect(await G(page, "it.street.vehs.filter((v) => v.kind === 'xeom').length")).toBeGreaterThanOrEqual(n0 + 1);
  expect(errors).toEqual([]);
});

test("Phase 81: đi thẳng vào cửa là vào quán, đi ra lối ra là ra phố", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await start(page, info);
  await G(page, "(st.update((d) => { d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), step(3), 0)");
  await G(page, "(it.hp = { gx: 7.9, gy: 3.5 }, it.free = true, it.roam = { x: -0.9, y: -0.45 }, 0)");
  await page.waitForFunction(() => { const w = (window as any).__gpv.world; w.step(0.1); return w.inside === true; }, undefined, { timeout: 20_000 });
  await G(page, "(it.roam = { x: 0, y: 0 }, step(5), 0)");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
  await G(page, "(it.hp = { gx: 7.0, gy: 3.5 }, it.free = true, it.roam = { x: 0.9, y: 0.45 }, 0)");
  await page.waitForFunction(() => { const w = (window as any).__gpv.world; w.step(0.1); return w.inside === false && w.outIso === true; }, undefined, { timeout: 20_000 });
  expect(errors).toEqual([]);
});
