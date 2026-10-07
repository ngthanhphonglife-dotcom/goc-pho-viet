import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 33 — Ngã ba có đèn giao thông, xe vượt đèn bị xử lý; các lực lượng có việc riêng, lịch riêng, xe riêng; mua trái cây của Dì Chín.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, W = g.world.law, T = g.world.traffic, SG = g.world.signals, L = g.law, E = g.events, t = g.time, st = g.state, s = g.state.value, J = g.JUNCTION; const H = (h, m = 0) => h * 60 + m;
  const until = (stage, max = 900) => { for (let i = 0; i < max; i++) { const x = W.state; if ((stage === null && !x) || (x && x.stage === stage)) return true; w.step(0.2); } return false; };
  const hold = (light, sec) => { for (let i = 0; i < sec * 5; i++) { SG.set(light); w.step(0.2); } };
  const put = (id, lane, x) => { const v = T.spawn(id, lane, true); v.x = x; return v.uid; };
  const of = (uid) => T.snapshot().find((v) => v.uid === uid);
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await page.waitForTimeout(600);
  await G(page, "(b.lawAuto = false, W.clear(), T.rng = () => 0.999, T.auto = false, w.crossing.hold = 'green', w.crossers.auto = false, T.clear(), t.set(1, H(3)), w.step(0.1), T.clear(), 0)"); // bài kiểm tra tự điều khiển xe và các vụ; 3 giờ sáng cho vắng xe
}

