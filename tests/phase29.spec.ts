import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 29 — Cốt truyện mở đầu: chọn nam / nữ, nghỉ việc văn phòng, mua xe, tìm chỗ, đặt tên thương hiệu, bắt đầu từ số 0.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, D = b.decor, P = g.prologue, S = g.story, T = g.tutorial, d = g.dialogue, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const pro = (page: Page) => page.locator('[data-name="Prologue"]');
const next = (page: Page) => pro(page).locator('[data-pro="next"]');
/** Bấm "Tiếp" cho tới khi hết chữ của cảnh đang xem. */
async function readScene(page: Page) { for (let i = 0; i < 6; i++) { const s = await G(page, "P.state"); if (s.line >= s.lines - 1) break; await next(page).tap(); } }

async function open(page: Page, name: string, gender: "m" | "f", shop = "") {
  await page.locator('[data-menu="new"]').tap();
  const ng = page.locator('[data-name="NewGamePanel"]');
  await expect(ng).toBeVisible();
  if (name) await ng.locator('[data-field="name"]').fill(name);
  if (shop) await ng.locator('[data-field="shop"]').fill(shop);
  await ng.locator(`[data-gender="${gender}"]`).tap();
  return ng;
}

test("Phase 29: chọn nữ, đi hết phần mở đầu, mua xe mới, đặt tên thương hiệu, tên hiện trên xe", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, prologue: true });
  const vp = page.viewportSize()!;

  // --- bảng Chơi mới: hai nút chọn nhân vật, mặc định Nam ---
  const ng = await open(page, "", "m");
  await expect(ng.locator("[data-gender]")).toHaveCount(2);
  await expect(ng.locator('[data-gender="m"]')).toHaveClass(/on/);
  await ng.locator('[data-gender="f"]').tap();
  await expect(ng.locator('[data-gender="f"]')).toHaveClass(/on/);
  await expect(ng.locator('[data-gender="m"]')).not.toHaveClass(/on/);
  await ng.locator('[data-field="name"]').fill("Thảo");
  const card = (await ng.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Bảng Chơi mới tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  await page.screenshot({ path: shot(info, "chon_nhan_vat") });
  await page.locator('[data-panel="start"]').tap();

  // --- cảnh 1: văn phòng — có tên người chơi, tranh tải được, nằm gọn trong màn hình ---
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  expect(await G(page, "[P.state.scene, P.state.line, S.gender, S.look, d.state.open, T.step]")).toEqual(["office", 0, "f", "player_f", false, "intro"]);
  await expect(pro(page).locator(".pro-text")).toContainText("Cả tầng chỉ còn mình Thảo");
  await expect.poll(() => pro(page).locator(".pro-art").evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await pro(page).locator(".pro-art").getAttribute("src"), "tranh theo nhân vật nữ").toContain("office_f.jpg");
  const pc = (await pro(page).locator(".pro-card").boundingBox())!;
  expect(pc.x).toBeGreaterThanOrEqual(0);
  expect(pc.y).toBeGreaterThanOrEqual(0);
  expect(pc.x + pc.width, "Màn mở đầu tràn ngang").toBeLessThanOrEqual(vp.width + 0.5);
  expect(pc.y + pc.height, "Màn mở đầu tràn dọc").toBeLessThanOrEqual(vp.height + 0.5);
  const nb = (await next(page).boundingBox())!;
  expect(nb.y + nb.height, "Nút Tiếp bị che").toBeLessThanOrEqual(vp.height + 0.5);
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "mo_dau_van_phong") });
  await readScene(page);
  expect((await G(page, "P.state")).line).toBe(2);
  await next(page).tap();

  // --- cảnh 2: nghỉ việc — phải chọn lý do mới đi tiếp được ---
  await readScene(page);
  expect(await G(page, "[P.state.scene, P.state.choices]")).toEqual(["resign", ["freedom", "dream", "family"]]);
  await expect(next(page)).toBeHidden();
  await pro(page).locator('[data-choice="dream"]').tap();
  await expect(next(page)).toBeVisible();
  await next(page).tap();

  // --- cảnh 3: mua xe — chọn xe còn mới ---
  await readScene(page);
  expect(await G(page, "[P.state.scene, P.state.choices]")).toEqual(["cart", ["old", "good"]]);
  await expect(pro(page).locator(".pro-text")).toContainText("6.000.000đ");
  await pro(page).locator('[data-choice="good"]').tap();
  await expect(pro(page).locator('[data-pro="reply"]')).toContainText("tặng kèm một mớ nguyên liệu");
  await page.screenshot({ path: shot(info, "mo_dau_mua_xe") });
  await next(page).tap();

  // --- cảnh 4: tìm chỗ — hai chỗ sai có lý do và phải chọn lại; chỉ phố Hiên Nhà mới đi tiếp ---
  await readScene(page);
  expect(await G(page, "[P.state.scene, P.state.choices]")).toEqual(["spot", ["office", "rent", "hoasua"]]);
  await pro(page).locator('[data-choice="office"]').tap();
  await expect(pro(page).locator('[data-pro="reply"]')).toContainText("không được bán hàng trước cơ quan");
  await expect(next(page)).toBeHidden();
  await pro(page).locator('[data-choice="rent"]').tap();
  await expect(pro(page).locator('[data-pro="reply"]')).toContainText("8 triệu một tháng");
  await expect(next(page)).toBeHidden();
  await pro(page).locator('[data-choice="hoasua"]').tap();
  await expect(pro(page).locator('[data-pro="reply"]')).toContainText("Chốt chỗ này");
  await next(page).tap();

  // --- cảnh 5: đặt tên thương hiệu ---
  await readScene(page);
  expect((await G(page, "P.state")).scene).toBe("dayone");
  const brand = pro(page).locator('[data-pro="brand"]');
  await expect(brand).toHaveValue("Cà Phê Góc Phố");
  await expect(pro(page).locator('[data-pro="cartname"]')).toHaveText("CÀ PHÊGÓC PHỐ");
  await brand.fill("Kairo Cafe");
  await expect(pro(page).locator('[data-pro="cartname"]')).toHaveText("KAIRO CAFE");
  const cb = (await pro(page).locator('[data-pro="cartname"]').boundingBox())!, ab = (await pro(page).locator(".pro-art").boundingBox())!;
  expect(cb.x >= ab.x && cb.x + cb.width <= ab.x + ab.width && cb.y >= ab.y && cb.y + cb.height <= ab.y + ab.height, "chữ nằm trong tranh, trên thân xe").toBe(true);
  expect(await pro(page).locator('[data-pro="cartname"] span').evaluateAll((els) => els.every((e) => e.scrollWidth <= (e.parentElement as HTMLElement).clientWidth + 1)), "tên không tràn khỏi thân xe").toBe(true);
  await brand.fill("Cà phê Mộc Miên");
  await expect(pro(page).locator('[data-pro="cartname"]')).toHaveText("CÀ PHÊMỘC MIÊN");
  await expect(next(page)).toHaveText("Mở quán thôi!");
  await page.screenshot({ path: shot(info, "mo_dau_dat_ten") });
  await next(page).tap();
  await expect(pro(page)).toBeHidden();

  // --- kết quả: xe mới → còn 700.000đ, kho gấp đôi; lưu lại lý do và chiếc xe; tên thương hiệu trên thân xe ---
  expect(await G(page, "[s.story, s.money, s.stock.beans, s.stock.cup, b.achievements.profile]")).toEqual([{ gender: "f", motive: "dream", cart: "good", prologue: true }, 700_000, 1300, 100, { name: "Thảo", shop: "Cà phê Mộc Miên" }]);
  const br = await G(page, "w.brandShown");
  expect(br.label, "trên xe là đúng tên đã đặt, không còn dòng CÀ PHÊ cố định").toBe("CÀ PHÊ MỘC MIÊN");
  expect(br.visible).toBe(true);
  expect(br.width, "tên thương hiệu vừa bề ngang thân xe").toBeLessThanOrEqual(228);
  expect(Math.abs(br.x - (await G(page, "w.player.home.x")) - 84), "biển tên nằm trên thân xe (xe chibi dời mép: sai lệch so với mốc cũ 84 cho phép tới 40)").toBeLessThan(40);
  // chủ quầy trên phố và trong hội thoại là nhân vật nữ
  expect(await G(page, "[w.life.agent('player').c.info.id, d.playerLook]")).toEqual(["player_f", "player_f"]);
  // rồi mới tới lời Chú Tư, đúng cốt truyện mới
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
  expect(await G(page, "d.state.text")).toContain("Ủa, Thảo đó hả? Chú là Tư, sửa xe sát bên. Bỏ văn phòng ra bán cà phê hả");
  await page.evaluate(async () => { const d = (window as any).__gpv.dialogue; for (let i = 0; i < 6 && d.state.open && !d.state.text.includes("Con mới mua xe"); i++) { if (d.state.typing) d.advance(); d.advance(); await new Promise((r) => setTimeout(r, 60)); } });
  expect(await G(page, "d.state.text")).toContain("đặt tên “Cà phê Mộc Miên”");
  expect(await G(page, "b.story.motive")).toBe("dream");
  expect(await page.locator(".dlg-portrait").getAttribute("src")).toMatch(/portrait_player_f\.(png|webp)/);
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "chu_quay_nu") });
  await page.evaluate(async () => { const d = (window as any).__gpv.dialogue; for (let i = 0; i < 40 && d.state.open; i++) { const s = d.state; if (s.typing) d.advance(); else if (s.choices.length) d.choose(1); else d.advance(); await new Promise((r) => setTimeout(r, 30)); } });

  // --- đổi tên thương hiệu trong Túi đồ → chữ trên xe đổi theo; chân dung hồ sơ là nữ ---
  await G(page, "(b.bagPanel.show('profile'), 0)");
  const bag = page.locator('[data-name="Bag"]');
  await expect(bag).toBeVisible();
  expect(await bag.locator(".fr-portrait").first().getAttribute("src")).toMatch(/portrait_player_f\.(png|webp)/);
  await expect(bag.locator('[data-field="motive"]')).toHaveText("Vì sao ra bán cà phê: Mê cà phê");
  const shopInput = bag.locator('[data-field="shop"]');
  await shopInput.fill("Tiệm Nắng");
  await shopInput.dispatchEvent("change");
  expect((await G(page, "w.brandShown")).label).toBe("TIỆM NẮNG");
  await bag.locator(".btn.x").tap();
  // tải lại trang: vẫn là nhân vật nữ, tên thương hiệu còn nguyên, không chạy lại phần mở đầu
  await G(page, "(b.saveNow(true), 0)");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  expect(await G(page, "[P.open, S.gender, w.life.agent('player').c.info.id, w.brandShown.label, s.story.prologue]")).toEqual([false, "f", "player_f", "TIỆM NẮNG", true]);

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 29: nam + xe cũ, bỏ qua mở đầu, thoát giữa chừng, tên thương hiệu trên xe, save cũ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, prologue: true });

  // --- nam, xe cũ: còn đúng 1.000.000đ, kho như cũ ---
  await open(page, "Phong", "m", "Xe Cà Phê Ông Ba");
  await page.locator('[data-panel="start"]').tap();
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  for (const pick of ["", "freedom", "old", "hoasua", ""]) { await readScene(page); if (pick) await pro(page).locator(`[data-choice="${pick}"]`).tap(); await next(page).tap(); }
  await expect(pro(page)).toBeHidden();
  expect(await G(page, "[s.story, s.money, s.stock.beans, b.achievements.profile.shop, w.brandShown.label, w.life.agent('player').c.info.id]")).toEqual([{ gender: "m", motive: "freedom", cart: "old", prologue: true }, 1_150_000, 500, "Xe Cà Phê Ông Ba", "XE CÀ PHÊ ÔNG BA", "player"]);
  expect((await G(page, "w.brandShown")).width, "tên dài tự thu nhỏ cho vừa thân xe").toBeLessThanOrEqual(228);
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
  await page.evaluate(async () => { const d = (window as any).__gpv.dialogue; for (let i = 0; i < 40 && d.state.open; i++) { const s = d.state; if (s.typing) d.advance(); else if (s.choices.length) d.choose(1); else d.advance(); await new Promise((r) => setTimeout(r, 30)); } });
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "ten_thuong_hieu_tren_xe") });

  // --- cách viết tên lên xe ---
  expect(await G(page, "[g.brandLabel('Cà Phê Góc Phố'), g.brandLabel('  cafe   sáng  '), g.brandLabel('Coffee Mây'), g.brandLabel('Cà phê'), g.brandLabel(''), g.brandLabel('Quán Của Một Người Rất Dài Dòng')]"))
    .toEqual(["CÀ PHÊ GÓC PHỐ", "CAFE SÁNG", "COFFEE MÂY", "CÀ PHÊ", "CÀ PHÊ GÓC PHỐ", "QUÁN CỦA MỘT NGƯỜI RẤT D"]);
  expect(await G(page, "[g.brandLines('KAIRO CAFE'), g.brandLines('CÀ PHÊ GÓC PHỐ'), g.brandLines('XE CÀ PHÊ ÔNG BA'), g.brandLines('MÂY')]")).toEqual([["KAIRO CAFE"], ["CÀ PHÊ", "GÓC PHỐ"], ["XE CÀ PHÊ", "ÔNG BA"], ["MÂY"]]);
  // đổi kiểu quầy thì màu chữ đổi theo (0.101.102: chữ nâu đỏ trên biển kem của xe đỏ)
  expect(await G(page, "(st.update((d) => { d.money = 500_000; }), D.pickStyle(2), b.applyLook(), w.brand.color)")).toBe(0x8c2a1c);

  // --- bỏ qua mở đầu: dùng mặc định (xe cũ, 1.000.000đ), giữ tên đã đặt ---
  await G(page, "b.backToMenu()");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await open(page, "An", "f", "Quán An");
  await page.locator('[data-panel="start"]').tap();
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  await pro(page).locator('[data-pro="skip"]').tap();
  await expect(pro(page)).toBeHidden();
  expect(await G(page, "[s.story, s.money, b.achievements.profile, w.brandShown.label]")).toEqual([{ gender: "f", cart: "old", prologue: true }, 1_000_000, { name: "An", shop: "Quán An" }, "QUÁN AN"]);

  // --- thoát về menu giữa phần mở đầu: vào lại thì xem lại từ đầu ---
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
  await G(page, "b.backToMenu()");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await open(page, "Bình", "m");
  await page.locator('[data-panel="start"]').tap();
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  await next(page).tap();
  await G(page, "b.backToMenu()");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await expect(pro(page)).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("gpv.save")!).state.story)).toEqual({ gender: "m" });
  await page.locator('[data-menu="continue"]').tap();
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  expect(await G(page, "[P.state.scene, P.state.line]")).toEqual(["office", 0]);
  await expect(pro(page).locator(".pro-text")).toContainText("mình Bình");
  await pro(page).locator('[data-pro="skip"]').tap();

  // --- save của bản cũ (chưa có mục cốt truyện): không có mở đầu, chủ quầy nam, xe ghi tên quán ---
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
  await G(page, "(d.close(), T.skip(), st.update((x) => { delete x.story; delete x.tutorial; x.profile = { name: 'Cũ', shop: 'Cà Phê Hẻm 12' }; }), b.saveNow(true), b.backToMenu())");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(1000);
  expect(await G(page, "[P.open, d.state.open, s.story, S.gender, w.life.agent('player').c.info.id, w.brandShown.label]")).toEqual([false, false, undefined, "m", "player", "CÀ PHÊ HẺM 12"]);

  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 29: màn mở đầu khi xoay ngang và bản tiếng Anh", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, prologue: true });
  await open(page, "Phong", "m");
  await page.locator('[data-panel="start"]').tap();
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  const fits = async (label: string) => {
    const vp = page.viewportSize()!;
    for (const sel of [".pro-card", '[data-pro="next"]', '[data-pro="skip"]', ".pro-art"]) {
      const b = (await pro(page).locator(sel).boundingBox())!;
      expect(b.x, `${label}: ${sel}`).toBeGreaterThanOrEqual(-0.5);
      expect(b.y, `${label}: ${sel}`).toBeGreaterThanOrEqual(-0.5);
      expect(b.x + b.width, `${label}: ${sel} tràn ngang`).toBeLessThanOrEqual(vp.width + 0.5);
      expect(b.y + b.height, `${label}: ${sel} tràn dọc`).toBeLessThanOrEqual(vp.height + 0.5);
    }
    const art = (await pro(page).locator(".pro-art").boundingBox())!;
    expect(art.height, `${label}: tranh quá nhỏ`).toBeGreaterThan(80);
  };
  // cảnh có nhiều lựa chọn nhất (tìm chỗ) ở chiều dọc
  for (const pick of ["", "family", "old"]) { await readScene(page); if (pick) await pro(page).locator(`[data-choice="${pick}"]`).tap(); await next(page).tap(); }
  await readScene(page);
  await pro(page).locator('[data-choice="rent"]').tap();
  await pro(page).locator('[data-choice="hoasua"]').tap();
  await fits("dọc");
  const vp = page.viewportSize()!;
  await page.setViewportSize({ width: vp.height, height: vp.width });
  await page.waitForTimeout(700);
  await fits("ngang");
  await page.screenshot({ path: shot(info, "mo_dau_ngang") });
  await page.setViewportSize(vp);
  await page.waitForTimeout(500);
  await pro(page).locator('[data-pro="skip"]').tap();

  // --- tiếng Anh ---
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
  await G(page, "(d.close(), b.backToMenu())");
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await page.locator('[data-menu="settings"]').tap();
  await page.waitForTimeout(350);
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  const en = page.locator('[data-name="SettingsPanel"] [data-lang="en"]');
  await en.scrollIntoViewIfNeeded();
  await Promise.all([page.waitForEvent("load", { timeout: 30_000 }), en.tap()]);
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  const ng = await open(page, "Phong", "f");
  await expect(ng.locator('[data-gender="m"]')).toHaveText("Male");
  await expect(ng.locator('[data-gender="f"]')).toHaveText("Female");
  await expect(ng).toContainText("Brand name");
  await page.locator('[data-panel="start"]').tap();
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  await expect(pro(page).locator(".pro-text")).toContainText("9 p.m. Phong is the only one left on the floor");
  await expect(pro(page).locator('[data-pro="skip"]')).toHaveText("Skip the intro");
  await expect(next(page)).toHaveText("Next");
  for (const pick of ["", "dream"]) { await readScene(page); if (pick) await pro(page).locator(`[data-choice="${pick}"]`).tap(); await next(page).tap(); }
  await readScene(page);
  await expect(pro(page).locator('[data-choice="old"]')).toContainText("Uncle Bảy's old cart — 4.200.000đ");
  await pro(page).locator('[data-choice="old"]').tap();
  await next(page).tap();
  await readScene(page);
  await pro(page).locator('[data-choice="hoasua"]').tap();
  await expect(pro(page).locator('[data-pro="reply"]')).toContainText("This is the place!");
  await next(page).tap();
  await readScene(page);
  await expect(pro(page).locator(".pro-brand span")).toHaveText("Coffee cart brand name");
  await expect(next(page)).toHaveText("Let's open!");
  await page.screenshot({ path: shot(info, "mo_dau_english") });
  expect(await page.evaluate(() => [...(window as any).__gpv.untranslated]), "Còn chữ chưa dịch").toEqual([]);

  expect(errors, errors.join("\n")).toEqual([]);
});

