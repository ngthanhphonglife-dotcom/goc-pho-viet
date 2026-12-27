import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 19 — Bản đồ & mở rộng khu vực.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, A = b.areas, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
/** Đặt uy tín rồi cho game xét lên cấp; bấm "Tuyệt!" ở từng bảng lên cấp. */
async function reach(page: Page, rep: number, levels: number) {
  await G(page, `(st.update({ reputation: ${rep} }), b.progress(), 0)`);
  for (let i = 0; i < levels; i++) {
    const ok = page.locator('[data-name="LevelUp"] [data-panel="ok"]');
    await ok.waitFor({ state: "visible", timeout: 15_000 });
    await page.waitForTimeout(350);
    await ok.tap();
    await page.waitForTimeout(450);
  }
  // lên cấp xong có khi còn bảng thưởng nhiệm vụ uy tín đủ cùng lúc: bấm nhận cho hết
  for (let i = 0; i < 12 && await G(page, "b.progressing"); i++) {
    await page.locator('[data-panel="ok"]:visible, [data-panel="claim"]:visible').first().tap({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(400);
  }
  expect(await G(page, "b.progressing")).toBe(false);
}
async function travel(page: Page, id: string) {
  await page.locator('[data-action="map"]').tap();
  await page.locator(`[data-name="Map"] [data-go="${id}"]`).tap();
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 10_000 });
  await page.waitForTimeout(250);
}