test("Phase 33: ngã ba có đèn — chu kỳ đèn, xe dừng đèn đỏ, xe đường nhánh nhập làn, xe vượt đèn bị xử lý", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, traffic: true, lights: true, forces: true, zones: true });
  await newGame(page);

  // --- có ngã ba, ba trụ đèn; chu kỳ xanh → vàng → đỏ, hai hướng không bao giờ cùng xanh ---
  expect(await G(page, "[J.x0, J.x1, SG.enabled, SG.state.poles.length, SG.state.poles.every((p) => p.visible), !!T.signals]")).toEqual([3160, 3340, true, 3, true, true]);
  const cyc = await G(page, "(() => { SG.set('green'); const seq = []; let both = 0; for (let i = 0; i < 300; i++) { w.step(0.1); const k = SG.main + '/' + SG.side; if (seq[seq.length - 1] !== k) seq.push(k); if (SG.main === 'green' && SG.side !== 'red') both++; if (SG.main !== 'red' && SG.side === 'green') both++; } return [seq.slice(0, 5), both]; })()");
  expect(cyc).toEqual([["green/red", "yellow/red", "red/green", "red/yellow", "green/red"], 0]);

  // --- đèn đỏ: xe hai làn dừng trước vạch; đèn xanh: đi tiếp qua ngã ba ---
  const red = await G(page, "(() => { T.clear(); const a = put('moto_red', 0, 2500), c = put('car_white', 1, 4000), bus = put('bus', 0, 1700); hold('red', 22); return [of(a), of(c), of(bus), J.stopNear, J.stopFar, [a, c]]; })()");
  expect([red[0].speed, red[1].speed, red[2].speed]).toEqual([0, 0, 0]);
  expect(red[0].toStop, "xe máy dừng sát vạch").toBeGreaterThanOrEqual(0);
  expect(red[0].toStop).toBeLessThan(14);
  expect(red[0].x).toBeLessThan(red[3]);
  expect(red[1].x, "làn xa dừng phía bên kia ngã ba").toBeGreaterThan(red[4]);
  expect(red[2].x, "xe buýt dừng sau xe máy").toBeLessThan(red[0].x - 300);
  await G(page, "(w.centerOn(J.x0 - 100, false), w.step(0.01), 0)");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "dung_den_do") });
  const go = await G(page, "(() => { const ids = " + JSON.stringify(red[5]) + "; hold('green', 3); return ids.map((u) => of(u)).filter(Boolean).map((v) => [v.id, v.speed > 60, v.dir === 1 ? v.x > J.stopNear : v.x < J.stopFar]); })()");
  expect(go).toEqual([["moto_red", true, true], ["car_white", true, true]]);

  // --- đèn vàng: xe còn xa vạch thì dừng, xe đã sát vạch thì đi luôn ---
  const yel = await G(page, "(() => { T.clear(); const far = put('moto_blue', 0, J.stopNear - 500), near = put('moto_grey', 0, J.stopNear - 150); hold('yellow', 4); return [of(far), of(near)]; })()");
  expect([yel[0].speed, yel[0].x < red[3], yel[1].x > red[3] + 100]).toEqual([0, true, true]);

  // --- xe từ đường nhánh: chạy ra tới vạch thì chờ đèn, nhánh xanh mới rẽ vào phố chính ---
  const side = await G(page, "(() => { T.clear(); const s = T.spawnSide(['car_front', 'car_white']); const s0 = T.sideSnapshot()[0]; hold('green', 9); const wait = T.sideSnapshot()[0]; const m0 = T.merged; SG.set('red'); w.step(0.3); const after = [T.merged - m0, T.sideSnapshot().length, T.snapshot().map((v) => [v.id, v.lane, Math.round(v.x)])]; return [!!s, s0, wait, after, J.sideStop, J.sideTop]; })()");
  expect(side[0]).toBe(true);
  expect([side[1].id, side[1].y, side[2].y]).toEqual(["car_front", side[5], side[4]]);
  expect(side[2].scale, "xe to dần khi tới gần").toBeGreaterThan(side[1].scale + 0.3);
  expect(side[3].slice(0, 2)).toEqual([1, 0]);
  expect(side[3][2].map((v: any) => [v[0], v[1], v[2] >= 3320 && v[2] <= 3440])).toEqual([["car_white", 0, true]]); // vừa rẽ ra, nằm ngay sau ngã ba ở làn gần

  // --- xe vượt đèn đỏ: cảnh sát giao thông đi mô tô đuổi theo, yêu cầu tấp vào lề, xử lý như mọi người ---
  const run = await G(page, "(() => { T.clear(); const u = put('car_white', 0, J.stopNear - 420); SG.set('red'); const r = T.pickRunner(true); let seen = null; for (let i = 0; i < 80 && !b.lastRunner; i++) { SG.set('red'); w.step(0.2); } seen = W.state; return [r && r.uid === u, of(u).runner, b.lastRunner, seen && [seen.who, seen.stage, seen.label, seen.live, seen.ride && seen.ride.id, seen.officer.id, seen.officer.visible], of(u).held, of(u).x > J.x1]; })()");
  expect(run.slice(0, 2)).toEqual([true, true]);
  expect(run[2].who).toBe("quan");
  expect(run[3]).toEqual(["quan", "notice", "! Vượt đèn đỏ", true, "csgt_moto", "csgt", false]);
  expect(run[4]).toBeGreaterThan(3340);
  expect(run[5]).toBe(true);
  const stop = await G(page, "(until('handling'), w.centerOn(W.state.x - 150, false), w.step(0.05), (() => { const v = of(b.lastRunner.uid), x = W.state; return [v.speed, Math.abs(v.x - v.held) < 8, v.y < 2000, x.result, x.officer.visible, Math.abs(x.officer.x - v.x) < 150, x.ride.x < v.x - 300, L.log[L.log.length - 1]]; })())");
  expect(stop.slice(0, 7)).toEqual([0, true, true, "Nhắc nhở", true, true, true]);
  expect([stop[7].who, stop[7].kind, stop[7].result]).toEqual(["quan", "redlight", "warn"]);
  await expect(page.locator(".toast")).toContainText("Cảnh sát giao thông xử lý Anh Quân (Giám đốc công ty): Vượt đèn đỏ. Nhắc nhở.");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "vuot_den_do") });
  const freed = await G(page, "(() => { const u = b.lastRunner.uid; until('leaving'); hold('green', 3); const v = of(u); return [v ? v.held : 'gone', v ? v.speed > 30 : true, v ? v.y : 2000, (until(null), W.busy)]; })()");
  expect(freed).toEqual([null, true, 2000, false]);
  // tái phạm thì bị phạt; mỗi loại xe là một người khác nhau, đủ tầng lớp
  const again = await G(page, "(() => { const out = []; for (const id of ['car_white', 'taxi', 'moto_blue', 'moto_grey', 'car_blue', 'moto_red']) { T.clear(); W.clear(); b.lastRunner = null; const u = put(id, 0, J.stopNear - 300); T.pickRunner(true); for (let i = 0; i < 80 && !b.lastRunner; i++) { SG.set('red'); w.step(0.2); } until('handling'); out.push([b.lastRunner && b.lastRunner.who, W.state && W.state.result]); until(null); } return out; })()");
  expect(again).toEqual([["quan", "Phạt 400.000đ"], ["taxi", "Nhắc nhở"], ["sinhvien", "Nhắc nhở"], ["canbo", "Nhắc nhở"], ["bachu", "Nhắc nhở"], ["minh", "Nhắc nhở"]]);
  // xe buýt không bao giờ vượt đèn; không có xe phù hợp thì không ai bị chọn
  expect(await G(page, "(() => { T.clear(); put('bus', 0, J.stopNear - 500); const a = T.pickRunner(true); T.clear(); put('moto_red', 1, 4000); const c = T.pickRunner(true); T.rng = () => 0.5; T.clear(); put('moto_red', 0, J.stopNear - 300); const d = T.pickRunner(); T.rng = () => 0.01; const e = T.pickRunner(); T.rng = () => 0.999; return [a, c, d, !!e]; })()")).toEqual([null, null, null, true]);
  expect(errors).toEqual([]);
});

