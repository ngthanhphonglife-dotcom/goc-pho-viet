import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.34 — Góp ý 07/10: phố thoáng hơn; người và xe vi phạm đi tới rồi đi khuất (không tự hiện ra / biến mất); bỏ đèn và người băng qua ở vạch trước quầy;
// bỏ xe trái cây; đổi tên khu phố thành Hiên Nhà.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, W = g.world.law, T = g.world.traffic, SG = g.world.signals, st = g.state, s = g.state.value, J = g.JUNCTION;
  const until = (stage, max = 900) => { for (let i = 0; i < max; i++) { const x = W.state; if ((stage === null && !x) || (x && x.stage === stage)) return true; w.step(0.2); } return false; };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
test.setTimeout(240_000);

test("0.34: phố thoáng, chỉ còn cụm đèn ở ngã ba, không còn người băng qua rồi biến mất, không còn xe trái cây, tên phố mới", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, traffic: true, lights: true, forces: true, crowd: true, calm: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  // --- đèn: ngã ba có đèn; vạch trước quầy không còn đèn, không còn người băng qua, xe không dừng ở đó nữa ---
  expect(await G(page, "[SG.enabled, w.crossing.enabled, w.crossing.state.visible, w.crossers.enabled, w.crossers.list.length, T.stops.length - w.playerStops.length, T.stops[0].near === J.stopNear, w.law.stops().length - w.playerStops.length]")).toEqual([true, false, false, false, 0, 1, true, 1]);
  // --- độ đông: xe còn 60%, người qua đường còn khoảng hai phần ba ---
  expect(await G(page, "[T.density, w.life.calm, w.law.walkIn]")).toEqual([0.6, 0.67, true]);
  await G(page, "(g.time.set(1, 8 * 60), 0)");
  const busy = await G(page, "(() => { let mv = 0, mc = 0; for (let i = 0; i < 900; i++) { w.step(0.2); mv = Math.max(mv, T.vehicles.length); mc = Math.max(mc, w.life.crowd.length); } return [mv, mc]; })()");
  expect(busy[0], `giờ cao điểm nhiều nhất ${busy[0]} xe trên cả con phố dài`).toBeLessThanOrEqual(14);
  expect(busy[1]).toBeLessThanOrEqual(Math.round(6 * 0.67 * (await G(page, "w.life.crowdScale"))));
  // --- không còn xe trái cây và Dì Chín ---
  expect(await G(page, "[w.meta.props.some((p) => p.id === 'fruit_cart'), w.meta.hotspots.some((h) => h.id === 'fruit'), !!w.life.agent('dichin'), g.law.people ? 0 : 0]")).toEqual([false, false, false, 0]);
  // --- tên mới: Phố / Chợ / Công viên Hiên Nhà; không còn chữ "Hoa Sữa" ở biển hiệu, bảng, điểm chạm ---
  const names = await G(page, "JSON.stringify([w.meta.hotspots.map((h) => h.name), g.boot.areas?.zones?.map?.((z) => z.name) ?? []])");
  expect(names).not.toContain("Hoa Sữa");
  expect(names).toContain("Hiên Nhà");
  await page.locator('[data-action="map"]').tap().catch(() => {});
  expect(errors).toEqual([]);
});

test("0.34: xe đậu sai chỗ chạy từ đầu phố tới rồi mới bị nhắc; người vi phạm đi bộ tới, xong việc đi khuất hẳn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, lights: true, forces: true, calm: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await G(page, "(b.lawAuto = false, W.clear(), 0)");
  // --- xe hơi đậu sai: xuất phát ngoài đầu phố, chạy dưới lòng đường, tới nơi tấp sát lề rồi biển đỏ mới hiện ---
  const a = await G(page, "(() => { b.stageLaw('quan', 'park'); const s0 = W.state; const first = [s0.stage, s0.x < 0, s0.car]; let moved = 0, last = s0.x, back = false; for (let i = 0; i < 400 && W.state.stage === 'arrive'; i++) { w.step(0.2); const x = W.state.x; if (x < last - 0.01) back = true; moved += Math.max(0, x - last); last = x; } return [first, W.state.stage, moved > 400, back, W.state.y]; })()");
  expect(a).toEqual([["arrive", true, true], "notice", true, false, 1938]);
  await page.screenshot({ path: shot(info, "xe_dau_sai_cho") });
  expect(await G(page, "(until('handling'), [W.state.stage, W.state.result.length > 0])")).toEqual(["handling", true]);
  await G(page, "(until(null), 0)");
  // --- người băng qua đường sai chỗ: đi bộ từ đầu phố vào, bước xuống lòng đường rồi mới bị nhắc ---
  const p = await G(page, "(() => { b.stageLaw('hocsinh', 'jaywalk'); const s0 = W.state; const far = Math.abs(s0.actorAt.x - s0.x) > 300; const anim0 = s0.actorAt.anim; until('notice'); const s1 = W.state; return [s0.stage, far, anim0, s1.actorAt.x === s1.x, s1.actorAt.y, s1.actorAt.anim]; })()");
  expect(p).toEqual(["arrive", true, "walk", true, 1880, "idle"]);
  // xong việc: người vi phạm còn trong khung nhìn thì cảnh chưa bị dọn (không biến mất trước mắt)
  const q = await G(page, "(() => { until('leaving'); let seen = 0, vanished = false; for (let i = 0; i < 1500 && W.state; i++) { const x = W.state.actorAt.x; w.step(0.2); if (!W.state && W.inView(x) && x > 0 && x < W.worldWidth) vanished = true; seen++; } return [vanished, !W.state, seen > 5]; })()");
  expect(q).toEqual([false, true, true]);
  expect(errors).toEqual([]);
});