test("Phase 19: bản đồ, mở khu theo uy tín, đi tới bằng bản đồ, lợi ích từng khu", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true });
  await newGame(page);

  // --- lúc đầu: phố Hiên Nhà + khu hành chính mở; chợ, công viên, bờ sông còn khoá ---
  let cam = await G(page, "w.camera");
  expect([cam.fullWidth, cam.worldWidth]).toEqual([8820, 4500]);
  expect(Math.abs(cam.center - 1620), "Vào game nhìn xe cà phê").toBeLessThan(1);
  expect(Math.abs(cam.max - (4500 - cam.viewWidth))).toBeLessThan(1);
  expect(await G(page, "[A.level, A.open.map((z) => z.id), A.limitX, A.next.id, s.areas.seen]")).toEqual([1, ["hoasua", "admin"], 4500, "cho", ["hoasua", "admin"]]);
  expect(await G(page, "A.rateMul()")).toBe(1);

  // --- bảng bản đồ ---
  await page.locator('[data-action="map"]').tap();
  const map = page.locator('[data-name="Map"]');
  await expect(map).toBeVisible();
  await expect(map.locator(".map-card")).toHaveCount(5);
  await expect(map.locator(".map-card.locked")).toHaveCount(3);
  await expect(map.locator('.map-card[data-zone="hoasua"]')).toContainText("Bạn đang ở đây");
  await expect(map.locator('.map-card[data-zone="cho"]')).toContainText("Mở khi uy tín đạt Lv.2");
  await expect(map.locator('.map-card[data-zone="bosong"]')).toContainText("Lv.4");
  await expect(map.locator(".map-quest")).toContainText("Bán 20 ly cà phê · Phố Hiên Nhà");
  await expect(map.locator("[data-go]")).toHaveCount(1);
  for (const im of await map.locator(".map-thumb").all()) expect(await im.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
  // bảng nằm gọn trong màn hình, các thẻ không tràn ngang
  const vp = page.viewportSize()!;
  const card = (await map.locator(".card").boundingBox())!;
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(vp.width + 0.5);
  for (const c of await map.locator(".map-card").all()) { const bb = (await c.boundingBox())!; expect(bb.x + bb.width).toBeLessThanOrEqual(card.x + card.width + 0.5); }
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "map_dau") });

  // --- đi tới khu hành chính bằng bản đồ ---
  await map.locator('[data-go="admin"]').tap();
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 10_000 });
  let me = await G(page, "w.player.pos");
  expect(me.x).toBeGreaterThan(3300);
  expect(me.x).toBeLessThan(4400);
  cam = await G(page, "w.camera");
  expect(Math.abs(cam.center - Math.min(cam.worldWidth - cam.viewWidth / 2, Math.max(cam.viewWidth / 2, me.x)))).toBeLessThan(2);
  await expect(page.locator(".toast")).toContainText("Khu hành chính");
  await page.waitForTimeout(700);
  await page.screenshot({ path: shot(info, "khu_hanhchinh") });
  // ba cơ quan đều là điểm tương tác mở bảng giấy tờ
  const hs = await G(page, "w.hotspots.filter((h) => h.action === 'offices').map((h) => h.id)");
  expect(hs).toEqual(["ubnd", "yte", "congan", "qltt", "nganhang"]);   // 0.38: thêm đội quản lý thị trường, ngân hàng
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'yte')), 0)");   // Phase 103: ubnd, ngân hàng thì vào bên trong
  await expect(page.locator('[data-name="Offices"]')).toBeVisible();
  await page.waitForTimeout(350);
  await page.locator('[data-name="Offices"] .btn.x').tap();
  // nút "đi khu hành chính" trong Túi đồ giờ đi bộ tới UBND, không còn tốn 40 phút xe buýt
  const m0 = await G(page, "s.minuteOfDay");
  await G(page, "(b.world.placePlayer(), b.goOffices(), 0)");
  await expect(page.locator('[data-name="Offices"]')).toBeVisible();
  expect(await G(page, "s.minuteOfDay") - m0).toBeLessThan(5);
  await page.waitForTimeout(350);
  await page.locator('[data-name="Offices"] .btn.x').tap();

  // --- uy tín Lv.2 → mở Chợ ---
  await reach(page, 45, 1);
  await expect(page.locator(".toast")).toContainText("mở khu Chợ Hiên Nhà");
  expect(await G(page, "[w.camera.worldWidth, A.unlocked('cho'), s.areas.seen.includes('cho'), A.next.id]")).toEqual([5940, true, true, "congvien"]);
  await travel(page, "cho");
  me = await G(page, "w.player.pos");
  expect(me.x).toBeGreaterThan(4500);
  expect(me.x).toBeLessThan(5940);
  await page.waitForTimeout(700);
  await page.screenshot({ path: shot(info, "khu_cho") });
  // sạp sỉ: buổi sáng rẻ hơn 15% (làm tròn 500đ); buổi chiều không bán
  await G(page, "t.set(s.day, H(9))");
  const base = await G(page, "(b.biz.priceMul = 1, b.biz.price('beans'))");
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'sapcho')), 0)");
  const shop = page.locator('[data-name="Shop"]');
  await expect(shop).toBeVisible();
  await expect(shop).toHaveAttribute("data-place", "market");
  await expect(shop.locator(".head span")).toHaveText("Sạp sỉ chợ Hiên Nhà");
  const cheap = Math.round((base * 0.85) / 500) * 500;
  expect(cheap).toBeLessThan(base);
  expect(await shop.locator('[data-pack="beans"] [data-price]').getAttribute("data-price")).toBe(String(cheap));
  const money0 = await G(page, "s.money"), stock0 = await G(page, "b.biz.stock('beans')");
  await shop.locator('[data-pack="beans"] [data-qty="plus"]').tap();
  await page.screenshot({ path: shot(info, "sap_si") });
  await shop.locator('[data-panel="buy"]').tap();
  expect(await G(page, "s.money")).toBe(money0 - cheap);
  expect(await G(page, "b.biz.stock('beans')")).toBeGreaterThan(stock0);
  await page.waitForTimeout(350);
  await shop.locator(".btn.x").tap();
  await G(page, "t.set(s.day, H(13))");
  await G(page, "(b.showMarket(), 0)");
  await expect(page.locator(".toast")).toContainText("chỉ bán buổi sáng");
  await expect(shop).toBeHidden();
  // tạp hoá Cô Ba vẫn giá thường
  await G(page, "(b.showShop(), 0)");
  await expect(shop).toHaveAttribute("data-place", "coba");
  expect(await shop.locator('[data-pack="beans"] [data-price]').getAttribute("data-price")).toBe(String(base));
  await page.waitForTimeout(350);
  await shop.locator(".btn.x").tap();

  // --- uy tín Lv.3 → Công viên: khách +10%, dán tờ rơi thêm +15% trong ngày ---
  await reach(page, 140, 1);
  expect(await G(page, "[w.camera.worldWidth, A.unlocked('congvien')]")).toEqual([7380, true]);
  expect(await G(page, "A.rateMul(H(10))")).toBeCloseTo(1.1, 5);
  await travel(page, "congvien");
  await page.waitForTimeout(700);
  await page.screenshot({ path: shot(info, "khu_congvien") });
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'flyer')), 0)");
  await expect(page.locator(".toast")).toContainText("Đã dán tờ rơi");
  expect(await G(page, "[A.flyerToday, s.areas.flyerDay === s.day]")).toEqual([true, true]);
  expect(await G(page, "A.rateMul(H(10))")).toBeCloseTo(1.1 * 1.15, 5);
  expect(await G(page, "A.flyer()")).toBe(false);
  expect(await G(page, "(t.set(s.day + 1, H(8)), [A.flyerToday, A.rateMul(H(10))])")).toEqual([false, 1.1]);

  // --- uy tín Lv.4 → Bờ sông: chiều tối khách +10%, ngắm hoàng hôn +2 uy tín mỗi ngày ---
  await reach(page, 300, 1);
  expect(await G(page, "[w.camera.worldWidth, A.unlocked('bosong'), A.next]")).toEqual([8820, true, null]);
  expect(await G(page, "[A.rateMul(H(12)), A.rateMul(H(18)), A.rateMul(H(21))]")).toEqual([1.1, 1.1 * 1.1, 1.1]);
  await travel(page, "bosong");
  me = await G(page, "w.player.pos");
  expect(me.x).toBeGreaterThan(7380);
  cam = await G(page, "w.camera");
  expect(cam.x).toBeLessThanOrEqual(cam.max + 0.5);
  await G(page, "t.set(s.day, H(12))");
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'sunset')), 0)");
  await expect(page.locator(".toast")).toContainText("17:00–18:30");
  expect(await G(page, "s.reputation")).toBe(300);
  await G(page, "t.set(s.day, H(17, 30))");
  await page.waitForTimeout(600);
  await page.screenshot({ path: shot(info, "khu_bosong") });
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'sunset')), 0)");
  await expect(page.locator(".toast")).toContainText("+2 uy tín");
  expect(await G(page, "[s.reputation, A.sunsetToday, A.sunset()]")).toEqual([302, true, 0]);

  // --- bản đồ khi đã mở hết ---
  await page.locator('[data-action="map"]').tap();
  await expect(map.locator(".map-card.locked")).toHaveCount(0);
  await expect(map.locator('.map-card[data-zone="bosong"]')).toContainText("Bạn đang ở đây");
  await expect(map.locator("[data-go]")).toHaveCount(4);
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "map_mo_het") });
  await map.locator('[data-go="hoasua"]').tap();
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 10_000 });
  expect(await G(page, "w.player.atHome")).toBe(true);
  expect(Math.abs((await G(page, "w.camera")).center - 1620)).toBeLessThan(1);

  // --- lưu / tải lại: các khu vẫn mở, đứng đúng chỗ ---
  await travel(page, "bosong");
  const pos = await G(page, "w.player.pos");
  await G(page, "b.saveNow()");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; g.world.traffic.enabled = false; g.world.patrol.enabled = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  expect(await G(page, "[w.camera.worldWidth, s.areas.seen.length, s.areas.sunsetDay === s.day]")).toEqual([8820, 5, true]);
  const back = await G(page, "w.player.pos");
  expect(Math.hypot(back.x - pos.x, back.y - pos.y)).toBeLessThan(35);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 19: đi bộ tới mép khu chưa mở thì dừng; người và xe dùng hết phần phố đã mở; save cũ không lỗi", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { zones: true, life: true });
  await newGame(page);
  const step = (s: number) => page.evaluate((sec) => { const w = (window as any).__gpv.world; for (let i = 0; i < sec * 20; i++) w.step(0.05); }, s);

  // phần đi được dừng ở mép khu hành chính (4500); các hệ thống trên phố dùng cùng mép đó
  expect(await G(page, "[w.limitX, w.nav.maxX, w.life.worldWidth, w.traffic.worldWidth, w.patrol.worldWidth, w.customers.worldW]")).toEqual([4500, 4460, 4500, 4500, 4500, 4500]);
  expect(await G(page, "[w.nav.blocked(4400, 1500), w.nav.blocked(4480, 1500), w.nav.blocked(5000, 1500)]")).toEqual([false, true, true]);
  await G(page, "w.player.setPos(4380, 1560)");
  await page.keyboard.down("d");
  await step(1.2);
  await page.keyboard.up("d");
  await step(0.1);
  const me = await G(page, "w.player.pos");
  expect(me.x).toBeGreaterThan(4420);
  expect(me.x).toBeLessThanOrEqual(4460.5);
  await expect(page.locator(".toast")).toContainText("Phía trước là Chợ Hiên Nhà — mở khi uy tín đạt Lv.2");

  // chạm để đi sang khu hành chính: tìm được đường qua chỗ nối hai khu, không xuyên vật cản
  const path = await G(page, "w.nav.findPath({ x: 1742, y: 1620 }, { x: 3600, y: 1400 })");
  expect(path.length).toBeGreaterThan(0);
  for (const p of path) expect(await G(page, `w.nav.blocked(${p.x}, ${p.y})`)).toBe(false);
  // cây, cột đèn ở khu mới là vật cản
  await G(page, "w.setLimit(8820)");
  expect(await G(page, "[w.nav.blocked(6000, 1320), w.nav.blocked(6470, 1320), w.nav.blocked(6300, 1600)]")).toEqual([true, true, false]);
  // phố dài hơn → người qua đường nhiều hơn tương ứng
  expect(await G(page, "Math.round(w.life.crowdScale * 100)")).toBe(272);
  await G(page, "w.setLimit(4500)");

  // khách tới từ mép phải mới vẫn tới được quầy
  const ok = await G(page, "(() => { const c = w.customers.spawn('casual', undefined, false); return c ? c.c.wx : null; })()");
  expect(ok).toBe(4640);
  await step(22);
  expect(await G(page, "w.customers.waiting")).toBe(1);

  // save cũ chưa có dữ liệu khu: không báo lại các khu đã đủ điều kiện, không lỗi
  expect(await G(page, "(st.update((d) => { delete d.areas; d.reputation = 90; d.repLevel = 3; }), A.ensure(), b.applyZones(true), [s.areas.seen, w.limitX])")).toEqual([["hoasua", "admin", "cho", "congvien"], 7380]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 19: test các phase cũ vẫn chạy trên phố ở bề rộng ban đầu", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe);
  await newGame(page);
  expect(await G(page, "[w.camera.worldWidth, w.limitX, w.life.crowdScale]")).toEqual([3240, 3240, 1]);
});