test("Phase 33: mỗi lực lượng một xe, một việc, một lịch — xử lý vi phạm, cấp cứu, chữa cháy, sửa điện, tuần tra, kiểm tra giá", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, forces: true, events: true, lights: true });
  await newGame(page);
  const vp = page.viewportSize()!;
  await G(page, "(SG.hold = 'green', t.set(3, H(10)), w.step(0.2), 0)"); // bài này không xét đèn: giữ xanh để xe công vụ không phải dừng

  // --- lực lượng tới bằng xe riêng: xe đậu sau xe vi phạm, người xuống xe đi bộ tới, xong việc lên xe rời đi ---
  expect(await G(page, "[b.forcesOn, Object.keys(g.FORCES).sort(), b.stageLaw('quan', 'park')]")).toEqual([true, ["congan", "csgt", "dienluc", "pccc", "qltt", "tratu", "yte"], true]);
  const a = await G(page, "W.state");
  expect([a.stage, a.ride.id, a.ride.lamp, a.officer.visible, a.car]).toEqual(["notice", "csgt_moto", true, false, true]);
  const seq = await G(page, "(() => { const seq = []; let park = null, out = null; for (let i = 0; i < 900 && W.state; i++) { const x = W.state; if (seq[seq.length - 1] !== x.stage) { seq.push(x.stage); if (x.stage === 'coming') { park = [Math.round(x.x - x.ride.x), x.officer.visible, Math.abs(x.officer.x - x.ride.x) < 120]; } if (x.stage === 'leaving') out = x.officer.visible; } w.step(0.2); } return [seq, park, out, L.log[0]]; })()");
  expect(seq[0]).toEqual(["notice", "driving", "coming", "handling", "returning", "leaving"]);
  expect(Math.abs(seq[1][0] - 430), "xe của lực lượng đậu ngay sau xe vi phạm").toBeLessThanOrEqual(6);
  expect(seq[1].slice(1)).toEqual([true, true]);
  expect(seq[2]).toBe(false);
  expect([seq[3].who, seq[3].kind, seq[3].result]).toEqual(["quan", "park", "warn"]);
  const rides = await G(page, "(() => { const out = []; for (const [who, kind] of [['coba', 'sidewalk'], ['hangxom', 'noise'], ['dichin', 'price'], ['dulich', 'litter'], ['hocsinh', 'jaywalk']]) { W.clear(); b.stageLaw(who, kind); const x = W.state; until('handling'); out.push([who, x.officer.id, x.ride.id, W.state.result]); until(null); } return out; })()");
  expect(rides).toEqual([["coba", "tratu", "tratu_truck", "Nhắc nhở"], ["hangxom", "congan", "congan_car", "Nhắc nhở"], ["dichin", "qltt", "qltt_car", "Nhắc nhở"], ["dulich", "tratu", "tratu_truck", "Nhắc nhở"], ["hocsinh", "csgt", "csgt_moto", "Nhắc nhở, báo về nhà trường"]]);

  // --- gọi cấp cứu: xe cứu thương tới, y tá xuống làm việc, biển xanh ghi việc đang làm, không ghi vào sổ vi phạm ---
  const n0 = await G(page, "L.cases");
  await G(page, "(b.callForce('yte', 'Cấp cứu người say nắng'), b.forceTick(H(10, 2), 3), 0)");
  await expect(page.locator(".toast")).toContainText("Xe cứu thương của Y tế — cấp cứu 115 tới: Cấp cứu người say nắng.");
  const amb = await G(page, "(() => { const x = W.state; until('handling'); w.centerOn(W.state.x - 100, false); w.step(0.05); const h = W.state; return [x.mode, x.stage, x.ride.id, x.ride.lamp, x.officer.id, x.markVisible, h.stage, h.label, h.markVisible, h.officer.visible, b.serviceQueue.length]; })()");
  expect(amb).toEqual(["work", "driving", "ambulance", true, "yte", false, "handling", "Cấp cứu người say nắng", true, true, 0]);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "xe_cuu_thuong") });
  expect(await G(page, "(until(null), [W.busy, L.cases])")).toEqual([false, n0]);
  // đang có cảnh thì xếp hàng; xong cảnh trước mới tới cảnh sau
  const q = await G(page, "(() => { b.callForce('pccc', 'Dập đám cháy ở hộp điện', 1500, 6); b.callForce('dienluc', 'Sửa đường dây điện', 2090, 6); b.patrolForce('congan'); const n = b.serviceQueue.length; const order = []; for (let k = 0; k < 3; k++) { b.forceTick(H(10, 5), 3); const x = W.state; order.push([x.mode, x.ride.id, x.officer.id, b.serviceQueue.length]); b.forceTick(H(10, 5), 3); if (k === 0) { until('handling'); w.centerOn(W.state.x - 100, false); w.step(0.05); } if (k < 2) until(null); } return [n, order, W.state.stage]; })()");
  expect(q[0]).toBe(3);
  expect(q[1]).toEqual([["work", "firetruck", "pccc", 2], ["work", "dienluc_truck", "dienluc", 1], ["patrol", "congan_car", "congan", 0]]);
  // xe tuần tra chạy chậm dọc phố rồi rời đi, không ai xuống xe
  const pat = await G(page, "(() => { const x0 = W.state.ride.x; w.step(3); const x1 = W.state; const moved = x1.ride.x - x0; until(null); return [x1.stage, x1.officer.visible, moved > 400 && moved < 700, W.busy]; })()");
  expect(pat).toEqual(["driving", false, true, false]);

  // --- lịch ra phố trong ngày: đúng giờ, đúng ngày ---
  const sched = await G(page, `(() => { const calls = []; const o = [b.patrolForce, b.callForce, b.marketCheck]; b.patrolForce = (f) => calls.push('patrol:' + f); b.callForce = (f, l) => calls.push('work:' + f + ':' + l); b.marketCheck = () => calls.push('check:qltt');
    const day = (d) => { calls.length = 0; b.forceTick(H(5, 58), d); for (let m = H(6); m <= H(22); m += 2) b.forceTick(m, d); return calls.slice(); };
    const r = [day(5), day(2), day(3)]; b.forceTick(H(9, 28), 5); b.forceTick(H(12), 5); const jump = calls.slice(r[2].length); [b.patrolForce, b.callForce, b.marketCheck] = o; b.serviceQueue.length = 0; return [r, jump.length]; })()`);
  expect(sched[0][0]).toEqual(["patrol:csgt", "work:pccc:Diễn tập phòng cháy chữa cháy", "patrol:tratu", "check:qltt", "patrol:congan", "patrol:csgt", "patrol:congan"]);
  expect(sched[0][1]).toEqual(["patrol:csgt", "patrol:tratu", "check:qltt", "patrol:congan", "work:dienluc:Bảo trì đường dây điện", "patrol:csgt", "patrol:congan"]);
  expect(sched[0][2]).toEqual(["patrol:csgt", "patrol:tratu", "patrol:congan", "patrol:csgt", "patrol:congan"]);
  expect(sched[1], "giờ nhảy cóc thì không bù lượt").toBe(0);

  // --- Quản lý thị trường: kiểm tra tiệm Cô Ba, xe trái cây, và cả quầy của mình ---
  expect(await G(page, "(W.clear(), b.marketCheck(0), [W.state.who, W.state.officer.id, W.state.ride.id, W.state.label])")).toEqual(["coba", "qltt", "qltt_car", "! Không niêm yết giá"]);
  expect(await G(page, "(until(null), W.clear(), b.marketCheck(0.5), W.state.who)")).toBe("dichin");
  await G(page, "(until(null), b.marketCheck(0.99), 0)");
  const p = page.locator('[data-name="Event"]');
  await expect(p).toBeVisible();
  await expect(p).toHaveAttribute("data-event", "law-qltt");
  await expect(p.locator('[data-ev="text"]')).toContainText("Em cho anh xem bảng giá");
  await page.screenshot({ path: shot(info, "qltt_kiem_tra") });
  const pick = async (i: number) => { const b = p.locator(`[data-choice="${i}"]`); await b.scrollIntoViewIfNeeded(); await b.tap(); await expect(p).toHaveAttribute("data-stage", "result"); const ok = p.locator('[data-ev="ok"]'); await ok.scrollIntoViewIfNeeded(); await ok.tap(); await expect(p).toBeHidden(); };
  await pick(1);
  expect(await G(page, "(until('handling'), [W.state.who, W.state.officer.id, W.state.ride.id, W.state.result, L.log[L.log.length - 1].kind])")).toEqual(["player", "qltt", "qltt_car", "Nhắc nhở", "price"]);
  await G(page, "(until(null), 0)");

  // --- chuyện có người xây xẩm → gọi 115; khói ở cột điện → gọi 114, hôm sau điện lực tới sửa ---
  const start = async (id: string) => { await G(page, `(E.start('${id}'), b.showEvent(0), 0)`); await expect(p).toHaveAttribute("data-event", id); await expect(p).toHaveAttribute("data-stage", "ask"); };
  await start("faint");
  await pick(0);
  expect(await G(page, "[b.serviceQueue.map((q) => [q.officer, q.ride, q.mode]), (b.forceTick(H(10, 8), 3), W.state.ride.id)]")).toEqual([[["yte", "ambulance", "work"]], "ambulance"]);
  await G(page, "(until(null), 0)");
  await start("smoke");
  await pick(0);
  expect(await G(page, "[b.serviceQueue.map((q) => q.ride), s.events.queue.some((q) => q.id === 'smoke-after'), (b.forceTick(H(10, 9), 3), until(null), 0)]")).toEqual([["firetruck"], true, 0]);

  // --- Sổ trật tự: giới thiệu 7 lực lượng (việc, lịch, xe), 7 lỗi ---
  await G(page, "(b.lawPanel.show(), 0)");
  const lp = page.locator('[data-name="Law"]');
  await expect(lp).toBeVisible();
  await expect(lp.locator("[data-force]")).toHaveCount(7);
  await expect(lp.locator("[data-rule]")).toHaveCount(7);
  await expect(lp.locator('[data-force="pccc"]')).toContainText("Xe chữa cháy");
  await expect(lp.locator('[data-force="qltt"]')).toContainText("Kiểm tra một tiệm hoặc quầy lúc 11:00 Thứ Ba và Thứ Sáu.");
  await expect.poll(() => lp.locator(".force-ride, .force-face").evaluateAll((els) => els.filter((e) => (e as HTMLImageElement).naturalWidth === 0).length)).toBe(0);
  const card = (await lp.locator(".card").boundingBox())!;
  expect(card.y + card.height, "sổ tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  expect(await lp.locator(".force-card").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).length), "thẻ bị tràn ngang").toBe(0);
  await page.screenshot({ path: shot(info, "cac_luc_luong") });
  await G(page, "(b.lawPanel.close(), 0)");

  // --- mua trái cây của Dì Chín: chỉ tắc và đào, rẻ hơn 10%; dì về rồi thì không mua được ---
  await G(page, "(st.update((d) => { d.money = 500000; }), b.showFruit(), 0)");
  const shop = page.locator('[data-name="Shop"]');
  await expect(shop).toBeVisible();
  await expect(shop).toHaveAttribute("data-place", "fruit");
  await expect(shop.locator(".head")).toContainText("Xe trái cây Dì Chín");
  const base = await G(page, "(() => { const m = b.biz.priceMul; b.biz.priceMul = 1; const r = ['kumquat', 'peach'].map((id) => b.biz.price(id)); b.biz.priceMul = m; return r; })()");
  const want = base.map((x: number) => Math.round((x * 0.9) / 500) * 500);
  expect(await shop.locator("[data-pack]").evaluateAll((els) => els.map((e) => [(e as HTMLElement).dataset.pack, Number(e.querySelector("[data-price]")!.getAttribute("data-price"))]))).toEqual([["kumquat", want[0]], ["peach", want[1]]]);
  expect(want[0], "rẻ hơn tạp hoá").toBeLessThan(base[0]);
  await page.screenshot({ path: shot(info, "mua_trai_cay") });
  const k0 = await G(page, "s.stock.kumquat");
  await shop.locator('[data-pack="kumquat"] [data-qty="plus"]').tap();
  await shop.locator('[data-panel="buy"]').tap();
  expect(await G(page, "[s.stock.kumquat, s.money]")).toEqual([k0 + 20, 500_000 - want[0]]);
  await G(page, "(b.shopPanel.close(), t.set(3, H(23)), w.step(0.2), b.showFruit(), 0)");
  await expect(page.locator(".toast")).toContainText("Dì Chín chưa ra bán");
  await expect(shop).toBeHidden();
  expect(errors).toEqual([]);
});