test("0.29.1: tranh có người theo nam / nữ, lý do nghỉ việc có tác dụng, thương hiệu trên sổ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, prologue: true });
  // đủ 12 tranh (6 cảnh × nam / nữ) và 9 chân dung truyện, tất cả tải được và là ảnh thật
  const arts = await page.evaluate(async () => { const out: [string, number, string, number][] = []; const files = [...["m", "f"].flatMap((g) => ["office", "resign", "cart", "spot", "dayone", "room"].map((n) => `${n}_${g}.jpg`)), ...["me", "batam", "boss", "mate", "totruong", "hanh", "hai", "khoa", "khachla"].map((n) => `p_${n}.webp`)]; for (const f of files) { const r = await fetch(`art/story/${f}`); const b = await r.blob(); out.push([f, r.status, r.headers.get("content-type") ?? "", b.size]); } return out; });
  expect(arts.length).toBe(21);
  for (const [n, status, type, size] of arts) { expect(status, n).toBe(200); expect(type, n).toMatch(/^image\//); expect(size, n).toBeGreaterThan(8_000); }

  // nam, lý do "vì gia đình": Chú Tư và Cô Ba quý sớm hơn; tranh bản nam; Chú Tư nhắc đúng lý do
  await open(page, "Phong", "m", "Cà phê Sáng");
  await page.locator('[data-panel="start"]').tap();
  await expect(pro(page)).toBeVisible({ timeout: 30_000 });
  expect(await pro(page).locator(".pro-art").getAttribute("src")).toContain("office_m.jpg");
  for (const pick of ["", "family", "old", "hoasua", ""]) { await readScene(page); if (pick) await pro(page).locator(`[data-choice="${pick}"]`).tap(); await next(page).tap(); }
  await expect(pro(page)).toBeHidden();
  expect(await G(page, "[s.money, s.stock.beans, b.relations.get('chutu').pts, b.relations.get('coba').pts, b.story.motive]")).toEqual([1_000_000, 500, 12, 12, "family"]);
  await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open === true, null, { timeout: 20_000 });
  await page.evaluate(async () => { const d = (window as any).__gpv.dialogue; for (let i = 0; i < 6 && d.state.open && !d.state.text.includes("gần nhà"); i++) { if (d.state.typing) d.advance(); d.advance(); await new Promise((r) => setTimeout(r, 60)); } });
  expect(await G(page, "d.state.text")).toContain("tiện lo cho gia đình");
  await page.evaluate(async () => { const d = (window as any).__gpv.dialogue; for (let i = 0; i < 40 && d.state.open; i++) { const s = d.state; if (s.typing) d.advance(); else if (s.choices.length) d.choose(1); else d.advance(); await new Promise((r) => setTimeout(r, 30)); } });

  // sổ tổng kết ngày mang tên thương hiệu
  await G(page, "(void b.summaryPanel.show(s, false), 0)");
  const sum = page.locator('[data-name="DaySummary"]');
  await expect(sum.locator('[data-sum="brand"]')).toHaveText("Sổ bán hàng · Cà phê Sáng");
  await page.screenshot({ path: shot(info, "so_co_thuong_hieu") });
  expect(errors).toEqual([]);
});
