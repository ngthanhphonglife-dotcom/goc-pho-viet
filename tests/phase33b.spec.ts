import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.33.1 — Khắc phục tồn tại Phase 33: đèn cho người đi bộ, xe rẽ vào đường nhánh, người chờ đèn, xe công vụ dừng đèn đỏ, còi, khói, người bệnh, hoạt cảnh từng lỗi.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, W = g.world.law, T = g.world.traffic, SG = g.world.signals, CR = g.world.crossing, PX = g.world.crossers, LF = g.world.life, L = g.law, E = g.events, t = g.time, st = g.state, s = g.state.value, J = g.JUNCTION, C = g.CROSSING; const H = (h, m = 0) => h * 60 + m;
  const until = (stage, max = 900) => { for (let i = 0; i < max; i++) { const x = W.state; if ((stage === null && !x) || (x && x.stage === stage)) return true; w.step(0.2); } return false; };
  // 0.101: làn 0 của test cũ (chạy sang phải) nay là làn 1 (xe đi bên phải đường)
  const put = (id, lane, x) => { const v = T.spawn(id, 1 - lane, true); v.x = x; return v.uid; };
  const of = (uid) => T.snapshot().find((v) => v.uid === uid);
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await page.waitForTimeout(600);
  await G(page, "(b.lawAuto = false, W.clear(), T.rng = () => 0.999, T.auto = false, PX.auto = false, PX.clear(), LF.crowdEnabled = false, t.set(1, H(10)), w.step(0.1), T.clear(), 0)");
}

