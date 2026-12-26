import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 23 — Cài đặt đầy đủ, trợ năng, đa ngôn ngữ (Tiếng Việt / English).

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value, set = b.settings;
  const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const idle = (page: Page) => page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 15_000 });

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
async function fits(page: Page, name: string) {
  const vp = page.viewportSize()!;
  const card = (await page.locator(`[data-name="${name}"] .card`).boundingBox())!;
  expect(card.y, name + " tràn trên").toBeGreaterThanOrEqual(-0.5);
  expect(card.y + card.height, name + " tràn dưới").toBeLessThanOrEqual(vp.height + 0.5);
  expect(card.x, name + " tràn trái").toBeGreaterThanOrEqual(-0.5);
  expect(card.x + card.width, name + " tràn phải").toBeLessThanOrEqual(vp.width + 0.5);
}
const close = async (page: Page, name: string) => { await page.waitForTimeout(350); await page.locator(`[data-name="${name}"] .btn.x`).tap(); await page.waitForTimeout(300); };

test("Phase 23: đồ hoạ, khung hình, cỡ chữ, tương phản, giảm chuyển động, mù màu", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true });
  await newGame(page);
  const dpr = await page.evaluate(() => window.devicePixelRatio);

  // --- bảng Cài đặt có đủ mục mới, vừa màn hình (cuộn bên trong) ---
  await page.locator('[data-action="settings"]').tap();
  const panel = page.locator('[data-name="SettingsPanel"]');
  for (const sel of ['[data-quality="low"]', '[data-quality="med"]', '[data-quality="high"]', '[data-fps="30"]', '[data-fps="60"]', '[data-text="0"]', '[data-text="1"]', '[data-text="2"]',
    '[data-setting="contrast"]', '[data-setting="reduceMotion"]', '[data-setting="colorblind"]', '[data-lang="vi"]', '[data-lang="en"]']) await expect(panel.locator(sel)).toHaveCount(1);
  await expect(panel.locator('[data-quality="med"]')).toHaveClass(/on/);   // 0.101.64: mặc định mát máy
  await expect(panel.locator('[data-fps="30"]')).toHaveClass(/on/);
  await panel.locator('[data-quality="high"]').tap();
  await panel.locator('[data-fps="60"]').tap();
  await expect(panel.locator('[data-lang="vi"]')).toHaveClass(/on/);
  await fits(page, "SettingsPanel");
  await page.screenshot({ path: shot(info, "caidat_day_du") });

  // --- chất lượng hình: Thấp = tối đa 1,5 điểm ảnh, hình vẽ lại; cánh hoa bay ít đi ---
  expect(await G(page, "[w.graphics.quality, w.graphics.resolution, w.graphics.petals]")).toEqual(["high", Math.min(dpr, 3), 26]);
  const rs0 = await G(page, "w.stats.rasterScale");
  const low = panel.locator('[data-quality="low"]');
  await low.scrollIntoViewIfNeeded();
  await low.tap();
  await page.waitForTimeout(600);
  let gfx = await G(page, "w.graphics");
  expect([gfx.quality, gfx.resolution, gfx.petals]).toEqual(["low", Math.min(dpr, 1.5), 10]);
  if (dpr > 1.5) expect(await G(page, "w.stats.rasterScale")).toBeLessThan(rs0 - 0.01);
  expect(await G(page, "w.stats.backingWidth")).toBe(Math.round((await G(page, "w.stats.cssWidth")) * Math.min(dpr, 1.5)));
  await panel.locator('[data-quality="med"]').tap();
  await page.waitForTimeout(500);
  expect(await G(page, "[w.graphics.resolution, w.graphics.petals]")).toEqual([Math.min(dpr, 2), 18]);
  await panel.locator('[data-quality="high"]').tap();
  await page.waitForTimeout(500);

  // --- 30 khung hình/giây: số lần cập nhật giảm khoảng một nửa ---
  const ticks = async () => page.evaluate(async () => { const w = (window as any).__gpv.world; let n = 0; const f = () => n++; w.onTick(f); await new Promise((r) => setTimeout(r, 1500)); const out = n; (w as any).tickHandlers.splice((w as any).tickHandlers.indexOf(f), 1); return out; });
  await page.evaluate(() => { const w = (window as any).__gpv.world; w.__rest = w.resting; w.resting = () => false; });   // 0.102.1: bảng đang mở thì phố tự chạy chậm; ở đây đo mức khung hình đã chọn
  const n60 = await ticks();
  await panel.locator('[data-fps="30"]').tap();
  expect(await G(page, "w.fps")).toBe(30);
  const n30 = await ticks();
  expect(n30, `60: ${n60} lần, 30: ${n30} lần`).toBeLessThan(n60 * 0.75);
  expect(n30).toBeGreaterThan(15);
  await page.evaluate(() => { const w = (window as any).__gpv.world; w.resting = w.__rest; });
  await panel.locator('[data-fps="60"]').tap();

  // --- cỡ chữ: chữ trong bảng to lên đúng tỉ lệ, bảng vẫn nằm trong màn hình ---
  const hintH = async () => (await panel.locator(".set-hint").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize) * Number(getComputedStyle(e.closest(".modal-body")!).zoom || 1)));
  const f0 = await hintH();
  await panel.locator('[data-text="2"]').tap();
  await page.waitForTimeout(200);
  expect((await hintH()) / f0).toBeCloseTo(1.3, 1);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--text").trim())).toBe("1.3");
  await fits(page, "SettingsPanel");
  await page.screenshot({ path: shot(info, "caidat_chu_rat_lon") });
  await close(page, "SettingsPanel");
  // các bảng dài nhất vẫn vừa màn hình và cuộn được
  for (const [action, name] of [["map", "Map"], ["inventory", "Bag"], ["upgrade", "Upgrade"], ["decorate", "Decorate"]] as const) {
    await page.locator(`[data-action="${action}"]`).tap();
    await page.waitForTimeout(350);
    await fits(page, name);
    if (name === "Map") await page.screenshot({ path: shot(info, "map_chu_rat_lon") });
    await close(page, name);
  }
  // hội thoại chữ to
  await G(page, "(b.talk(w.life.get('coba')), 0)");
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 15_000 });
  await G(page, "g.dialogue.advance()");
  const box = (await page.locator('[data-name="DialogueBox"]').boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height + 0.5);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width + 0.5);
  await page.screenshot({ path: shot(info, "hoithoai_chu_rat_lon") });
  for (let i = 0; i < 8 && (await G(page, "g.dialogue.state.open")); i++) { const d = await G(page, "g.dialogue.state"); if (d.choices.length) await G(page, "g.dialogue.choose(d => 0)").catch(() => G(page, "g.dialogue.choose(0)")); else await G(page, "g.dialogue.advance()"); await page.waitForTimeout(80); }
  await G(page, "(g.dialogue.close?.(), b.shopPanel.close(), 0)");
  await G(page, "set.set({ text: 0 })");

  // --- tương phản cao ---
  const noteColor = () => page.evaluate(() => { const p = document.createElement("p"); p.className = "note"; document.querySelector(".modal-body")!.appendChild(p); const c = getComputedStyle(p).color; p.remove(); return c; });
  const c0 = await noteColor();
  await G(page, "set.set({ contrast: true })");
  expect(await page.evaluate(() => document.documentElement.dataset.contrast)).toBe("high");
  expect(await noteColor()).not.toBe(c0);
  expect(await noteColor()).toBe("rgb(42, 28, 26)");
  await page.locator('[data-action="settings"]').tap();
  await page.waitForTimeout(350);
  await page.screenshot({ path: shot(info, "caidat_tuong_phan") });
  await close(page, "SettingsPanel");
  await G(page, "set.set({ contrast: false })");

  // --- giảm chuyển động: không cánh hoa, không chuyển cảnh mờ dần, camera tới nơi ngay ---
  await G(page, "set.set({ reduceMotion: true })");
  expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe("reduce");
  expect(await G(page, "[w.graphics.reduceMotion, w.graphics.petals, b.fader.instant]")).toEqual([true, 0, true]);
  expect(await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".toast")!).transitionDuration))).toBeLessThan(0.01);
  await G(page, "(w.centerOn(2400, true), 0)");
  expect(Math.abs((await G(page, "w.camera.center")) - 2400)).toBeLessThan(2);
  await G(page, "(w.centerHome(), set.set({ reduceMotion: false }), 0)");
  expect(await G(page, "w.graphics.petals")).toBe(26);

  // --- hỗ trợ mù màu: thanh pha chế có hoa văn, thanh kiên nhẫn của khách đổi màu ---
  await G(page, "set.set({ colorblind: true })");
  expect(await page.evaluate(() => document.documentElement.dataset.cb)).toBe("1");
  expect(await G(page, "w.customers.colorblind")).toBe(true);
  await G(page, "(b.brewPanel.show(b.biz.recipe('den')), 0)");
  await expect(page.locator('[data-name="Brew"]')).toBeVisible();
  // 0.45: quầy pha không dựa vào màu — món cần dùng có mũi tên ▼ và dòng chữ gợi ý bước kế tiếp
  const cue = await page.evaluate(() => { const n = document.querySelector('[data-name="Brew"] .bd-next')!; return [getComputedStyle(n, "::before").content, document.querySelector('[data-name="Brew"] .brew-hint')!.textContent]; });
  expect(cue[0]).toContain("▼");
  expect(cue[1]).toContain("Tiếp theo");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "phache_mu_mau") });
  await page.locator('[data-name="Brew"] [data-panel="cancel"]').tap();
  await page.waitForTimeout(300);

  // --- lưu lại qua lần mở sau ---
  await G(page, "set.set({ quality: 'med', fps: 30, text: 1, contrast: true })");
  await G(page, "b.saveNow()");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  const kept = await G(page, "set.value");
  expect([kept.quality, kept.fps, kept.text, kept.contrast, kept.colorblind, kept.reduceMotion, kept.lang]).toEqual(["med", 30, 1, true, true, false, "vi"]);
  expect(await G(page, "[w.graphics.quality, w.fps]")).toEqual(["med", 30]);
  expect(await page.evaluate(() => [document.documentElement.dataset.contrast, document.documentElement.dataset.cb, getComputedStyle(document.documentElement).getPropertyValue("--text").trim()])).toEqual(["high", "1", "1.15"]);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 23: English — menu, HUD, các bảng, hội thoại, thông báo; đổi lại Tiếng Việt", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true, zones: true });
  // tiếng Việt (mặc định): không dịch gì
  expect(await G(page, "[g.getLang(), document.documentElement.lang, g.tr('Chơi mới')]")).toEqual(["vi", "vi", "Chơi mới"]);
  await expect(page.locator('[data-menu="new"]')).toContainText("Chơi mới");

  // --- đổi sang English trong Cài đặt → game tải lại ---
  await page.locator('[data-menu="settings"]').tap();
  await page.waitForTimeout(350);
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  const en = page.locator('[data-name="SettingsPanel"] [data-lang="en"]');
  await en.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), en.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; g.world.traffic.enabled = false; g.world.patrol.enabled = false; });
  expect(await G(page, "[g.getLang(), document.documentElement.lang, set.value.lang]")).toEqual(["en", "en", "en"]);

  // --- menu chính ---
  await expect(page.locator('[data-menu="new"]')).toContainText("New game");
  await expect(page.locator('[data-menu="continue"]')).toContainText("Continue");
  await expect(page.locator('[data-menu="saves"]')).toHaveText("Saved games");
  await expect(page.locator('[data-menu="settings"]')).toHaveText("Settings");
  await page.screenshot({ path: shot(info, "en_menu") });
  await page.locator('[data-menu="new"]').tap();
  await expect(page.locator('[data-name="NewGamePanel"]')).toContainText("Starting money");
  await expect(page.locator('[data-name="NewGamePanel"]')).toContainText("Day 1 · Monday");
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await idle(page);
  await page.waitForTimeout(600);

  // --- HUD ---
  const hud = (await page.locator("#ui").innerText()).replace(/\s+/g, " ");
  for (const word of ["Day 1", "Monday", "Main quest", "Sell 20 coffees", "Talk to Uncle Tư the mechanic", "Map", "Quests", "Bag", "Shop", "Cart", "Ingredients", "Sell", "Upgrade", "Decorate", "Sunny"]) expect(hud, "HUD thiếu: " + word).toContain(word);
  await expect(page.locator(".toast")).toContainText("Tap the pavement to walk around");
  // chữ HUD không bị cắt sau khi dịch
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("#ui .fit")].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent))).toEqual([]);
  await page.screenshot({ path: shot(info, "en_hud") });

  // --- đi qua các bảng; gom mọi câu còn tiếng Việt ---
  await G(page, "(st.update({ reputation: 170, repLevel: 4, money: 3_000_000 }), b.applyZones(), b.papers.grantAll?.(), t.set(5, H(9)), b.applySeason(), 0)");
  const tour: [string, string, string[]][] = [
    ["stall", "Stall", ["Black coffee", "Brew", "Ready tray"]],
    ["ingredients", "Ingredients", ["Coffee beans", "Condensed milk"]],
    ["upgrade", "Upgrade", ["Canopy", "Brewer", "Menu board"]],
    ["decorate", "Decorate", ["Cart style", "Small potted plant", "Place"]],
    ["quests", "QuestLog", ["Quest log"]],
    ["map", "Map", ["Hiên Nhà Street", "Civic area", "Hiên Nhà Market", "Riverside", "Move the cart here"]],
    ["weather", "WeatherForecast", ["Today's forecast", "Morning"]],
    ["settings", "SettingsPanel", ["Music", "Effects", "Ambience", "Button size", "Graphics quality", "Text size", "High contrast", "Reduce motion", "Colour-blind support", "Language", "Save game"]],
  ];
  for (const [action, name, words] of tour) {
    await page.locator(`[data-action="${action}"]`).tap();
    const p = page.locator(`[data-name="${name}"]`);
    await expect(p).toBeVisible();
    const text = (await p.innerText()).replace(/\s+/g, " ");
    for (const wd of words) expect(text, `${name} thiếu "${wd}"`).toContain(wd);
    if (name === "Map" || name === "Stall" || name === "SettingsPanel") await page.screenshot({ path: shot(info, "en_" + name.toLowerCase()) });
    await close(page, name);
  }
  // Túi đồ: 4 thẻ
  await page.locator('[data-action="inventory"]').tap();
  const bag = page.locator('[data-name="Bag"]');
  for (const tab of await bag.locator(".seg-btn").all()) { await tab.tap(); await page.waitForTimeout(150); }
  const bagText = (await bag.innerText()).replace(/\s+/g, " ");
  for (const wd of ["Bag", "Profile", "Achievements", "Papers", "Weekly tax"]) expect(bagText).toContain(wd);
  await close(page, "Bag");
  // lịch mùa (ngày 5: lễ hội), uy tín, cơ quan, cửa hàng, ván đã lưu
  await page.locator('[data-name="CalendarPanel"]').tap();
  await expect(page.locator('[data-name="Season"]')).toContainText("Autumn");
  await expect(page.locator('[data-name="Season"]')).toContainText("Happening now: Hiên Nhà Festival");
  await expect(page.locator('[data-name="Season"]')).toContainText("Claim gift: +5 reputation");
  await page.screenshot({ path: shot(info, "en_season") });
  await close(page, "Season");
  await G(page, "(b.reputationPanel.show(s), 0)");
  await expect(page.locator('[data-name="Reputation"]')).toContainText("Café reputation");
  await close(page, "Reputation");
  await G(page, "(t.set(5, H(9)), b.officesPanel.show(), 0)");
  await expect(page.locator('[data-name="Offices"]')).toContainText("Hiên Nhà Ward Office");
  await close(page, "Offices");
  await G(page, "(b.shopPanel.show(), 0)");
  await expect(page.locator('[data-name="Shop"]')).toContainText("Auntie Ba's grocery");
  await expect(page.locator('[data-name="Shop"]')).toContainText("Your money: 3.000.000đ");
  await close(page, "Shop");
  await G(page, "(b.ordersPanel.show(), 0)");
  await expect(page.locator('[data-name="Orders"]')).toContainText("No customers yet");
  await close(page, "Orders");

  // --- thông báo có chèn số và tên ---
  const toast = async (js: string) => { await G(page, `(b.ui.toast(${js}, 900), 0)`); return (await page.locator(".toast").innerText()).trim(); };
  expect(await toast("`Đã mua hàng: −60.000đ`")).toBe("Bought supplies: −60.000đ");
  expect(await toast("`Đã dời quầy tới Chợ Hiên Nhà (mất 30 phút). Bán ở đây: sáng rất đông (+35%), sau 11:00 vắng (−20%).`")).toBe("Moved the cart to Hiên Nhà Market (took 30 minutes). Selling here: very busy mornings (+35%), quiet after 11:00 (−20%).");
  expect(await toast("`♥ Thân thiết với Chú Tư: 3 tim — có chuyện mới để nghe!`")).toBe("♥ Friendship with Uncle Tư: 3 hearts — there's a new story to hear!");
  expect(await toast("`🏆 Thành tựu: Ly đầu tiên (+2 thành tựu khác)`")).toBe("🏆 Achievement: First cup (+2 more achievements)");
  expect(await toast("`Phía trước là Công viên Hiên Nhà — mở khi uy tín đạt Lv.3`")).toBe("Ahead is Hiên Nhà Park — opens at reputation Lv.3");
  expect(await toast("`Ngày 8 · Thứ Hai — chào buổi sáng! Sang mùa đông! Trời se lạnh, khách thích đồ nóng.`")).toContain("Day 8 · Monday — good morning!");

  // --- hội thoại: dịch cả lời thoại và lựa chọn ---
  await G(page, "(b.talk(w.life.get('chutu')), 0)");
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 15_000 });
  await G(page, "g.dialogue.advance()");
  const d = await G(page, "g.dialogue.state");
  expect(d.speaker).toBe("Uncle Tư");
  expect(d.text).toContain("been fixing bikes here for twenty years");
  expect(d.choices.length).toBeGreaterThan(0);
  for (const c of d.choices) expect(/[ăâêôơưđ]|[àáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(c.replace(/Tư|Hiên Nhà/g, "")), "lựa chọn chưa dịch: " + c).toBe(false);
  await page.screenshot({ path: shot(info, "en_dialogue") });
  for (let i = 0; i < 10 && (await G(page, "g.dialogue.state.open")); i++) { const st = await G(page, "g.dialogue.state"); if (st.typing) await G(page, "g.dialogue.advance()"); else if (st.choices.length) await G(page, "g.dialogue.choose(0)"); else await G(page, "g.dialogue.advance()"); await page.waitForTimeout(80); }
  await page.waitForTimeout(400);
  // hội thoại có thể mở bảng nhận nhiệm vụ / phần thưởng → đóng hết trước khi đi tiếp
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(450); if (!(await page.locator(".overlay.modal.open").count())) break; await page.keyboard.press("Escape"); }

  // --- không còn câu tiếng Việt nào lọt ra màn hình trong các chỗ đã đi qua ---
  const left: string[] = await G(page, "[...g.untranslated]");
  expect(left, "Còn chưa dịch:\n" + left.join("\n")).toEqual([]);

  // --- toàn bộ danh sách chuỗi của game đều có bản dịch (kiểm tra theo từ điển) ---
  expect(await G(page, "['Chơi mới', 'Tiếp tục', 'Nâng cấp quầy', 'Hộp 380 ml', 'Đã lưu vào ô 2', 'Còn 4 ngày', 'Sáng ngày 5 · 1.005.000đ · ★ 12', 'Quầy Lv.2 — Xe cà phê nhỏ'].map((x) => g.tr(x))"))
    .toEqual(["New game", "Continue", "Upgrade cart", "380 ml can", "Saved to slot 2", "In 4 days", "Morning of day 5 · 1.005.000đ · ★ 12", "Cart Lv.2 — Small coffee cart"]);

  // --- đổi lại Tiếng Việt ---
  await page.locator('[data-action="settings"]').tap();
  await page.waitForTimeout(350);
  const vi = page.locator('[data-name="SettingsPanel"] [data-lang="vi"]');
  await vi.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), vi.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await expect(page.locator('[data-menu="new"]')).toContainText("Chơi mới");
  await expect(page.locator('[data-menu="continue"]')).toContainText("Tiếp tục");
  expect(await G(page, "[g.getLang(), document.documentElement.lang]")).toEqual(["vi", "vi"]);
  expect(errors, errors.join("\n")).toEqual([]);
});
