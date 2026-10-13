import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 21 — Âm thanh & không khí: nhạc theo buổi, âm môi trường nhiều lớp, tiếng pha chế, xe cộ.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, A = g.ambience, M = g.music, X = g.sfx, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m;
  const sc = (o) => ({ minute: H(9), kind: "sunny", place: "hoasua", crowd: 0, traffic: 0, season: "thu", festive: false, inGame: true, ...o });
  return ${fn}; })()`) as Promise<any>;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

test("Phase 21: âm môi trường theo nơi, giờ, thời tiết, mùa; nhạc theo buổi; âm lượng riêng", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true, seasons: true });
  await newGame(page);

  // --- công thức pha trộn các lớp nền (hàm thuần) ---
  const m = (o: string) => G(page, `g.mix(sc(${o}))`);
  const quiet = await m("{}"), busy = await m("{ crowd: 8, traffic: 0.34 }");
  expect(busy.street).toBeGreaterThan(quiet.street + 0.3);
  expect([quiet.traffic, busy.traffic]).toEqual([0, 1]);
  expect((await m("{ minute: H(23) }")).street).toBeLessThan(quiet.street);                       // đêm vắng
  expect((await m("{ kind: 'heavyRain', crowd: 8 }")).street).toBeLessThan(busy.street);          // mưa to át tiếng phố
  // mỗi khu một không khí: chợ sáng lao xao, công viên có tiếng nước, bờ sông nước + gió
  expect([(await m("{ place: 'cho', minute: H(8) }")).chatter, (await m("{ place: 'cho', minute: H(15) }")).chatter, (await m("{ place: 'hoasua', minute: H(8) }")).chatter]).toEqual([0.9, 0, 0]);
  expect([(await m("{ place: 'hoasua' }")).water, (await m("{ place: 'congvien' }")).water, (await m("{ place: 'bosong' }")).water]).toEqual([0, 0.45, 0.9]);
  expect((await m("{ place: 'bosong', traffic: 0.34 }")).traffic).toBeLessThan(1);
  expect((await m("{ season: 'dong' }")).wind).toBeGreaterThan((await m("{}")).wind + 0.3);        // mùa đông gió
  expect((await m("{ festive: true }")).chatter).toBe(0.6);                                       // lễ hội rộn ràng
  expect(await m("{ inGame: false }")).toEqual({ street: 0.15, traffic: 0, wind: 0, water: 0, chatter: 0 });
  // âm rời: chim buổi sáng (công viên nhiều hơn), dế ban đêm, sấm khi mưa to, còi giờ cao điểm
  const c = (o: string) => G(page, `g.chances(sc(${o}))`);
  expect((await c("{ minute: H(7) }")).bird).toBeCloseTo(0.3, 5);
  expect((await c("{ minute: H(7), place: 'congvien' }")).bird).toBeCloseTo(0.66, 5);
  expect([(await c("{ minute: H(7), kind: 'lightRain' }")).bird, (await c("{ minute: H(21) }")).bird, (await c("{ minute: H(7), season: 'dong' }")).bird]).toEqual([0, 0, 0]);
  expect([(await c("{ minute: H(21) }")).cricket, (await c("{ minute: H(12) }")).cricket, (await c("{ minute: H(21), kind: 'heavyRain' }")).cricket]).toEqual([0.5, 0, 0]);
  expect([(await c("{ kind: 'heavyRain' }")).thunder, (await c("{}")).thunder]).toEqual([0.035, 0]);
  expect([(await c("{ traffic: 0.34 }")).horn, (await c("{ traffic: 0.34, place: 'congvien' }")).horn, (await c("{}")).horn]).toEqual([0.05, 0.015, 0]);

  // --- trong game: hoàn cảnh lấy đúng từ thế giới ---
  await G(page, "(w.lifeEnabled = true, w.traffic.enabled = true, t.forced = 'sunny', t.set(s.day, H(7, 30)), w.step(0.2), 0)");
  let a = await G(page, "A.state");
  expect([a.scene.inGame, a.scene.place, a.scene.minute, a.scene.season, a.scene.kind]).toEqual([true, "hoasua", 450, "thu", "sunny"]);
  expect(a.scene.traffic).toBeGreaterThan(0.3);
  expect(a.volume).toBe(0.7);
  // mở hết khu, nhìn sang bờ sông → có tiếng nước
  await G(page, "(st.update({ reputation: 170, repLevel: 4 }), b.applyZones(), w.setCamera(99999), w.step(0.2), 0)");
  a = await G(page, "A.state");
  expect([a.scene.place, a.mix.water]).toEqual(["bosong", 0.9]);
  await G(page, "(w.centerHome(), w.step(0.2), 0)");

  // --- âm rời phát theo xác suất (đặt số ngẫu nhiên cố định cho chắc) ---
  const before = await G(page, "({ ...A.counts })");
  await G(page, "(A.random = () => 0.001, w.step(1), A.random = Math.random, 0)");
  let n = await G(page, "A.counts");
  expect(n.bird).toBeGreaterThan(before.bird);
  expect(n.cricket).toBe(before.cricket);                         // sáng không có dế
  await G(page, "(t.set(s.day, H(21)), A.random = () => 0.001, w.step(1), A.random = Math.random, 0)");
  expect((await G(page, "A.counts")).cricket).toBeGreaterThan(n.cricket);
  await G(page, "(t.forced = 'heavyRain', t.set(s.day, H(14)), A.random = () => 0.001, w.step(1), A.random = Math.random, 0)");
  expect((await G(page, "A.counts")).thunder).toBeGreaterThan(0);
  await G(page, "(t.forced = 'sunny', t.set(s.day, H(8)), 0)");

  // --- xe chạy ngang giữa khung nhìn → tiếng lướt qua; xe buýt có tiếng riêng ---
  await G(page, "(w.traffic.clear?.(), 0)");
  const p0 = await G(page, "A.counts.pass + A.counts.bus");
  await G(page, "(() => { for (let i = 0; i < 40 * 20 && A.counts.pass + A.counts.bus === " + p0 + "; i++) w.step(0.05); return 0; })()");
  expect(await G(page, "A.counts.pass + A.counts.bus"), "Không có tiếng xe lướt qua").toBeGreaterThan(p0);

  // --- bước chân khi chủ quầy đi ---
  const s0 = await G(page, "X.log.filter((x) => x === 'step').length");
  await page.keyboard.down("d");
  await G(page, "(() => { for (let i = 0; i < 24; i++) w.step(0.05); return 0; })()");
  await page.keyboard.up("d");
  expect(await G(page, "X.log.filter((x) => x === 'step').length")).toBeGreaterThanOrEqual(s0 + 3);
  await G(page, "(w.placePlayer(), w.lifeEnabled = false, 0)");

  // --- nhạc theo buổi (thêm sáng sớm và lễ hội) ---
  const mood = async (day: number, minute: number, kind: string) => { await G(page, `(t.forced = "${kind}", t.set(${day}, ${minute}), b.applySeason(), w.atmo.set(${minute}, "${kind}", true), w.lifeEnabled = true, w.step(0.3), w.lifeEnabled = false, 0)`); return (await G(page, "M.state")).mood; };
  expect(await mood(2, 6 * 60 + 30, "sunny")).toBe("morning");
  expect(await mood(2, 10 * 60, "sunny")).toBe("day");
  expect(await mood(2, 17 * 60 + 30, "sunny")).toBe("evening");
  expect(await mood(2, 21 * 60, "sunny")).toBe("night");
  expect(await mood(2, 14 * 60, "heavyRain")).toBe("rain");
  expect(await mood(5, 10 * 60, "sunny")).toBe("festival");       // ngày 5: Lễ hội Hiên Nhà
  expect(await mood(5, 21 * 60, "sunny")).toBe("night");          // đêm lễ hội vẫn là nhạc đêm
  await mood(2, 10 * 60, "sunny");

  // --- Cài đặt: thanh "Âm môi trường" riêng, lưu lại; 0 thì tắt hẳn âm rời ---
  await page.locator('[data-action="settings"]').tap();
  const panel = page.locator('[data-name="SettingsPanel"]');
  const slider = panel.locator('[data-setting="ambience"]');
  await expect(slider).toHaveValue("70");
  await expect(panel).toContainText("Âm môi trường");
  await slider.fill("0");
  expect(await G(page, "[b.settings.value.ambience, A.volume(), JSON.parse(localStorage.getItem('gpv.settings')).ambience]")).toEqual([0, 0, 0]);
  const vp = page.viewportSize()!;
  const card = (await panel.locator(".card").boundingBox())!;
  expect(card.y + card.height).toBeLessThanOrEqual(vp.height + 0.5);
  await page.screenshot({ path: `docs/screens/caidat_am_moi_truong_${info.project.name.replace(/[^\w]+/g, "_")}.png` });
  const quietN = await G(page, "A.counts.bird");
  await G(page, "(t.set(s.day, H(7)), w.lifeEnabled = true, A.random = () => 0.001, w.step(1), A.random = Math.random, w.lifeEnabled = false, 0)");
  expect(await G(page, "A.counts.bird"), "Âm lượng 0 mà vẫn phát âm rời").toBe(quietN);
  await slider.fill("70");
  await page.waitForTimeout(300);
  await panel.locator(".btn.x").tap();

  // --- nếu máy cho phát âm: các lớp nền thật sự chạy ---
  if (await G(page, "!!X.context && X.context.state === 'running'")) {
    await G(page, "(w.lifeEnabled = true, w.step(0.2), w.lifeEnabled = false, 0)");
    expect((await G(page, "A.state")).running).toBe(true);
  }
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 21: tiếng pha chế theo từng thao tác", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  await newGame(page);
  // tên bước → tiếng động
  const map = await G(page, `[["Rót nước sôi", "pour"], ["Chờ cà phê nhỏ giọt", "drip"], ["Thêm đường và đá", "ice"], ["Khuấy đều, thêm đá", "ice"], ["Khuấy nhẹ, thêm đá", "ice"], ["Vắt tắc", "squeeze"],
    ["Cho cà phê vào phin", "scoop"], ["Lắc với đá", "ice"], ["Hâm nóng sữa", "steam"], ["Khuấy bột cacao", "stir"], ["Pha trà", "pour"], ["Thêm đường", "scoop"]].map(([l, want]) => [l, g.brewSound(l), want])`);
  for (const [label, got, want] of map) expect(got, label).toBe(want);
  // pha một ly cà phê đen (0.45: chuẩn bị ly+phin, xúc cà phê, rót nước chờ nhỏ giọt, đường+đá): mỗi lần bấm phát tiếng của thao tác đó trước tiếng chấm điểm
  const n0 = await G(page, "X.log.length");
  await G(page, "(b.brewPanel.debugPos = 0.5, b.brewPanel.show(b.biz.recipe('den')), 0)");
  await expect(page.locator('[data-name="Brew"]')).toBeVisible();
  for (let i = 0; i < 4; i++) { await G(page, "b.brewPanel.hit()"); await page.waitForTimeout(60); }
  await page.waitForTimeout(300);
  const log: string[] = await G(page, "X.log.slice(" + n0 + ").filter((x) => x !== 'open' && x !== 'close' && x !== 'tap')");
  expect(log.slice(0, 9)).toEqual(["scoop", "perfect", "scoop", "perfect", "drip", "perfect", "ice", "perfect", "done"]);
  expect(errors, errors.join("\n")).toEqual([]);
});
