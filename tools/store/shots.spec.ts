import { test, type Page } from "@playwright/test";
import { boot, type Safe } from "../../tests/helpers";

/**
 * Bộ 7 ảnh App Store (bản 0.28): phố ban ngày, mưa, đêm có đèn, Đơn hàng, Pha chế, Tết, hoàng hôn bờ sông.
 * Ảnh ra ở docs/store/<iphone|ipad>/NN_ten.png. Mọi thứ trong ảnh là hình thật của game (không ghép).
 */
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, D = b.decor, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

test("ảnh App Store", async ({ page }, info) => {
  const out = (n: string) => `docs/store/${info.project.name}/${n}.png`;
  await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true, crowd: true, traffic: true, zones: true, seasons: true, minds: true, classes: true, calm: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-field="shop"]').fill("Cà Phê Góc Phố");
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  // một quán đã chơi được ít lâu: uy tín Lv.4, quầy mức 2, vài món trang trí, kho đầy
  await G(page, `(() => {
    st.update((d) => { d.money = 2_480_000; d.reputation = 186; d.repLevel = 4; d.upgrades = { canopy: 2, machine: 2, menu: 2, seats: 2 }; d.tips = ["Upgrade", "Decorate", "Map", "Offices", "Ingredients", "Reputation", "Bag", "QuestLog", "Season", "Journal", "Plans"];
      for (const k of Object.keys(d.stock)) d.stock[k] = Math.max(d.stock[k], 600); });
    b.papers.grantAll(); b.applyZones(); b.showStall();
    const items = [["lantern_stand", 1330, 1560], ["light_pole", 1905, 1590], ["pot_flower", 1250, 1730], ["tree_pot", 2060, 1500], ["sign_welcome", 1560, 1790], ["bike_flower", 2230, 1640]];
    for (const [id, x, y] of items) { D.grant(id); D.place(id, { x, y }); }
    b.showDecor();
    b.ui.setQuestMode("mini");   // 0.37.1: bảng nhiệm vụ thu gọn để thấy rõ phố
  })()`);
  await page.waitForFunction(() => (window as any).__gpv.world.chunksLoaded.length >= 5, null, { timeout: 120_000 });
  const settle = async (seconds = 25) => { await G(page, `(() => { for (let i = 0; i < ${seconds * 10}; i++) w.step(0.1); })()`); await page.waitForTimeout(1800); };
  const queue = (n: number, recipes = ["sua", "den", "tratac", "bacxiu"]) => G(page, `(() => { cs.clear(); const r = ${JSON.stringify(recipes)}; for (let i = 0; i < ${n}; i++) { const c = cs.spawn(undefined, r[i % r.length]); if (c) c.patience = c.max = 99999; } for (let i = 0; i < 400 && cs.list.some((c) => c.state === "arriving"); i++) w.step(0.25); })()`);
  const scene = async (day: number, h: number, m: number, kind: string, customers: number) => {
    await G(page, "(b.stallPanel.close(), b.ordersPanel.close(), 0)");   // 0.37.1: không để bảng nào mở sót sang ảnh phố
    await G(page, `(t.forced = "${kind}", t.set(${day}, H(${h}, ${m})), b.applySeason(), 0)`);
    await queue(customers);
    await G(page, `(t.set(${day}, H(${h}, ${m})), 0)`);
    await settle();
    await G(page, `(t.set(${day}, H(${h}, ${m})), 0)`);
    await page.waitForTimeout(600);
  };

  // 1. phố ban ngày
  await scene(5, 8, 20, "sunny", 3);
  await page.screenshot({ path: out("01_pho_ban_ngay") });
  // 2. mưa
  await scene(5, 16, 10, "heavyRain", 2);
  await page.screenshot({ path: out("02_mua") });
  // 3. đêm có đèn
  await scene(5, 20, 15, "sunny", 3);
  await page.screenshot({ path: out("03_dem") });
  // 4. Đơn hàng
  await scene(6, 9, 5, "sunny", 4);
  await G(page, "(biz.addReady('sua', 3), biz.addReady('den', 2), biz.addReady('tratac', 3), b.ordersPanel.show(), 0)");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out("04_don_hang") });
  await G(page, "(b.ordersPanel.close(), 0)");
  // 5. Pha chế
  await G(page, "(() => { const p = b.brewPanel; void b.brew(biz.recipe('bacxiu')); p.debugPos = 0.5; })()");
  await page.waitForTimeout(900);
  await G(page, "(() => { const p = b.brewPanel; p.hit(); p.hit(); p.debugPos = 0.47; })()");
  await page.waitForTimeout(700);
  await page.screenshot({ path: out("05_pha_che") });
  await G(page, "(() => { const p = b.brewPanel; p.debugPos = 0.5; p.hit(); p.hit(); p.debugPos = null; })()");
  await page.waitForTimeout(1500);
  await G(page, "(b.stallPanel.close(), 0)");
  // 6. Tết
  await scene(15, 10, 30, "sunny", 3);
  await page.screenshot({ path: out("06_tet") });
  // 7. hoàng hôn ở bờ sông (dời quầy tới đó)
  await G(page, "(cs.clear(), b.areas.moveStall('bosong'), b.applyZones(), b.showStall(), b.showDecor(), w.placePlayer(), 0)");
  await scene(20, 17, 40, "sunny", 3);
  await G(page, "(w.centerOn(w.player.home.x, false), 0)");
  await settle(4);
  await page.screenshot({ path: out("07_bo_song") });
});