test("0.33.1: đèn cho người đi bộ ở vạch qua đường, người chờ đèn, xe rẽ vào đường nhánh", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, traffic: true, lights: true, forces: true, zones: true });
  await newGame(page);

  // --- vạch qua đường trước quầy có đèn: xe xanh → vàng → đỏ (người đi bộ được qua) ---
  expect(await G(page, "[C.stopNear, C.stopFar, CR.enabled, CR.state.visible, T.stops.length - w.playerStops.length]")).toEqual([1596, 2116, true, true, 2]);
  expect(await G(page, "(() => { CR.set('green'); const seq = []; for (let i = 0; i < 320; i++) { w.step(0.1); const k = CR.main + '/' + CR.walk; if (seq[seq.length - 1] !== k) seq.push(k); } return seq.slice(0, 4); })()")).toEqual(["green/false", "yellow/false", "red/true", "green/false"]);

  // --- xe đỏ: hai làn dừng trước vạch, không đè lên vạch người đi bộ; người chờ ở mép vỉa hè bước xuống ---
  const red = await G(page, "(() => { SG.hold = 'green'; CR.hold = 'green'; T.clear(); const p1 = PX.spawn(true), p2 = PX.spawn(true); w.step(1); const waiting = PX.snapshot().map((x) => [x.mode, x.anim, Math.round(x.y)]); CR.hold = 'red'; const a = put('moto_red', 0, 1200), c = put('car_white', 1, 2480); for (let i = 0; i < 15; i++) w.step(0.2); return [of(a), of(c), waiting, PX.snapshot().map((x) => [x.mode, x.y > C.top.y + 200]), !!p1 && !!p2]; })()");
  expect([red[0].speed, red[1].speed]).toEqual([0, 0]);
  expect(red[0].x + red[0].len / 2, "xe làn gần dừng trước vạch").toBeLessThanOrEqual(1600);
  expect(red[1].x - red[1].len / 2, "xe làn xa dừng bên kia vạch").toBeGreaterThanOrEqual(2116);
  expect(red[2]).toEqual([["wait", "idle", 1796], ["wait", "idle", 1796]]);
  expect(red[3]).toEqual([["down", true], ["down", true]]);
  await G(page, "(w.centerOn(C.x0 + 150, false), w.step(0.01), 0)");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "nguoi_di_bo_qua_duong") });
  // người từ bên kia đường đi sang; qua hết thì tính là đã băng qua; đèn xanh lại thì xe đi tiếp
  const done = await G(page, "(() => { const c0 = PX.crossed; PX.spawn(false); for (let i = 0; i < 40; i++) w.step(0.2); const mid = PX.snapshot().map((x) => x.mode); CR.hold = 'green'; const ids = T.snapshot().map((v) => v.uid); for (let i = 0; i < 15; i++) w.step(0.2); return [PX.crossed - c0, mid, ids.map((u) => of(u)).filter(Boolean).map((v) => v.speed > 60)]; })()");
  expect(done[0]).toBe(3);
  expect(done[1]).toEqual(["away"]);
  expect(done[2]).toEqual([true, true]);
  // chưa có đèn xanh thì người chờ không bước xuống
  expect(await G(page, "(() => { PX.clear(); CR.hold = 'green'; PX.spawn(true); for (let i = 0; i < 40; i++) w.step(0.2); const a = PX.snapshot()[0]; CR.hold = 'yellow'; for (let i = 0; i < 10; i++) w.step(0.2); return [a.mode, PX.snapshot()[0].mode, Math.round(PX.snapshot()[0].y)]; })()")).toEqual(["wait", "wait", 1796]);

  // --- người đi dọc vỉa hè chờ ở miệng đường nhánh khi xe trong đó đang được đi ---
  const gate = await G(page, "(() => { PX.clear(); const g2 = LF.gate; SG.hold = 'red'; const blocked = [g2(J.x0 - 40, 1), g2(J.x1 + 40, -1), g2(J.x0 - 40, -1), g2(J.x0 - 200, 1), g2(J.x0 + 80, 1)]; SG.hold = 'green'; const free = [g2(J.x0 - 40, 1), g2(J.x1 + 40, -1)]; const a = LF.agent('hoang'); a.c.wx = J.x0 - 120; a.c.dir = 1; a.rest = 0; SG.hold = 'red'; for (let i = 0; i < 40; i++) w.step(0.2); const stop = [Math.round(a.c.wx), a.c.anim]; SG.hold = 'green'; for (let i = 0; i < 15; i++) w.step(0.2); return [blocked, free, stop, a.c.wx > J.x0, a.c.anim]; })()");
  expect(gate[0]).toEqual([true, true, false, false, false]);
  expect(gate[1]).toEqual([false, false]);
  expect(gate[2][0]).toBeLessThan(3160 - 13);
  expect(gate[2][0]).toBeGreaterThan(3160 - 72);
  expect(gate[2][1]).toBe("idle");
  expect(gate.slice(3)).toEqual([true, "walk"]);

  // --- xe ở làn gần rẽ vào đường nhánh: chậm lại, tới ngã ba thì đổi sang hình nhìn từ phía sau, chạy hút vào trong ---
  const turn = await G(page, "(() => { T.clear(); SG.hold = 'green'; CR.hold = 'green'; const u = put('car_white', 0, J.sideX - 500); T.get(u).turn = true; const n0 = T.turned; let slow = 999, side = null; for (let i = 0; i < 80 && !side; i++) { w.step(0.1); const v = of(u); if (v) slow = Math.min(slow, v.speed); else side = T.sideSnapshot()[0]; } const s0 = side; for (let i = 0; i < 20; i++) w.step(0.1); const s1 = T.sideSnapshot()[0]; for (let i = 0; i < 60; i++) w.step(0.1); return [T.turned - n0, slow < 120, s0, s1, T.sideSnapshot().length, T.snapshot().length]; })()");
  expect(turn.slice(0, 2)).toEqual([1, true]);
  expect([turn[2].id, turn[2].up, turn[2].x]).toEqual(["car_back", true, 3296]);
  expect(turn[3].y, "xe chạy vào trong").toBeLessThan(turn[2].y - 150);
  expect(turn[3].scale, "xe nhỏ dần khi đi xa").toBeLessThan(turn[2].scale);
  expect(turn.slice(4)).toEqual([0, 0]);
  // xe buýt không rẽ; xe sinh ra ngẫu nhiên có khoảng 12% rẽ
  expect(await G(page, "(() => { T.clear(); T.rng = () => 0.05; const a = T.spawn('car_white', 0), ta = a.turn; T.clear(); const bus = T.spawn('bus', 0), tb = !!bus.turn; T.clear(); const c = T.spawn('moto_red', 1), tc = !!c.turn; T.rng = () => 0.5; T.clear(); const d = T.spawn('car_white', 0), td = !!d.turn; T.rng = () => 0.999; T.clear(); return [ta, tb, tc, td, T.turnChance]; })()")).toEqual([true, false, false, false, 0.12]);
  expect(errors).toEqual([]);
});