test("Phase 33: bản tiếng Anh, xoay ngang", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, forces: true, events: true, lights: true, zones: true });
  await newGame(page);
  await G(page, "(b.saveNow(), b.backToMenu())");
  await page.evaluate(() => { sessionStorage.setItem("gpv.test.keep", "1"); });
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="settings"]').tap();
  await page.waitForTimeout(350);
  const en = page.locator('[data-name="SettingsPanel"] [data-lang="en"]');
  await en.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), en.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 60_000 });
  errors.length = 0;
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await G(page, "(b.lawAuto = false, W.clear(), SG.hold = 'green', w.crossing.hold = 'green', t.set(3, H(10)), w.step(0.2), 0)");
  await G(page, "(b.callForce('pccc', 'Diễn tập phòng cháy chữa cháy', 1500, 5), b.forceTick(H(10, 1), 3), 0)");
  await expect(page.locator(".toast")).toContainText("Fire service — 114's Fire engine arrives: Fire drill.");
  expect(await G(page, "(until('handling'), W.state.label)")).toBe("Fire drill");
  await G(page, "(until(null), 0)");
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: Math.max(vp.width, vp.height), height: Math.min(vp.width, vp.height) });
  await page.waitForTimeout(500);
  await G(page, "(b.lawPanel.show(), 0)");
  const lp = page.locator('[data-name="Law"]');
  await expect(lp).toBeVisible();
  await expect(lp.locator('[data-force="csgt"]')).toContainText("Patrol motorbike");
  await expect(lp.locator('[data-force="dienluc"]')).toContainText("Keeps the whole street safely powered.");
  await expect(lp.locator('[data-rule="redlight"]')).toContainText("Running a red light");
  const card = (await lp.locator(".card").boundingBox())!, now = page.viewportSize()!;
  expect(card.y + card.height, "sổ tràn dọc khi xoay ngang").toBeLessThanOrEqual(now.height + 0.5);
  const text = await lp.evaluate((e) => e.textContent ?? "");
  expect(text.replace(/[0-9.]+đ/g, "").match(/[ăâêôơưđạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúý][^.]{0,24}/gi) ?? [], "còn chữ chưa dịch").toEqual([]);
  await page.screenshot({ path: shot(info, "cac_luc_luong_en") });
  await G(page, "(b.lawPanel.close(), 0)");
  await page.setViewportSize(vp);
  const left: string[] = await page.evaluate(() => {
    const g = (window as any).__gpv, E = g.events, out: string[] = [];
    const check = (vi: string) => { const en = g.tr(vi); if (en === vi && /[À-ỹ]/.test(vi)) out.push(vi.slice(0, 50)); };
    for (const v of g.lawData) check(v);
    for (const id of ["faint", "smoke", "smoke-after", "law-qltt"]) { const e = E.def(id); check(e.title); check(e.name); check(e.text(E.ctx())); for (const c of e.choices) { check(c.text); check(c.result); for (const f of c.effects) { if (f.t === "mod") check(f.note); if (f.t === "service") check(f.label); } } }
    for (const v of ["Xe trái cây Dì Chín", "Dì Chín chưa ra bán (6:00–18:30).", "Các lực lượng trên phố"]) check(v);
    return out;
  });
  expect(left, "còn chữ chưa dịch").toEqual([]);
  expect(errors).toEqual([]);
});

