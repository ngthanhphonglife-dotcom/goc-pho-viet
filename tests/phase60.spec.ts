import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 60 — Thực đơn theo buổi: sáng xôi đậu xanh, trưa nước cam, tối sữa chua đá và chè đậu đỏ.
// Nguyên liệu mới ở tạp hoá, đồ nghề mới trên quầy pha, bảng phấn tự đổi theo giờ, khách mỗi buổi gọi món khác nhau.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz, P = b.brewPanel, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
/** Pha một món bằng thao tác thật trên quầy (kéo thả, rót, giữ nút), trả về chất lượng. */
const brew = (page: Page, id: string, acts: string) => page.evaluate(`(async () => { const b = window.__gpv.boot, P = b.brewPanel; const done = P.show(b.biz.recipe('${id}')); await new Promise((r) => setTimeout(r, 300)); ${acts}; return await done; })()`) as Promise<number | null>;

test("Phase 60: thực đơn theo buổi — món mới, bảng phấn đổi theo giờ, khách gọi theo buổi, pha trên quầy", async ({ page }, info) => {
  test.setTimeout(900_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ slots: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), st.update((d) => { d.money = 2_000_000; }), 0)");

  // --- Lv.1: có xôi buổi sáng; nước cam, sữa chua (Lv.2), chè (Lv.3) chưa mở ---
  expect(await G(page, "biz.openRecipes.filter((r) => r.slot).map((r) => r.id)")).toEqual(["xoi"]);
  await G(page, "(st.update((d) => { d.reputation = 100; d.repLevel = 3; }), 0)");
  expect(await G(page, "biz.openRecipes.filter((r) => r.slot).map((r) => [r.id, r.slot])")).toEqual([["xoi", "sang"], ["camep", "trua"], ["suachua", "toi"], ["che", "toi"]]);

  // --- tạp hoá có hàng mới ---
  await G(page, "(b.shopPanel.show(), 0)");
  for (const id of ["xoi", "topping", "orange", "yogurt", "redbean", "coconut"]) await expect(page.locator(`[data-name="Shop"] [data-pack="${id}"]`)).toHaveCount(1);
  await G(page, "(b.shopPanel.close(), 0)");

  // --- bảng phấn tự đổi theo giờ ---
  await G(page, "(t.set(1, H(7)), w.step(0.5), 0)");
  expect(await G(page, "w.specialBoardShown")).toEqual({ visible: true, text: "— BUỔI SÁNG —\nXÔI ĐẬU XANH  15K" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "thuc_don_sang") });
  await G(page, "(t.set(1, H(12)), w.step(0.5), 0)");
  expect(await G(page, "w.specialBoardShown.text")).toBe("— BUỔI TRƯA —\nNƯỚC CAM  25K");
  await G(page, "(t.set(1, H(19)), w.step(0.5), 0)");
  expect(await G(page, "w.specialBoardShown.text")).toBe("— BUỔI TỐI —\nSỮA CHUA ĐÁ  22K\nCHÈ ĐẬU ĐỎ  20K");

  // --- khách gọi theo buổi: món của buổi khác không ai gọi ---
  const tally = (h: number) => G(page, `(t.set(1, H(${h})), (() => { const n = {}; for (let i = 0; i < 600; i++) { const r = b.pickRecipe('casual'); n[r] = (n[r] || 0) + 1; } return n; })())`);
  const sang = await tally(7), trua = await tally(13), toi = await tally(19);
  expect(sang.xoi).toBeGreaterThan(20);
  expect([sang.camep, sang.suachua, sang.che]).toEqual([undefined, undefined, undefined]);
  expect(trua.camep).toBeGreaterThan(20);
  expect([trua.xoi, trua.suachua, trua.che]).toEqual([undefined, undefined, undefined]);
  expect((toi.suachua ?? 0) + (toi.che ?? 0)).toBeGreaterThan(40);
  expect([toi.xoi, toi.camep]).toEqual([undefined, undefined]);
  // sáng chuộng cà phê hơn trưa; trưa chuộng trà hơn sáng
  expect((sang.den ?? 0) + (sang.sua ?? 0)).toBeGreaterThan((trua.den ?? 0) + (trua.sua ?? 0));
  expect((trua.tratac ?? 0) + (trua.tradao ?? 0)).toBeGreaterThan((sang.tratac ?? 0) + (sang.tradao ?? 0));
  // đơn giao hàng, xe thứ hai cũng theo buổi
  expect(await G(page, "(t.set(1, H(7)), ['xoi', 'camep', 'che'].map((id) => b.slotOk(biz.recipe(id))))")).toEqual([true, false, false]);

  // --- pha trên quầy bằng đồ nghề mới ---
  await G(page, "(st.update((d) => { Object.assign(d.stock, { xoi: 20, topping: 300, orange: 12, yogurt: 8, redbean: 500, coconut: 400 }); }), 0)");
  const shelf = async (id: string) => { const p = G(page, `(b.brewPanel.show(biz.recipe('${id}')), 0)`); await p; const t = await G(page, "[...document.querySelectorAll('[data-name=\"Brew\"] .bs-back [data-tool]')].map((e) => e.dataset.tool)"); await G(page, "(b.brewPanel.close(), 0)"); return t; };
  expect(await shelf("xoi")).toEqual(["sugar", "condensed", "xoi", "topping"]);
  expect(await shelf("den")).toEqual(["sugar", "condensed", "milk", "tea", "kumquat", "peach"]);
  expect(await brew(page, "xoi", "P.use('cup', 'mat'); P.use('xoi', 'cup'); P.use('xoi', 'cup'); P.use('topping', 'cup'); P.use('topping', 'cup'); P.use('cup', 'tray')")).toBe(3);
  expect(await brew(page, "camep", "[1,2,3].forEach(() => P.use('orange', 'shaker')); P.use('sugar', 'shaker'); P.use('ice', 'shaker'); [1,2,3,4].forEach(() => P.use('shaker', 'shake')); P.use('cup', 'mat'); P.pourFor('shaker', 'cup', 3); P.use('cup', 'seal'); P.holdFor('seal', 1); P.use('cup', 'tray')")).toBe(3);
  expect(await brew(page, "suachua", "P.use('cup', 'mat'); P.use('yogurt', 'cup'); P.pourExact('condensed', 'cup', 0.15); P.holdExact('crush', 1); P.use('crushed', 'cup'); P.use('spoon', 'cup'); P.use('spoon', 'cup'); P.use('cup', 'tray')")).toBe(3);
  expect(await brew(page, "che", "P.use('cup', 'mat'); [1,2,3].forEach(() => P.use('redbean', 'cup')); P.holdExact('crush', 1); P.use('crushed', 'cup'); P.pourExact('coconut', 'cup', 0.15); P.use('cup', 'tray')")).toBe(3);
  // xôi không cho vào bình lắc
  await G(page, "(b.brewPanel.show(biz.recipe('xoi')), 0)");
  expect(await G(page, "[P.use('xoi', 'shaker'), P.use('yogurt', 'shaker')]")).toEqual([false, false]);
  await page.screenshot({ path: shot(info, "pha_xoi") });
  await G(page, "(b.brewPanel.close(), 0)");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 60: tắt thực đơn theo buổi thì không có món mới, hàng mới", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  expect(await G(page, "(st.update((d) => { d.reputation = 100; d.repLevel = 3; }), t.set(1, H(7)), w.step(0.5), [biz.openRecipes.some((r) => r.slot), w.specialBoardShown.visible])")).toEqual([false, false]);
  await G(page, "(b.shopPanel.show(), 0)");
  await expect(page.locator('[data-name="Shop"] [data-pack="xoi"]')).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
