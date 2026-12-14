import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 70 — Khách đặc biệt kể chuyện trong quán: Ông Bảy, Cô Sáu, Anh Phong; mỗi người ba chương, việc nhờ giữa các chương, kỷ niệm trong Sổ ảnh.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, F = b.floor, C = b.cafe, V = b.vips, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}
/** Chạm qua hết hội thoại (chọn câu trả lời đầu tiên). */
async function talkThrough(page: Page) {
  await page.waitForFunction(() => (window as any).__gpv.boot.dialogue.open, null, { timeout: 30_000 });
  for (let i = 0; i < 40; i++) {
    const st = await page.evaluate(() => (window as any).__gpv.boot.dialogue.state);
    if (!st.open) return;
    if (st.choices.length) await page.locator('.dlg-choice').first().tap();
    else await page.locator('[data-name="DialogueBox"]').tap();
    await page.waitForTimeout(150);
  }
  throw new Error("hội thoại không đóng");
}
/** Khách đặc biệt vào, ngồi, được mang món (có sẵn trên khay), nghe hết chương. */
async function visit(page: Page, id: string, recipe: string) {
  expect(await G(page, `b.spawnSpecial("${id}")`)).toBe(true);
  await G(page, "step(30)");
  const uid = await G(page, `F.guests.find((x) => x.special === "${id}").uid`);
  await G(page, `(biz.addReady("${recipe}", 3), b.floorTap(${uid}), 0)`);
  await talkThrough(page);
  await page.waitForTimeout(300);
}

