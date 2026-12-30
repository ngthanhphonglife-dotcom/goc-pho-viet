import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.35 — Cư dân có bộ óc: nhu cầu tăng theo giờ, tự chọn việc (ghé quầy, đi mua đồ, trò chuyện, về nghỉ), nhớ quán phục vụ ra sao, kể lại cho người khác.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, M = g.world.minds, L = g.world.life, C = g.world.customers, st = g.state, s = g.state.value;
  const step = (sec) => { for (let i = 0; i < sec * 5; i++) w.step(0.2); };
  const mind = (id) => M.get(id);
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

test("0.35: cư dân tự ghé quầy khi thèm cà phê, nhớ được phục vụ ra sao, rồi đi tiếp trên phố", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, customers: true, minds: true, hud: true } as any);
  await newGame(page);
  expect(await G(page, "[M.enabled, ['hoang', 'lan', 'nam', 'minh'].map((id) => !!mind(id)), M.list.filter((m) => m.named).length]")).toEqual([true, [true, true, true, true], 13]);
  // nhu cầu tăng theo giờ (buổi sáng thèm cà phê nhanh hơn)
  const d = await G(page, "(() => { M.minute = 8 * 60; const m = mind('hoang'); m.needs.coffee = 10; M.tick(8 * 60 + 30); return m.needs.coffee - 10; })()");
  expect(d).toBeCloseTo(30 * 0.11 * 1.8, 1);
  // thèm cà phê → tự vào hàng chờ trước quầy, người trên phố ẩn đi, khách mang đúng hình người đó
  await G(page, "(C.autoSpawn = true, C.rate = () => 0.0001, (() => { for (const x of M.list) { x.needs.coffee = 0; x.needs.hunger = 0; x.needs.tired = 0; } const m = mind('hoang'); m.needs.coffee = 99; m.c.wx = 1500; m.c.visible = true; })(), 0)");
  await G(page, "(step(1), 0)");
  const q = await G(page, "[mind('hoang').plan && mind('hoang').plan.kind, mind('hoang').c.visible, C.list.filter((c) => c.who === 'hoang').map((c) => [c.look, c.type]), M.orders]");
  expect(q).toEqual(["coffee", false, [["hoang", "casual"]], 1]);
  // phục vụ ngon → cảm nhận +1; xong thì hiện lại trên phố, đi tiếp
  await G(page, "(step(25), 0)");
  const uid = await G(page, "C.front && C.front.who === 'hoang' ? C.front.uid : (C.list.find((c) => c.who === 'hoang') || {}).uid");
  await G(page, `(() => { const f = C.front; if (f && f.uid === ${uid}) C.serve(${uid}, 'happy'); else { const cu = C.list.find((c) => c.uid === ${uid}); C.queue.splice(C.queue.indexOf(cu), 1); C.queue.unshift(cu); cu.state = 'waiting'; cu.path = []; C.serve(${uid}, 'happy'); } })()`);
  await G(page, "(step(4), 0)");
  expect(await G(page, "[mind('hoang').opinion, mind('hoang').plan, mind('hoang').c.visible, mind('hoang').needs.coffee < 15, C.list.some((c) => c.who === 'hoang'), s.minds.hoang.op]")).toEqual([1, null, true, true, false, 1]);
  // mỗi ngày tối đa 2 lần; đã đủ thì không ghé nữa và nghĩ "đủ cà phê"
  await G(page, "(mind('hoang').coffees = 2, mind('hoang').needs.coffee = 99, step(1), 0)");
  expect(await G(page, "[mind('hoang').plan, M.thought(mind('hoang'))]")).toEqual([null, "Hôm nay uống đủ cà phê rồi."]);
  // để khách chờ tới bỏ đi → cảm nhận −2, lần sau nghĩ tới chỗ khác
  await G(page, "(mind('lan').needs.coffee = 99, mind('lan').c.wx = 1700, window.__gpv.world.life.agent('lan').rest = 0, step(1), 0)");
  await G(page, "(() => { const cu = C.list.find((c) => c.who === 'lan'); cu.state = 'waiting'; cu.path = []; cu.patience = 0.01; })()");
  await G(page, "(step(5), 0)");
  expect(await G(page, "[mind('lan').opinion, mind('lan').c.visible, mind('lan').last.includes('bỏ đi')]")).toEqual([-2, true, true]);
  expect(errors).toEqual([]);
});

