import { test, type Page } from "playwright/test";
import { boot, type Safe } from "../../tests/helpers";

/**
 * Bộ 10 ảnh App Store (28/12/2026): phố, đứng quầy, pha chế, trong UBND, phố dịp lễ, trong nhà trọ, cư dân trò chuyện, mưa, đêm, cốt truyện.
 * Ảnh ra ở docs/store/<iphone|ipad>/NN_ten.png. Mọi thứ trong ảnh là hình thật của game (không ghép).
 */
/** SHOT_LANG=en (ja, ko, fr, de): chụp game ở ngôn ngữ đó, ảnh ra docs/store/<ngôn ngữ>/<máy>/. Không đặt thì chụp tiếng Việt. */
const L = process.env.SHOT_LANG || "vi", DIR = `docs/store/${L === "vi" ? "" : L + "/"}`;
test.use({ locale: { vi: "vi-VN", en: "en-US", ja: "ja-JP", ko: "ko-KR", fr: "fr-FR", de: "de-DE" }[L], timezoneId: { vi: "Asia/Ho_Chi_Minh", en: "America/New_York", ja: "Asia/Tokyo", ko: "Asia/Seoul", fr: "Europe/Paris", de: "Europe/Berlin" }[L] });
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, M = g.world.minds, cs = w.customers, D = b.decor, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