test("0.33.1: xe công vụ dừng đèn đỏ, xe ưu tiên có còi và không dừng; cảnh cấp cứu, chữa cháy, xả rác, băng qua đường", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, forces: true, events: true, lights: true, fx: true });
  await newGame(page);

  // --- xe tuần tra gặp đèn đỏ ở vạch người đi bộ thì dừng; đèn xanh mới đi tiếp ---
  const pat = await G(page, "(() => { SG.hold = 'green'; CR.hold = 'red'; const n = b.sirens; b.patrolForce('congan'); b.forceTick(H(10, 1), 1); for (let i = 0; i < 120; i++) w.step(0.2); const x1 = W.state.ride.x; for (let i = 0; i < 20; i++) w.step(0.2); const x2 = W.state.ride.x; CR.hold = 'green'; for (let i = 0; i < 15; i++) w.step(0.2); return [x1, x2, W.state.ride.x, W.state.emergency, b.sirens - n, C.stopNear]; })()");
  expect(pat[0], "dừng trước vạch dừng").toBe(pat[5] - 230);
  expect(pat[1]).toBe(pat[0]);
  expect(pat[2]).toBeGreaterThan(pat[0] + 300);
  expect(pat.slice(3, 5)).toEqual([false, 0]);
  await G(page, "(until(null), 0)");

  // --- gọi 115: xe cứu thương hú còi, không dừng đèn đỏ; người bệnh ngồi tại chỗ, được đưa lên xe ---
  await G(page, "(E.start('faint'), b.showEvent(0), 0)");
  const p = page.locator('[data-name="Event"]');
  await expect(p).toHaveAttribute("data-event", "faint");
  const b0 = p.locator('[data-choice="0"]');
  await b0.scrollIntoViewIfNeeded();
  await b0.tap();
  const ok = p.locator('[data-ev="ok"]');
  await ok.scrollIntoViewIfNeeded();
  await ok.tap();
  await expect(p).toBeHidden();
  const amb = await G(page, "(() => { CR.hold = 'red'; SG.hold = 'red'; const n = b.sirens; b.forceTick(H(10, 3), 1); const a = W.state; until('handling'); w.centerOn(W.state.x - 100, false); w.step(0.05); const h = W.state; return [a.emergency, a.ride.id, a.patient, b.sirens - n, h.stage, h.patient, h.officer.id, h.label]; })()");
  expect(amb).toEqual([true, "ambulance", { id: "ongbay", visible: true, anim: "sit" }, 1, "handling", { id: "ongbay", visible: true, anim: "sit" }, "yte", "Cấp cứu người say nắng"]);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "cap_cuu_nguoi_benh") });
  expect(await G(page, "(until('leaving'), [W.state.patient.visible, W.state.officer.visible, (until(null), W.busy)])")).toEqual([false, false, false]);

  // xe ưu tiên không dừng đèn đỏ: chỗ cần tới ở sau vạch người đi bộ mà đèn đang đỏ vẫn tới nơi
  expect(await G(page, "(() => { CR.hold = 'red'; b.callForce('yte', 'Cấp cứu người say nắng', 2500, 3, { patient: 'ongbay' }); b.forceTick(H(10, 4), 1); until('handling'); const r = [W.state.stage, W.state.ride.x > C.stopNear, W.state.emergency]; until(null); return r; })()")).toEqual(["handling", true, true]);

  // --- gọi 114: khói bốc lên ở chỗ cháy cho tới khi dập xong; xe chữa cháy là xe ưu tiên ---
  const fire = await G(page, "(() => { CR.hold = 'green'; SG.hold = 'green'; w.vfx.clear(); for (let i = 0; i < 20; i++) w.step(0.2); const base = w.vfx.stats.steam; const n = b.sirens; b.callForce('pccc', 'Dập đám cháy ở hộp điện', 1500, 8, { fx: 'smoke' }); b.forceTick(H(10, 5), 1); const a = W.state; for (let i = 0; i < 15; i++) w.step(0.2); const smoke1 = w.vfx.stats.steam; until('handling'); w.centerOn(1400, false); w.step(0.3); const smoke2 = w.vfx.stats.steam; return [a.emergency, a.ride.id, b.sirens - n, smoke1 > base + 3, smoke2 > base + 3, W.state.officer.id, smoke2]; })()");
  expect(fire.slice(0, 6)).toEqual([true, "firetruck", 1, true, true, "pccc"]);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "chua_chay_co_khoi") });
  expect(await G(page, "(until(null), (() => { for (let i = 0; i < 30; i++) w.step(0.2); return w.vfx.stats.steam; })())"), "dập xong thì hết khói (chỉ còn hơi cà phê ở quầy)").toBeLessThan(fire[6] - 3);
  // diễn tập / bảo trì thì không phải việc khẩn cấp: không còi
  expect(await G(page, "(() => { const n = b.sirens; b.callForce('pccc', 'Diễn tập phòng cháy chữa cháy', 1500, 3); b.forceTick(H(10, 6), 1); const e = W.state.emergency; until(null); return [e, b.sirens - n]; })()")).toEqual([false, 0]);

  // --- hoạt cảnh riêng từng lỗi: xả rác có rác dưới chân, xử lý xong rác được nhặt; băng qua đường thì đứng dưới lòng đường rồi quay lên vỉa hè ---
  const litter = await G(page, "(() => { W.clear(); b.stageLaw('dulich', 'litter'); const a = W.state; until('handling'); w.centerOn(W.state.x, false); w.step(0.05); const h = W.state; until('returning'); return [a.prop, a.actorAt.y, h.prop, W.state.prop]; })()");
  expect(litter).toEqual([true, 1760, true, false]);
  await page.screenshot({ path: shot(info, "xa_rac") });
  await G(page, "(until(null), 0)");
  const jay = await G(page, "(() => { W.clear(); b.stageLaw('hocsinh', 'jaywalk'); const a = W.state; until('leaving'); for (let i = 0; i < 12; i++) w.step(0.2); const l = W.state; until(null); return [a.prop, a.actorAt.y, l && l.actorAt.y]; })()");
  expect(jay).toEqual([false, 1880, 1760]);
  // gây ồn: người đó đang nói / hát; cảnh sát đuổi theo xe vượt đèn là việc khẩn cấp (có còi)
  expect(await G(page, "(() => { W.clear(); t.set(1, H(21, 10)); w.step(0.1); b.stageLaw('hangxom', 'noise'); const a = W.state.actorAt.anim; until(null); return a; })()")).toBe("talk");
  expect(errors).toEqual([]);
});

test("0.33.1: mặc định tắt cho test cũ — không đèn người đi bộ, không người băng qua, người đi bộ không bị chặn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, traffic: true, zones: true });
  await newGame(page);
  expect(await G(page, "[CR.enabled, CR.main, CR.walk, CR.state.visible, T.stops.length - w.playerStops.length, PX.enabled, PX.spawn(true), LF.gate(J.x0 - 40, 1)]")).toEqual([false, "green", false, false, 0, false, null, false]);
  expect(await G(page, "(() => { T.clear(); const u = put('moto_red', 0, C.stopNear - 400); for (let i = 0; i < 20; i++) w.step(0.2); return [of(u).x > C.x1, of(u).turn]; })()")).toEqual([true, false]);
  expect(errors).toEqual([]);
});
