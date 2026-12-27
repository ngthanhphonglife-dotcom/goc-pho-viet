import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 19 (bổ sung) — dời quầy sang khu khác, người ở các khu mới, tải hình theo khu, phố dài ở chế độ ngang.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, A = b.areas, L = w.life, C = w.customers, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m; const who = (id) => L.snapshot().find((a) => a.id === id); return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
const idle = (page: Page) => page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 15_000 });
/** Mở hết các khu (uy tín Lv.4) mà không qua bảng lên cấp. */
const openAll = (page: Page) => G(page, "(st.update({ reputation: 170, repLevel: 4, money: 2_000_000 }), b.applyZones(), w.loadChunks().then(() => 0))");
async function moveStall(page: Page, id: string) {
  await page.locator('[data-action="map"]').tap();
  const btn = page.locator(`[data-name="Map"] [data-move="${id}"]`);
  await btn.scrollIntoViewIfNeeded();
  await btn.tap();
  await page.waitForTimeout(100);
  await idle(page);
  await page.waitForTimeout(300);
}

test("Dời quầy: bản đồ, cả quầy đi theo, khách và khách quen tới đúng chỗ, đông vắng theo nơi bán, lưu lại", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true });
  await newGame(page);

  // --- lúc đầu chỉ tải hình phố Hiên Nhà + khu hành chính; mở khu nào tải khu đó ---
  expect(await G(page, "w.chunksLoaded")).toEqual(["main_0", "main_1"]);
  await openAll(page);
  expect(await G(page, "w.chunksLoaded")).toEqual(["main_0", "main_1", "main_2", "main_3", "main_4"]);
  const tiles = await G(page, "w.stats.textures.filter((x) => x.name === 'main').reduce((n, x) => n + x.width, 0) / w.stats.rasterScale");
  expect(Math.abs(tiles - 8820), "Lớp phố chính phải phủ hết chiều dài đã mở").toBeLessThan(6);

  // --- bản đồ: phố Hiên Nhà đang có quầy; 3 khu dời tới được; khu hành chính không cho bán ---
  expect(await G(page, "[A.stall.id, A.stallDX, w.stallDX, A.stallRate(H(8))]")).toEqual(["hoasua", 0, 0, 1]);
  await page.locator('[data-action="map"]').tap();
  const map = page.locator('[data-name="Map"]');
  await expect(map.locator('.map-card[data-zone="hoasua"] .map-stall')).toHaveText("Quầy đang ở đây");
  await expect(map.locator("[data-move]")).toHaveCount(3);
  await expect(map.locator('.map-card[data-zone="admin"]')).toContainText("Không bán hàng ở đây");
  await expect(map.locator('.map-card[data-zone="admin"] [data-move]')).toHaveCount(0);
  const vp = page.viewportSize()!;
  for (const c of await map.locator(".map-card").all()) { const bb = (await c.boundingBox())!; expect(bb.x).toBeGreaterThanOrEqual(0); expect(bb.x + bb.width).toBeLessThanOrEqual(vp.width + 0.5); }
  // bảng nằm gọn trong màn hình (màn thấp thì cuộn bên trong), nút đóng bấm được
  const mc = (await map.locator(".card").boundingBox())!;
  expect(mc.y).toBeGreaterThanOrEqual(-0.5);
  expect(mc.y + mc.height).toBeLessThanOrEqual(vp.height + 0.5);
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "map_doi_quay") });
  await map.locator(".btn.x").tap();
  await page.waitForTimeout(350);

  // --- còn khách đang chờ thì chưa dời được ---
  const home0 = await G(page, "({ ...w.player.home })");
  const cart0 = await G(page, "w.hotspots.find((h) => h.id === 'cart').rect");
  await G(page, "(C.spawn('casual', undefined, true), 0)");
  await G(page, "(b.moveStall('cho'), 0)");
  await expect(page.locator(".toast")).toContainText("Còn khách đang chờ");
  expect(await G(page, "A.stall.id")).toBe("hoasua");
  await G(page, "C.clear()");

  // --- dời sang Chợ: mất 30 phút, cả quầy lệch 3640 ---
  await G(page, "t.set(s.day, H(8))");
  await moveStall(page, "cho");
  expect(await G(page, "[A.stall.id, w.stallDX, s.minuteOfDay, s.areas.stall]")).toEqual(["cho", 3640, 8 * 60 + 30, "cho"]);
  await expect(page.locator(".toast")).toContainText("Đã dời quầy tới Chợ Hiên Nhà");
  const home1 = await G(page, "({ ...w.player.home })");
  expect([home1.x - home0.x, home1.y - home0.y]).toEqual([3640, 0]);
  expect(await G(page, "w.player.atHome")).toBe(true);
  // 0.101.64: quầy đang ở chợ mà bấm "Đi tới Phố Hiên Nhà" thì phải thật sự về phố (trước đây vẫn đứng ở quầy)
  await G(page, "(b.travel('hoasua'), 0)");
  await page.waitForTimeout(100);
  await idle(page);
  expect(await G(page, "[w.player.c.wx < 3240, w.player.atHome]")).toEqual([true, false]);
  await G(page, "(w.placePlayer(), 0)");
  const cart1 = await G(page, "w.hotspots.find((h) => h.id === 'cart').rect");
  expect(cart1.map((v: number, i: number) => v - cart0[i])).toEqual([3640, 0, 3640, 0]);
  // xe cà phê là vật cản ở chỗ mới, chỗ cũ đi qua được
  expect(await G(page, "[w.nav.blocked(1690 + 3640, 1670), w.nav.blocked(1690, 1670)]")).toEqual([true, false]);
  // camera nhìn quầy
  const cam = await G(page, "w.camera");
  expect(Math.abs(cam.center - Math.min(cam.worldWidth - cam.viewWidth / 2, Math.max(cam.viewWidth / 2, 1620 + 3640)))).toBeLessThan(2);
  // đông vắng theo nơi bán
  expect(await G(page, "[A.stallRate(H(8)), A.stallRate(H(14))]")).toEqual([1.35, 0.8]);
  await page.waitForTimeout(600);
  await page.screenshot({ path: shot(info, "quay_o_cho") });

  // khách xếp hàng trước quầy ở chỗ mới; người kiểm tra cũng tới chỗ mới
  await G(page, "(w.lifeEnabled = true, C.spawn('casual', undefined, true), 0)");
  await page.evaluate(() => { const w = (window as any).__gpv.world; for (let i = 0; i < 60 * 20 && !w.customers.waiting; i++) w.step(0.05); });
  const cu = await G(page, "(() => { const c = C.front; return c ? { x: c.c.wx, y: c.c.wy } : null; })()");
  expect(cu, "Khách không tới được quầy ở chỗ mới").not.toBeNull();
  expect(Math.abs(cu.x - (1080 + 802 + 3640))).toBeLessThan(40);
  expect(await G(page, "w.patrol.stallDX")).toBe(3640);
  await G(page, "(C.clear(), w.lifeEnabled = false, 0)");
  // khách quen ngồi ở quầy đi theo quầy
  const mai = await G(page, "(t.set(s.day, H(9)), L.setClock(H(9), 'sunny', true), who('mai'))");
  expect([mai.away, Math.abs(mai.x - (1080 + 10 + 3640)) < 2]).toEqual([false, true]);
  expect(["idle", "talk"]).toContain(mai.anim);   // có khi đang trò chuyện với người bên cạnh

  // --- lưu / tải lại: quầy vẫn ở chợ ---
  await G(page, "b.saveNow()");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; g.world.traffic.enabled = false; g.world.patrol.enabled = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => (window as any).__gpv.world.chunksLoaded.length === 5, null, { timeout: 30_000 });
  await idle(page);
  await page.waitForTimeout(300);
  expect(await G(page, "[A.stall.id, w.stallDX, w.chunksLoaded.length]")).toEqual(["cho", 3640, 5]);
  expect(await G(page, "w.hotspots.find((h) => h.id === 'cart').rect[0]")).toBe(cart0[0] + 3640);

  // --- dời tiếp sang Bờ sông rồi về lại phố Hiên Nhà ---
  await G(page, "t.set(s.day, H(17))");
  await moveStall(page, "bosong");
  expect(await G(page, "[A.stall.id, w.stallDX, A.stallRate(H(18)), A.stallRate(H(10))]")).toEqual(["bosong", 6510, 1.4, 0.75]);
  // hàng khách (6 chỗ) nằm trọn trong phần phố đi được
  expect(await G(page, "w.nav.blocked(1080 + 1160 + 6510, 1720) || w.nav.blocked(1080 + 1050 + 6510, 1760)")).toBe(false);
  await page.waitForTimeout(600);
  await page.screenshot({ path: shot(info, "quay_o_bosong") });
  await moveStall(page, "congvien");
  expect(await G(page, "[A.stall.id, w.stallDX, A.stallRate(H(16)), A.stallRate(H(7)), A.stallRate(H(11))]")).toEqual(["congvien", 5060, 1.3, 1.15, 0.9]);
  await page.waitForTimeout(600);
  await page.screenshot({ path: shot(info, "quay_o_congvien") });
  // trễ quá thì không dời nữa
  await G(page, "t.set(s.day, H(23, 40))");
  await G(page, "(b.moveStall('hoasua'), 0)");
  await expect(page.locator(".toast")).toContainText("Trễ rồi");
  await G(page, "t.set(s.day + 1, H(9))");
  await moveStall(page, "hoasua");
  expect(await G(page, "[A.stall.id, w.stallDX, w.player.atHome]")).toEqual(["hoasua", 0, true]);
  expect(await G(page, "w.hotspots.find((h) => h.id === 'cart').rect")).toEqual(cart0);
  expect(await G(page, "[w.nav.blocked(1690, 1670), w.nav.blocked(1690 + 5060, 1670)]")).toEqual([true, false]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Người ở các khu mới: có mặt theo giờ, chạm vào thì nói chuyện", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true });
  await newGame(page);
  await openAll(page);
  const at = (h: number, m = 0) => G(page, `(t.set(s.day, H(${h}, ${m})), L.setClock(H(${h}, ${m}), 'sunny', true), ['cosau', 'chunam', 'ongbay', 'bena', 'anhphong'].map((id) => { const a = who(id); return [id, a.away, a.what, a.anim]; }))`);
  // 07:00: chợ đang họp, ông Bảy ngồi ghế đá, anh Phong chụp bình minh; bé Na đi học
  let r = await at(7);
  expect(r).toEqual([["cosau", false, "Bán rau", expect.any(String)], ["chunam", false, "Bán trái cây", expect.any(String)], ["ongbay", false, "Ngồi hóng mát", "sit"],
    ["bena", true, "Đi học", expect.any(String)], ["anhphong", false, "Chụp bình minh trên sông", expect.any(String)]]);
  // đứng đúng khu của mình
  const pos = await G(page, "['cosau', 'chunam', 'ongbay', 'anhphong'].map((id) => Math.round(who(id).x))");
  expect(pos[0]).toBeGreaterThan(4500); expect(pos[1]).toBeLessThan(5940);
  expect(pos[2]).toBeGreaterThan(5940); expect(pos[2]).toBeLessThan(7380);
  expect(pos[3]).toBeGreaterThan(7380);
  await G(page, "(b.travel('cho'), 0)");
  await idle(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: shot(info, "nguoi_o_cho") });
  // 16:00: chợ đã tan; công viên có ông Bảy và bé Na; anh Phong chụp hoàng hôn
  r = await at(16);
  expect(r.map((x: any[]) => [x[0], x[1]])).toEqual([["cosau", true], ["chunam", true], ["ongbay", false], ["bena", false], ["anhphong", false]]);
  await G(page, "(b.travel('congvien'), 0)");
  await idle(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: shot(info, "nguoi_o_congvien") });
  // 22:30: ai cũng về
  r = await at(22, 30);
  expect(r.every((x: any[]) => x[1] === true)).toBe(true);

  // chạm vào cô Sáu → hội thoại đúng tên, có nhắc chuyện chợ
  await at(8);
  await G(page, "(b.talk(L.get('cosau')), 0)");
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 15_000 });
  await G(page, "g.dialogue.advance()");
  const d = await G(page, "g.dialogue.state");
  expect(d.speaker).toBe("Cô Sáu");
  expect(d.text.length).toBeGreaterThan(20);
  await page.screenshot({ path: shot(info, "noi_chuyen_cosau") });
  for (let i = 0; i < 6 && (await G(page, "g.dialogue.state.open")); i++) { await G(page, "g.dialogue.advance()"); await page.waitForTimeout(80); }
  expect(errors, errors.join("\n")).toEqual([]);
});