test("Phase 70: khách đặc biệt kể chuyện, việc nhờ, kỷ niệm trong Sổ ảnh", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, album: true, vips: true } as object) });
  await newGame(page);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(8, 30)), 0)");
  await G(page, "(st.update((d) => { d.reputation = 90; d.repLevel = 3; d.money = 10_000_000; d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; d.cafe = { owned: [], party: { day: 1, minute: 0, accepted: false, done: 'none' } }; for (const k of ['beans','sugar','condensed','milk','ice','cup','tea','kumquat']) d.stock[k] = 2000; d.ready = []; }), 0)");
  await G(page, "(b.toggleInside(true), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.inside === true);
  await G(page, "(F.rate = () => 0, F.clear(), 0)");
  // chờ cảnh trong quán chuyển xong (lúc đang chuyển cảnh game tạm dừng, nhịp đếm giờ của khách đặc biệt không chạy)
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused(), null, { timeout: 20_000 });
  await page.waitForTimeout(800);

  // đúng giờ quen: 8:30 Ông Bảy ghé được, Cô Sáu (trưa) và Anh Phong (tối) thì chưa
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toEqual(["ongbay"]);
  // khách đặc biệt chờ lâu gấp đôi, có ngôi sao trên bong bóng; dò ngẫu nhiên cũng tự đưa vào quán
  await G(page, "(b.specialT = 99, Math.random = () => 0.1, step(2), 0)");
  expect(await G(page, "F.guests.filter((x) => x.special).map((x) => [x.special, x.recipe])")).toEqual([["ongbay", "den"]]);
  expect(await G(page, "F.guests[0].max")).toBeGreaterThanOrEqual(90);
  await G(page, "step(30)");
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "khach_dac_biet") });
  // chương 1: mang ly ra → kể chuyện → +50.000đ, +2 uy tín, nhờ treo tranh
  const m0 = await G(page, "s.money");
  const uid = await G(page, "F.guests[0].uid");
  await G(page, `(biz.addReady("den", 3), b.floorTap(${uid}), 0)`);
  await page.waitForFunction(() => (window as any).__gpv.boot.dialogue.open, null, { timeout: 30_000 });
  expect(await G(page, "b.dialogue.state.speaker")).toBe("Ông Bảy");
  await page.screenshot({ path: shot(info, "khach_dac_biet_ke") });
  await talkThrough(page);
  await page.waitForTimeout(300);
  expect(await G(page, "s.vips.ongbay")).toEqual({ ch: 1, day: 1 });
  expect(await G(page, "s.money - " + m0)).toBeGreaterThanOrEqual(50_000);
  // mỗi ngày một chương; chưa treo tranh thì hôm sau cũng chưa ghé
  expect(await G(page, "V.due(b.specialCtx()).length")).toBe(0);
  await G(page, "(F.clear(), t.set(2, H(8, 30)), 0)");
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toEqual([]);
  expect(await G(page, "(C.buy('tranh'), V.due(b.specialCtx()).map((x) => x.id))")).toEqual(["ongbay"]);
  await visit(page, "ongbay", "den");
  expect(await G(page, "V.ch('ongbay')")).toBe(2);
  // chương 3 cần bán 5 ly đen trong ngày: ông ghé buổi chiều
  await G(page, "(F.clear(), t.set(3, H(15, 30)), 0)");
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toEqual([]);
  await G(page, "(st.update((d) => { d.today.byRecipe = { den: 5 }; }), 0)");
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toEqual(["ongbay"]);
  await visit(page, "ongbay", "den");
  expect(await G(page, "[V.ch('ongbay'), V.done('ongbay'), b.album.has('pho-xua')]")).toEqual([3, true, true]);
  expect(await G(page, "V.due(b.specialCtx()).length")).toBe(0);

  // Cô Sáu: trưa; chương 2 cần bếp nhỏ, chương 3 cần 4 sao
  await G(page, "(F.clear(), t.set(4, H(11)), 0)");
  await visit(page, "cosau", "tratac");
  await G(page, "(F.clear(), t.set(5, H(11)), 0)");
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toEqual([]);
  await G(page, "(C.buy('kitchen'), 0)");
  await visit(page, "cosau", "tratac");
  await G(page, "(F.clear(), t.set(6, H(11)), 0)");
  expect(await G(page, "V.due(b.specialCtx()).length")).toBe(0);
  await G(page, "(st.update((d) => { d.cafe.rating = 4.2; }), 0)");
  await visit(page, "cosau", "tratac");
  expect(await G(page, "b.album.has('ganh-rau')")).toBe(true);

  // Anh Phong: tối; chương 2 cần đêm nhạc đang diễn, chương 3 cần đèn lồng
  await G(page, "(F.clear(), t.set(7, H(17, 45)), 0)");
  await visit(page, "anhphong", "sua");
  await G(page, "(F.clear(), t.set(8, H(17, 0)), 0)");
  expect(await G(page, "C.bookMusic(8, H(17))")).toBe(true);
  expect(await G(page, "(t.set(8, H(17, 45)), V.due(b.specialCtx()).length)")).toBe(0);   // nhạc chưa bắt đầu
  await G(page, "(t.set(8, H(18, 30)), 0)");
  expect(await G(page, "V.due(b.specialCtx()).map((x) => x.id)")).toEqual(["anhphong"]);
  await visit(page, "anhphong", "sua");
  await G(page, "(F.clear(), t.set(9, H(18)), C.buy('denlong'), 0)");
  await visit(page, "anhphong", "sua");
  expect(await G(page, "[b.album.has('hoang-hon'), Object.values(s.vips).map((v) => v.ch)]")).toEqual([true, [3, 3, 3]]);

  // bảng Nâng cấp quán có mục Khách đặc biệt
  await G(page, "(b.cafePanel.show(), 0)");
  await expect(page.locator('[data-special]')).toHaveCount(3);
  await expect(page.locator('[data-special="ongbay"]')).toContainText("Đã kể hết");
  await G(page, "(b.cafePanel.close(), 0)");
  // Sổ ảnh vẽ được ba tấm mới
  await G(page, "(F.clear(), b.bagPanel.show('album'), 0)");
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "khach_dac_biet_so_anh") });
  expect(errors, errors.join("\n")).toEqual([]);
});