/**
 * Ảnh bổ sung bản 1.3 (08–10): màn mở đầu cốt truyện, Sổ thu chi, chuyện đời sống.
 * Mọi thứ trong ảnh là hình thật của game.
 */
const G2 = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, E = g.events, D = g.debt, P = g.prologue, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

test("ảnh App Store 1.3: cốt truyện, sổ thu chi, chuyện đời sống", async ({ page }, info) => {
  const out = (n: string) => `docs/store/${info.project.name}/${n}.png`;
  await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true, tutorial: true, prologue: true, debt: true, events: true, zones: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-field="name"]').fill("Thảo");
  await page.locator('[data-gender="f"]').tap();
  await page.locator('[data-panel="start"]').tap();
  const pro = page.locator('[data-name="Prologue"]');
  await pro.waitFor({ state: "visible", timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: out("08_cot_truyen") });
  await pro.locator('[data-pro="skip"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  await G2(page, "(g.dialogue.close(), g.tutorial.skip(), 0)");
  await page.waitForTimeout(800);
  // đóng hết bảng thưởng nhiệm vụ còn treo
  for (let i = 0; i < 4; i++) {
    const claim = page.getByRole("button", { name: "Nhận thưởng" }).or(page.locator("button", { hasText: "Nhận thưởng" })).first();
    if (!(await claim.isVisible().catch(() => false))) break;
    await claim.tap();
    await page.waitForTimeout(900);
  }
  // 09. Sổ thu chi: có tiền trọ, một khoản mượn mẹ và một khoản vay quỹ
  await G2(page, "(st.update((d) => { d.money = 1_420_000; d.reputation = 40; d.repLevel = 2; }), D.borrow('family', 1000000), D.borrow('bank', 2000000), b.debtPanel.show(), 0)");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out("09_so_thu_chi") });
  await G2(page, "(b.debtPanel.close(), 0)");
  // 10. Chuyện hôm nay: bà Tám chủ trọ gõ cửa
  await G2(page, "(st.update((d) => { d.money = 90_000; }), E.start('rent-late'), b.showEvent(0), 0)");
  await page.waitForTimeout(3000);
  console.log("eventWait", await G2(page, "[b.eventWait, b.eventPanel.el.dataset.event]"));
  await page.screenshot({ path: out("10_chuyen_doi_thuong") });
});