test("ảnh App Store", async ({ page }, info) => {
  const out = (n: string) => `${DIR}${info.project.name}/${n}.png`, tall = info.project.name === "iphone";
  // màn dọc hẹp hơn: đưa khách ra khỏi cột nút bên phải
  const aim = async (dx: number) => { if (tall) { await G(page, `(w.centerOn(w.player.home.x + ${dx}, false), w.step(0.05), 0)`); await page.waitForTimeout(500); } };
  await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true, crowd: true, traffic: true, zones: true, seasons: true, minds: true, classes: true, calm: true, arcs: true } as any);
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
    // 0.41.1: quán đã có hộp đèn tên quán, khá nhiều người biết tới
    st.update((d) => { d.brand = { aw: 62, buzz: 20, sign: 2, cups: 80 }; }); w.setBrandSign(2);
    b.arcs.enabled = false;   // tuyến truyện chỉ bật ở ảnh 08 (không chen vào ảnh suy nghĩ)
  })()`);
  await page.waitForFunction(() => (window as any).__gpv.world.chunksLoaded.length >= 5, null, { timeout: 120_000 });
  const settle = async (seconds = 25) => { await G(page, `(() => { for (let i = 0; i < ${seconds * 10}; i++) w.step(0.1); })()`); await page.waitForTimeout(1800); };
  const queue = (n: number, recipes = ["sua", "den", "tratac", "bacxiu"]) => G(page, `(() => { cs.clear(); const r = ${JSON.stringify(recipes)}; for (let i = 0; i < ${n}; i++) { const c = cs.spawn(undefined, r[i % r.length]); if (c) { c.patience = c.max = 99999; } } for (let i = 0; i < 400 && cs.list.some((c) => c.state === "arriving"); i++) w.step(0.25); })()`);
  const scene = async (day: number, h: number, m: number, kind: string, customers: number) => {
    await G(page, "(b.stallPanel.close(), b.ordersPanel.close(), 0)");   // 0.37.1: không để bảng nào mở sót sang ảnh phố
    await G(page, `(t.forced = "${kind}", t.set(${day}, H(${h}, ${m})), b.applySeason(), 0)`);
    await queue(customers);
    await G(page, `(t.set(${day}, H(${h}, ${m})), 0)`);
    await settle();
    await G(page, `(t.set(${day}, H(${h}, ${m})), 0)`);
    await page.waitForTimeout(600);
  };

  // ảnh phố không để bong bóng thoại (hay đè nhau, bị mép màn hoặc cột nút cắt); chỉ ảnh "cư dân trò chuyện" mới hiện
  await G(page, "(() => { const f = M.placeBubble; M.placeBubble = function (m) { f.call(this, m); if (window.__quiet && m !== window.__only) { const q = this.bubbles.get(m); if (q) { q.t.visible = false; q.g.visible = false; if (q.s) q.s.visible = false; } } }; const dr = M.drawBubble; M.drawBubble = function (m, ...r) { if (window.__quiet && m !== window.__only) { m.say = null; const q = this.bubbles.get(m); if (q) { q.t.visible = false; q.g.visible = false; if (q.s) q.s.visible = false; } return; } return dr.call(this, m, ...r); }; cs.drawLine = () => {}; window.__quiet = true; })()");
  const tidy = async (quiet = true) => { await G(page, `(window.__quiet = ${quiet}, [...M.bubbles.keys()].forEach((m) => M.placeBubble(m)), 0)`); await page.waitForTimeout(250); };

  // 0.37.1: bộ ảnh theo bản hiện tại — khu phố có chiều sâu, cư dân có suy nghĩ, người làm ăn với quán
  // 01. phố ban ngày
  await scene(5, 8, 20, "sunny", 3);
  await aim(190);
  await tidy();
  await page.screenshot({ path: out("01_pho_ban_ngay") });
  // 02. hai cư dân dừng lại trò chuyện (bong bóng câu nói)
  await scene(5, 9, 10, "sunny", 2);
  await G(page, `(() => { cs.clear(); const L = w.life; const x = w.player.home.x + 560;
    const sp = (l) => { for (let i = 0; i < 40; i++) { const p = L.spawnPasser(l); if (p) return p; w.step(0.25); } return null; };   // 0.41.1: chỗ xuất hiện có người thì chờ
    const pa = sp(true), pb = sp(false);
    const a = M.list.find((m) => m.c === pa.c), c = M.list.find((m) => m.c === pb.c);
    for (const m of [a, c]) { m.plan = null; m.c.visible = true; m.needs = { hunger: 0, coffee: 0, tired: 0, social: 95 }; m.chatty = true; }
    a.c.wx = x - 45; a.c.wy = 1752; a.c.dir = 1; c.c.wx = x + 45; c.c.wy = 1752; c.c.dir = -1; M.startChat(a, c); window.__only = a;
    for (let i = 0; i < 30; i++) w.step(0.1); w.centerOn(x - ${tall ? 60 : 230}, false); })()`);
  await G(page, "(() => { const m = window.__only; m.say = 'Đi làm nè, còn bạn?'; m.sayT = 60; m.think = false; M.drawBubble(m); for (const v of w.traffic.vehicles) if (Math.abs(v.x - m.c.wx) < 620) v.x += v.x < m.c.wx ? -1400 : 1400; })()");   // xe không che hai người
  await page.waitForTimeout(400);
  await page.screenshot({ path: out("07_cu_dan_tro_chuyen") });
  await G(page, "(window.__only = null, 0)"); await tidy();
  // 04. mưa
  await scene(5, 16, 10, "heavyRain", 2);
  await aim(190);
  await tidy();
  await page.screenshot({ path: out("08_mua") });
  // 05. đêm có đèn
  await scene(5, 20, 15, "sunny", 3);
  await aim(190);
  await tidy();
  await page.screenshot({ path: out("09_dem") });
  // 06. Pha chế
  await scene(6, 9, 5, "sunny", 2);
  await G(page, "(() => { void b.brew(biz.recipe('bacxiu')); })()");
  await page.waitForTimeout(900);
  // làm đúng các bước thật: sữa đặc, sữa tươi, gác phin, xay, châm nước, cà phê đang nhỏ giọt
  await G(page, "(() => { const p = b.brewPanel; p.use('cup', 'mat'); p.pourExact('condensed', 'cup', 0.15); p.pourExact('milk', 'cup', 0.35); p.use('phin', 'cup'); p.holdExact('grind', 1); p.kettle.t = 1; p.use('beans', 'phin'); p.pourExact('kettle', 'phin', 1); })()");
  await page.waitForTimeout(2600);
  await page.screenshot({ path: out("03_pha_che") });
  await G(page, "(b.brewPanel.close?.(), 0)");
  await page.waitForTimeout(900);
  await G(page, "(b.stallPanel.close(), 0)");
  // 09. phố lên đèn dịp lễ: dây lồng đèn quanh xe cà phê
  await scene(6, 19, 10, "sunny", 2);
  await G(page, `(() => { w.setSeason({ tint: 0xffffff, alpha: 0, petals: null, deco: "lanterns" }); w.centerOn(w.player.home.x + ${tall ? 190 : 0}, false); for (let i = 0; i < 10; i++) w.step(0.1); })()`);
  await page.waitForTimeout(1200);
  await tidy();
  await page.screenshot({ path: out("05_le_hoi") });
});


/**
 * Ảnh 10: màn mở đầu cốt truyện.
 * Mọi thứ trong ảnh là hình thật của game.
 */
const G2 = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, E = g.events, D = g.debt, P = g.prologue, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;

test("ảnh App Store: màn mở đầu cốt truyện", async ({ page }, info) => {
  const out = (n: string) => `${DIR}${info.project.name}/${n}.png`;
  await boot(page, info.project.metadata?.safe as Safe, { fx: true, life: true, tutorial: true, prologue: true, debt: true, events: true, zones: true, roles: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-field="name"]').fill("Thảo");
  await page.locator('[data-gender="f"]').tap();
  await page.locator('[data-panel="start"]').tap();
  const pro = page.locator('[data-name="Prologue"]');
  await pro.waitFor({ state: "visible", timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: out("10_cot_truyen") });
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
});

/** Ảnh 02 (27/12/2026, thay ảnh tuyến truyện): đứng sau quầy trong quán, ba khách, ba mâm đang làm dở. */
test("ảnh App Store: đứng quầy trong quán", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe, { dream: true, seasons: false } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-field="shop"]').fill("Cà Phê Góc Phố");
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await G(page, `(() => { st.update((d) => { d.money = 2_480_000; d.reputation = 186; d.repLevel = 4; d.upgrades = { canopy: 2, machine: 2, menu: 2, seats: 2 }; d.tips = ["Counter"]; d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; for (const k of Object.keys(d.stock)) d.stock[k] = 600; });
    b.papers.grantAll(); t.forced = "sunny"; t.set(5, H(8, 40)); b.counter.rate = () => 0; void b.enterCafe(); })()`);
  await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return b.counterPanel.isOpen && !b.fader.busy; });
  await G(page, `(() => { const C = b.counter; C.spawn({ type: "student", face: "k13", name: "", recipe: "sua" }); C.spawn({ type: "casual", face: "ongbay", name: "Ông Bảy", recipe: "den" }); C.spawn({ type: "office", face: "k16", name: "", recipe: "tratac" }); })()`);
  await page.waitForTimeout(1500);
  // khách giữa đã đủ ly, khách trái đang nhỏ phin, khách phải mới có đá và trà
  await G(page, `(() => { const C = b.counter, all = (i, n) => { C.sel = i; for (let k = 0; k < n; k++) { const s = C.nextStep(i); if (!s) break; C.sel = i; C.tap(s.st); for (const x of C.trays[i].steps) if (x.left !== undefined && k < n - 1) { delete x.left; x.done = true; } } };
    const of = (r) => C.guests.findIndex((g) => g && g.recipe === r); all(of("den"), 9); for (const x of C.trays[of("den")].steps) { delete x.left; x.done = true; } all(of("tratac"), 3); all(of("sua"), 3); C.sel = of("sua"); C.onChange(); })()`);
  await page.waitForTimeout(3200);
  await page.screenshot({ path: `${DIR}${info.project.name}/02_trong_quan.png` });
});

/** Ảnh 04 và 06 (28/12/2026, thay ảnh thương hiệu và suy nghĩ): vào bên trong toà nhà, gặp người trực ở quầy. */
test("ảnh App Store: trong các toà nhà", async ({ page }, info) => {
  const out = (n: string) => `${DIR}${info.project.name}/${n}.png`, box = page.locator('[data-name="Inside"]');
  await boot(page, info.project.metadata?.safe as Safe, { zones: true, debt: true, law: true, fair: true, health: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-field="shop"]').fill("Cà Phê Góc Phố");
  await page.locator('[data-panel="start"]').tap();
  const idle = () => page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
  await idle();
  await G(page, "(t.forced = 'sunny', t.set(5, H(9, 20)), st.update((d) => { d.money = 2_480_000; d.reputation = 186; d.repLevel = 4; d.health = { energy: 62 }; }), 0)");
  await page.addStyleTag({ content: ".toast{display:none!important}" });
  await G(page, "(void b.enterRoom('ubnd'), 0)");
  await box.waitFor({ state: "visible" }); await idle();
  await box.locator('[data-task="biz"]').tap();
  await page.waitForTimeout(700);
  await box.locator('[data-in="ok"]').tap();
  await page.waitForTimeout(520);   // dấu "ĐÃ CẤP" vừa đóng xuống
  await page.screenshot({ path: out("04_trong_ubnd") });
  await page.waitForTimeout(2500);
  await box.locator('[data-in="out"]').tap(); await box.waitFor({ state: "hidden" }); await idle();
  await G(page, "(t.set(5, H(12, 10)), void b.enterRoom('home'), 0)");
  await box.waitFor({ state: "visible" }); await idle();
  await page.waitForTimeout(900);
  await page.screenshot({ path: out("06_trong_nha_tro") });
});