test("Phase 33: mặc định tắt cho test cũ — phố không đèn, lực lượng đi bộ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, life: true, traffic: true, zones: true });
  await newGame(page);
  expect(await G(page, "[SG.enabled, SG.main, T.signals, SG.state.poles.some((p) => p.visible), b.forcesOn]")).toEqual([false, "green", null, false, false]);
  // xe chạy thẳng qua ngã ba, không có xe đường nhánh, không ai vượt đèn
  const v = await G(page, "(() => { T.clear(); const u = put('moto_red', 0, J.stopNear - 400); for (let i = 0; i < 25; i++) w.step(0.2); return [of(u).x > J.x1, T.sideSnapshot().length, T.spawnSide() === null || T.sideSnapshot().length, T.pickRunner(true)]; })()");
  expect([v[0], v[1], v[3]]).toEqual([true, 0, null]);
  expect(await G(page, "(T.clear(), W.clear(), t.set(3, H(10)), w.step(0.2), b.stageLaw('quan', 'park'), [W.state.ride, W.state.officer.visible, (b.callForce('yte', 'x'), b.patrolForce('csgt'), b.serviceQueue.length), b.marketCheck(0)])")).toEqual([null, true, 0, null]);
  await G(page, "(b.lawPanel.show(), 0)");
  await expect(page.locator('[data-name="Law"]')).toBeVisible();
  await expect(page.locator('[data-name="Law"] [data-force]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