test("0.35: hai người gặp nhau thì dừng lại trò chuyện có bong bóng; lời khen về quán lan sang người nghe và cộng uy tín; đói thì ghé Cô Ba", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, minds: true, hud: true } as any);
  await newGame(page);
  await G(page, "(g.time.set(1, 9 * 60), w.centerOn(1500, false), 0)");
  // đặt hai người đi ngược chiều, gần nhau, đều muốn nói chuyện; một người rất thích quán
  await G(page, "(() => { const a = mind('nam'), b = mind('minh'); a.c.wx = 3050; a.c.wy = 1754; a.c.dir = 1; b.c.wx = 3160; b.c.wy = 1760; b.c.dir = -1; a.needs = { hunger: 0, coffee: 0, tired: 0, social: 90 }; b.needs = { hunger: 0, coffee: 0, tired: 0, social: 90 }; a.cool = b.cool = 0; a.opinion = 3; b.opinion = 0; a.plan = b.plan = null; L.agent('nam').rest = 0; L.agent('minh').rest = 0; a.c.reacting = b.c.reacting = 0; for (const m of M.list) if (m !== a && m !== b) { m.needs.social = 0; m.cool = 999; if (m.plan && m.plan.kind === 'chat') m.plan = null; } })()");
  const rep0 = await G(page, "s.reputation");
  await G(page, "(step(1.2), 0)");
  expect(await G(page, "[mind('nam').plan && mind('nam').plan.kind, mind('minh').plan && mind('minh').plan.kind, M.chats]")).toEqual(["chat", "chat", 1]);
  await G(page, "(step(2.4), 0)");
  const mid = await G(page, "(() => { const a = mind('nam').c, b = mind('minh').c; return [Math.abs(a.wx - b.wx) < 90, a.dir === Math.sign(b.wx - a.wx), b.dir === Math.sign(a.wx - b.wx), M.shown.length >= 1]; })()");
  expect(mid, "đứng gần, quay mặt vào nhau, có bong bóng").toEqual([true, true, true, true]);
  await page.screenshot({ path: shot(info, "cu_dan_tro_chuyen") });
  await G(page, "(step(10), 0)");
  const after = await G(page, "[mind('nam').plan, mind('minh').plan, mind('minh').opinion, mind('nam').friends.minh, mind('minh').friends.nam, s.reputation]");
  expect(after).toEqual([null, null, 1, 1, 1, rep0 + 1]);
  await expect(page.locator(".toast")).toContainText("Có người khen quán bạn");
  // đói bụng, gần tạp hoá → đi tới trước tạp hoá Cô Ba, đứng mua rồi đi tiếp
  const gx = await G(page, "M.grocery()");
  expect(gx).not.toBeNull();
  await G(page, `(() => { const m = mind('lan'); m.plan = null; m.c.wx = ${gx} - 400; m.c.dir = 1; m.c.visible = true; m.needs.hunger = 95; m.money = 50000; m.needs.coffee = 0; m.needs.social = 0; })()`);
  await G(page, "(step(1), 0)");
  expect(await G(page, "mind('lan').plan && mind('lan').plan.kind")).toBe("errand");
  await G(page, "(step(12), 0)");
  expect(await G(page, "[mind('lan').plan, mind('lan').needs.hunger < 15, mind('lan').money, M.errands]")).toEqual([null, true, 30000, 1]);
  // chạm vào một người: câu đầu là điều họ đang nghĩ
  await G(page, "(mind('hoang').plan = null, mind('hoang').needs = { hunger: 10, coffee: 95, tired: 0, social: 0 }, mind('hoang').coffees = 0, 0)");
  expect(await G(page, "M.thought(mind('hoang'))")).toBe("Thèm một ly cà phê sữa đá quá.");
  expect(errors).toEqual([]);
});