// ---- phố dài ở chế độ ngang: tự đặt cỡ màn hình → chỉ chạy dưới cấu hình iPhone 15 ----
for (const [vw, vh, label] of [[844, 390, "điện thoại ngang 844×390"], [1366, 768, "máy tính 1366×768"]] as const) {
  test.describe("Phố dài, chơi ngang — " + label, () => {
    test.use({ viewport: { width: vw, height: vh }, deviceScaleFactor: vw > 1000 ? 1 : 3 });
    test.beforeEach(async ({}, info) => { test.skip(info.project.name !== "iPhone 15 (390x844@3)", "chỉ chạy dưới cấu hình iPhone 15"); });
    test("khung nhìn, kéo tới cuối phố, bản đồ, dời quầy", async ({ page }) => {
      const errors = await boot(page, undefined, { zones: true, hud: true });
      await newGame(page);
      // lúc đầu (phố Hiên Nhà + khu hành chính = 4500): thấy rộng hơn phố cũ, không vượt phần đã mở
      let cam = await G(page, "w.camera");
      expect(await G(page, "w.landscape")).toBe(true);
      expect(cam.worldWidth).toBe(4500);
      expect(cam.viewWidth).toBeGreaterThan(2500);
      expect(cam.viewWidth).toBeLessThanOrEqual(4501);
      await openAll(page);
      cam = await G(page, "w.camera");
      expect(cam.worldWidth).toBe(8820);
      expect(cam.viewWidth).toBeLessThan(8820);
      expect(Math.abs(cam.max - (8820 - cam.viewWidth))).toBeLessThan(1);
      // kéo tới cuối phố: không hở nền (lớp chính phủ tới mép phải)
      await G(page, "w.setCamera(99999)");
      cam = await G(page, "w.camera");
      expect(Math.abs(cam.x - cam.max)).toBeLessThan(1);
      const cover = await G(page, "w.stats.textures.filter((x) => x.name === 'main').reduce((n, x) => n + x.width, 0) / w.stats.rasterScale");
      expect(Math.abs(cover - 8820)).toBeLessThan(8);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `docs/screens/ngang_cuoi_pho_${vw}x${vh}.png` });
      // bảng bản đồ vừa màn hình; nút trong bảng bấm được
      await page.locator('[data-action="map"]').tap();
      const card = (await page.locator('[data-name="Map"] .card').boundingBox())!;
      expect(card.y).toBeGreaterThanOrEqual(-0.5);
      expect(card.y + card.height).toBeLessThanOrEqual(vh + 0.5);
      expect(card.x).toBeGreaterThanOrEqual(-0.5);
      expect(card.x + card.width).toBeLessThanOrEqual(vw + 0.5);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `docs/screens/ngang_map_${vw}x${vh}.png` });
      const mv = page.locator('[data-name="Map"] [data-move="bosong"]');
      await mv.scrollIntoViewIfNeeded();
      await mv.tap();
      await page.waitForTimeout(100);
      await idle(page);
      await page.waitForTimeout(600);
      expect(await G(page, "[A.stall.id, w.player.atHome]")).toEqual(["bosong", true]);
      // chủ quầy ở chỗ mới nằm trong màn hình, phía trên thanh dưới
      const me = await page.evaluate(() => { const w = (window as any).__gpv.world; const p = w.toScreen(w.player.c.wx, w.player.c.wy); const nav = document.querySelector(".bottom-nav")!.getBoundingClientRect(); return { x: p.x, y: p.y, navTop: nav.top }; });
      expect(me.x).toBeGreaterThan(0);
      expect(me.x).toBeLessThan(vw);
      expect(me.y).toBeLessThan(me.navTop);
      await page.screenshot({ path: `docs/screens/ngang_quay_bosong_${vw}x${vh}.png` });
      // xoay về dọc: vẫn đúng chỗ, không lỗi
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(900);
      expect(await G(page, "[w.landscape, A.stall.id, w.camera.worldWidth]")).toEqual([false, "bosong", 8820]);
      expect(errors, errors.join("\n")).toEqual([]);
    });
  });
}
