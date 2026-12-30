import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 14 — NPC sống: lịch trình, tìm đường, đám đông, phản ứng thời tiết.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, cs = w.customers, t = g.time, st = g.state, s = g.state.value;
  const of = (id) => L.snapshot().find((a) => a.id === id); const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
const CX = 1080;

test("Phase 14: lịch sinh hoạt, tìm đường, đêm về nhà, trú mưa, che ô", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);
  const at = (h: number, m = 0) => G(page, `(t.forced = "sunny", t.set(1, H(${h}, ${m})), w.step(0.3), ["chutu", "coba", "mai"].map((id) => { const a = of(id); return [a.what, a.away, Math.round(a.x), Math.round(a.y)]; }))`);

  // người đi lang thang ngẫu nhiên (Hoàng, Lan, Nam, Minh) có thể đứng đúng chỗ Mai ngồi: ẩn họ đi trước khi kiểm tra "chạm được" (bước sau tự hiện lại)
  const park = () => G(page, `["hoang", "lan", "nam", "minh"].forEach((id) => { const c = L.get(id); if (c) c.visible = false; })`);
  // --- 06:00 ván mới: ai ở chỗ nấy như trước giờ ---
  expect(await at(6)).toEqual([["Sửa xe", false, CX + 180, 1436], ["Bán tạp hoá", false, CX + 960, 1325], ["Đứng uống cà phê", false, CX + 10, 1606]]);
  expect(await G(page, "L.snapshot().length")).toBe(17); // + Dì Chín bán trái cây (0.32) · 8 người phố Hiên Nhà + 5 người ở các khu mới (Phase 19)

  // --- theo giờ ---
  let r = await at(11, 45);
  expect(r[0]).toEqual(["Nghỉ trưa", false, CX + 180, 1436]);
  expect(r[2].slice(0, 2)).toEqual(["Đi làm", true]);
  expect(["sit", "talk"]).toContain(await G(page, "of('chutu').anim"));
  // vắng mặt: không hiện, không chạm được
  await park();
  expect(await G(page, `[L.get("mai").visible, L.characterAt(${CX + 10}, 1560)?.info.id ?? null]`)).toEqual([false, null]);
  r = await at(16);
  expect(r[2]).toEqual(["Đứng uống cà phê", false, CX + 10, 1606]);
  await park();
  expect(await G(page, `[L.get("mai").visible, L.characterAt(${CX + 10}, 1560)?.info.id ?? null]`)).toEqual([true, "mai"]);
  r = await at(21, 30);
  expect(r.map((x: any) => x[0])).toEqual(["Ngồi hóng mát", "Dọn hàng", "Về nhà"]);
  expect(r.map((x: any) => x[1])).toEqual([false, false, true]);
  r = await at(23);
  expect(r.map((x: any) => x[1])).toEqual([true, true, true]);
  await page.screenshot({ path: shot(info, "night_empty") });

  // --- đêm: người qua đường về hết và ở yên; sáng quay lại ---
  const W = await G(page, "w.camera.worldWidth");
  await G(page, "w.step(25)");
  const night = await G(page, `["hoang", "lan", "nam", "minh"].map((id) => of(id).x)`);
  expect(night.every((x: number) => x < 0 || x > W), "Đêm vẫn còn người đi đường: " + night).toBe(true);
  r = await at(3);
  expect(r.map((x: any) => x[1])).toEqual([true, true, true]); // 03:00 vẫn là đêm
  await at(7);
  await G(page, "w.step(20)");
  const day = await G(page, `["hoang", "lan", "nam", "minh"].map((id) => of(id).x)`);
  expect(day.some((x: number) => x > 0 && x < W), "Sáng không ai ra đường").toBe(true);

  // --- đổi chỗ bằng đi bộ: 11:00 Mai đứng dậy đi làm, đường đi không xuyên vật cản ---
  await G(page, "(t.set(1, H(10, 58)), w.step(0.3))");
  expect(await G(page, "[of('mai').what, of('mai').moving]")).toEqual(["Đứng uống cà phê", false]);
  const walk = await G(page, `(() => { const out = []; let started = false, bad = 0;
    for (let i = 0; i < 400; i++) { w.step(0.25); const a = of("mai"); if (a.moving) { started = true; out.push([a.x, a.y, a.anim]);
      if (Math.hypot(a.x - ${CX + 10}, a.y - 1606) > 170 && a.x > 60 && w.nav.blocked(a.x, a.y)) bad++; } if (started && a.away) break; }
    const a = of("mai"); return { n: out.length, bad, anim: out[2]?.[2], away: a.away, what: a.what, minX: Math.min(...out.map((p) => p[0])) }; })()`);
  expect(walk.n, "Mai không đi bộ khi tới giờ").toBeGreaterThan(10);
  expect(walk.anim).toBe("walk");
  expect(walk.bad, "Đường đi xuyên vật cản").toBe(0);
  expect([walk.away, walk.what]).toEqual([true, "Đi làm"]);
  expect(walk.minX).toBeLessThan(200); // đi hết phố về phía trái rồi mới khuất
  // 15:00 Mai quay lại: bước ra từ đầu phố, đi tới ghế rồi ngồi
  await G(page, "(t.set(1, H(14, 58)), w.step(0.3))");
  const back = await G(page, `(() => { let seenWalking = false; for (let i = 0; i < 400; i++) { w.step(0.25); const a = of("mai"); if (a.moving && !a.away) seenWalking = true; if (seenWalking && !a.moving) break; }
    const a = of("mai"); return [seenWalking, a.away, Math.round(a.x), Math.round(a.y), ["idle", "sit", "talk"].includes(a.anim)]; })()`);
  expect(back).toEqual([true, false, CX + 10, 1606, true]);

  // --- mưa: Chú Tư và Mai vào mái hiên trú (đi bộ, có che ô), Cô Ba ở yên; tạnh thì quay lại ---
  await G(page, "(t.set(1, H(16)), w.step(0.3), t.forced = 'heavyRain', w.step(0.6))");
  const going = await G(page, "['chutu', 'mai', 'coba'].map((id) => [of(id).what, of(id).moving])");
  expect(going).toEqual([["Trú mưa", true], ["Trú mưa", true], ["Bán tạp hoá", false]]);
  expect(await G(page, "of('mai').umbrella")).toBe(true);
  await page.screenshot({ path: shot(info, "rain_shelter") });
  await G(page, "w.step(25)");
  expect(await G(page, "['chutu', 'mai'].map((id) => { const a = of(id); return [a.moving, Math.round(a.x), Math.round(a.y), a.umbrella]; })")).toEqual([[false, CX + 230, 1326, false], [false, CX + 860, 1342, false]]);
  // người đi đường và khách che ô; chủ quầy đứng dưới mái thì không
  const wet = await G(page, `(() => { const c = cs.spawn("casual", "den", false); for (let i = 0; i < 12; i++) w.step(0.25); const walkers = L.snapshot().filter((a) => !a.stationed && a.anim === "walk");
    const r = [cs.raining, c.c.umbrellaShown, walkers.length ? walkers.every((a) => a.umbrella === a.brolly) : true, w.player.c.umbrellaShown]; cs.clear(); return r; })()`);
  expect(wet).toEqual([true, true, true, false]);
  await G(page, "(t.forced = 'sunny', w.step(0.6))");
  expect(await G(page, "[of('chutu').what, of('chutu').moving]")).toEqual(["Sửa xe", true]);
  await G(page, "w.step(25)");
  expect(await G(page, "['chutu', 'mai'].map((id) => { const a = of(id); return [a.what, a.moving, Math.round(a.x), Math.round(a.y)]; })")).toEqual([["Sửa xe", false, CX + 180, 1436], ["Đứng uống cà phê", false, CX + 10, 1606]]);
  expect(await G(page, "cs.raining")).toBe(false);
  // nhảy giờ khi đang mưa → đặt thẳng vào chỗ trú
  await G(page, "(t.forced = 'lightRain', t.set(1, H(8)), w.step(0.3))");
  expect(await G(page, "['chutu', 'mai'].map((id) => { const a = of(id); return [a.what, a.moving, Math.round(a.x), Math.round(a.y)]; })")).toEqual([["Trú mưa", false, CX + 230, 1326], ["Trú mưa", false, CX + 860, 1342]]);

  // --- vẫn nói chuyện được với người đang trú mưa ---
  await G(page, `(w.interact({ kind: "char", c: L.get("mai"), name: "" }), (() => { for (let i = 0; i < 80 && !g.dialogue.state.open; i++) w.step(0.5); })())`);
  await expect(page.locator(".dialogue.open")).toBeVisible();
  await G(page, "g.dialogue.close()");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 14: đám đông theo giờ và thời tiết, người qua đường lách vật cản", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, crowd: true });
  await newGame(page);

  // --- mật độ mục tiêu ---
  const T = (h: number, k: string) => G(page, `g.schedules.crowdTarget(H(${h}), "${k}")`);
  expect([await T(8, "sunny"), await T(14, "sunny"), await T(12, "sunny"), await T(18, "cloudy"), await T(8, "lightRain"), await T(8, "heavyRain"), await T(23, "sunny"), await T(3, "sunny")]).toEqual([4, 2, 4, 4, 2, 1, 0, 0])   /* 0.101: phố bớt đông theo ý chủ app */;

  // --- cao điểm sáng: đám đông đông dần, không quá 6, không chạm được, không lẫn vào danh sách hàng xóm ---
  await G(page, "(t.forced = 'sunny', t.set(1, H(8)), w.step(22))"); // 22 giây: lứa đầu chưa kịp đi hết phố
  let crowd = await G(page, "L.crowdSnapshot()");
  expect(crowd.length).toBeGreaterThanOrEqual(2);
  expect(crowd.length).toBeLessThanOrEqual(4);
  expect(crowd.every((c: any) => !c.umbrella)).toBe(true);
  expect(await G(page, "[L.snapshot().length, L.crowd.every((p) => !p.c.tappable)]")).toEqual([17, true]);
  await G(page, "w.centerHome()");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "crowd_peak") });
  const peak = crowd.length;

  // --- mưa to: người mới gần như không ra đường; người đang đi thì che ô ---
  await G(page, "(t.forced = 'heavyRain', w.step(1))");
  crowd = await G(page, "L.crowdSnapshot()");
  expect(crowd.every((c: any) => c.umbrella === c.brolly)).toBe(true);   // 0.115.0: đội nón lá, mũ bảo hiểm thì không cầm dù
  await G(page, "(t.set(1, H(8)), w.step(60))");
  const rainy = (await G(page, "L.crowdSnapshot()")).length;
  expect(rainy, `mưa to phải vắng hơn (${rainy} so với ${peak})`).toBeLessThanOrEqual(2);

  // --- đêm: hết người ---
  await G(page, "(t.forced = 'sunny', t.set(1, H(23)), w.step(60))");
  expect((await G(page, "L.crowdSnapshot()")).length).toBe(0);

  // --- lách vật cản: một người đi trên làn có cột điện chắn → không bao giờ đi xuyên, lách ra rồi về làn ---
  // thử vài người: mỗi lượt đông vắng khác nhau, có người còn phải nhường khách khác suốt quãng cuối
  const pass = await G(page, `(() => { t.set(1, H(8)); L.crowdEnabled = true; const sum = { bad: 0, maxOff: 0, back: 0, n: 0, gone: true };
    for (let k = 0; k < 6; k++) { let p = L.spawnPasser(true); for (let j = 0; j < 20 && !p; j++) { w.step(1); p = L.spawnPasser(true); } if (!p) continue; p.lane = 1716; p.c.wy = 1716; p.speed = 110;
      let maxOff = 0, back = 0;
      for (let i = 0; i < 900 && L.crowd.includes(p); i++) { w.step(0.1); const x = p.c.wx, y = p.c.wy, off = Math.abs(y - 1716); if (maxOff > 15 && off < 8) back++; /* sau xe đẩy là vòng ra sau dãy xe, về làn ở cuối phố */ if (x > 60 && x < Math.min(w.nav.area.x1, w.nav.maxX) - 20) { sum.n++; if (w.nav.blocked(x, y)) sum.bad++; maxOff = Math.max(maxOff, off); } }
      sum.maxOff = Math.max(sum.maxOff, maxOff); sum.back = Math.max(sum.back, back); sum.gone = sum.gone && !L.crowd.includes(p); }
    return sum; })()`);
  expect(pass.n).toBeGreaterThan(100);
  expect(pass.bad, "Người qua đường đi xuyên vật cản").toBe(0);
  expect(pass.maxOff, "Không hề lách (làn 1716 có cột điện chắn)").toBeGreaterThan(15);
  expect(pass.back, "Lách xong không về làn cũ").toBeGreaterThan(8);
  expect(pass.gone).toBe(true);

  // --- tắt đám đông: dọn sạch ---
  await G(page, "(L.crowdEnabled = false, w.step(0.5))");
  expect((await G(page, "L.crowdSnapshot()")).length).toBe(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
