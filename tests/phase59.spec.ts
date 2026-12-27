import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 59 — Phố đổi thay theo năm tháng: trồng cây (cây non → cây lớn → tán rợp), Cô Ba có cháu nội (xe nôi), sửa tạp hoá
// (giàn giáo → mái hiên mới), anh Tài đổi việc, xe hoa, bé Vy chuyển nhà (không ghé nữa), Chú Tư sơn lại tiệm, tiệm bánh.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, t = g.time, st = g.state, s = g.state.value, P = b.growth, E = b.events; const H = (h, m = 0) => h * 60 + m;
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const ev = (page: Page) => page.locator('[data-name="Event"]');
async function answer(page: Page, id: string, choice: number): Promise<void> {
  await expect(ev(page)).toBeVisible();
  // chuyện ngẫu nhiên trong ngày có khi chen vào trước: trả lời cho xong rồi mới tới chuyện cần thử
  for (let i = 0; i < 3 && (await ev(page).getAttribute("data-event")) !== id; i++) {
    await ev(page).locator('[data-choice="0"]').tap();
    await ev(page).locator('[data-ev="ok"]').tap();
    await expect(ev(page)).toBeHidden();
    await G(page, "(b.growthTick(), 0)");
    await expect(ev(page)).toBeVisible();
  }
  await expect(ev(page)).toHaveAttribute("data-event", id);
  const b = ev(page).locator(`[data-choice="${choice}"]`);
  await b.scrollIntoViewIfNeeded();
  await b.tap();
  const ok = ev(page).locator('[data-ev="ok"]');
  await ok.scrollIntoViewIfNeeded();
  await ok.tap();
  await expect(ev(page)).toBeHidden();
}

test("Phase 59: phố đổi thay — cây lớn dần, sửa nhà, chuyện người quen, cửa hàng mới", async ({ page }, info) => {
  test.setTimeout(900_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, events: true, ...({ growth: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), st.update((d) => { d.money = 1_000_000; }), b.growthTick(), 0)");
  expect(await G(page, "[P.due(1).length, w.growthShown.visible, P.treeStage(1)]")).toEqual([0, false, 0]);

  // --- ngày 8: tổ dân phố trồng cây, xắn tay trồng cùng ---
  expect(await G(page, "(t.set(8, H(6, 30)), b.growthTick(), E.pending ?? null)")).toBe(null);   // chưa tới giờ
  await G(page, "(t.set(8, H(7, 5)), b.growthTick(), 0)");
  await answer(page, "g-trees", 0);
  expect(await G(page, "[P.has('trees'), P.dayOf('trees'), E.flag('g-trees-help'), P.treeStage(8), P.treeStage(36), P.treeStage(64)]")).toEqual([true, 8, true, 1, 2, 3]);
  await G(page, "(b.growthTick(), 0)");
  expect(await G(page, "w.growthShown.trees")).toBe(1);

  // --- ngày 32: Cô Ba lên chức bà nội, xe nôi trước tạp hoá ---
  await G(page, "(t.set(32, H(8, 5)), b.growthTick(), 0)");
  await answer(page, "g-baby", 1);
  await G(page, "(b.growthTick(), 0)");
  expect(await G(page, "[w.growthShown.baby, w.growthShown.trees]")).toEqual([true, 1]);

  // --- ngày 36: Cô Ba sửa tạp hoá (giàn giáo), cây non thành cây lớn ---
  await G(page, "(t.set(36, H(9)), b.growthTick(), b.growthTick(), 0)");
  await expect(page.locator(".toast")).toContainText("Phố đổi thay: Cô Ba bắt đầu sửa sang tạp hoá");
  expect(await G(page, "[w.growthShown.coba, w.growthShown.trees, w.growthShown.texts]")).toEqual(["fixing", 2, []]);
  await G(page, "(w.step(1), 0)");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "co_ba_sua_nha") });

  // --- sang ngày 38 qua tổng kết ngày: tạp hoá sửa xong lên báo buổi sáng ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(t.set(37, 23 * 60 + 58), w.step(4))");
  await expect(sum).toBeVisible();
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 38);
  expect(await G(page, "[P.has('coba-done'), P.dayOf('coba-done'), P.cobaShop]")).toEqual([true, 38, "new"]);
  await page.waitForTimeout(1500);
  if (await ev(page).isVisible()) await answer(page, await ev(page).getAttribute("data-event") as string, 0);   // chuyện buổi sáng (nếu có)

  // --- ngày 43: anh Tài đổi việc, sổ tay khách quen có tin mới ---
  await G(page, "(t.set(43, H(15, 5)), b.growthTick(), 0)");
  await answer(page, "g-tai", 0);
  await G(page, "(b.regularsPanel.show(), 0)");
  await expect(page.locator('[data-name="Regulars"] [data-news="tai"]')).toContainText("Giờ lái xe buýt tuyến 08");
  await G(page, "(b.regularsPanel.close(), 0)");

  // --- ngày 50: xe hoa bên kia đường ---
  await G(page, "(t.set(50, H(9)), b.growthTick(), b.growthTick(), 0)");
  expect(await G(page, "[w.growthShown.flowers, w.growthShown.texts.includes('HOA TƯƠI')]")).toEqual([true, true]);

  // --- ngày 58: bé Vy chuyển nhà, không còn ghé quán ---
  await G(page, "(t.set(58, H(16, 5)), b.growthTick(), 0)");
  await answer(page, "g-vy", 1);
  expect(await G(page, "[P.moved, P.regularNews('vy')]")).toEqual([["vy"], "Đã theo ba mẹ chuyển nhà vào Đà Lạt. Hè mới về chơi."]);
  expect(await G(page, "(() => { const r = b.regulars, seen = new Set(); for (let i = 0; i < 300; i++) { const d = r.pick(58 + (i % 20), () => true, P.moved, true); if (d) seen.add(d.id); } return seen.has('vy'); })()")).toBe(false);

  // --- ngày 64: Chú Tư sơn lại tiệm (bảng hiệu mới có rửa xe), cây thành tán rợp ---
  await G(page, "(t.set(64, H(9)), b.growthTick(), b.growthTick(), 0)");
  expect(await G(page, "[w.growthShown.chutu, w.growthShown.trees]")).toEqual([true, 3]);
  expect(await G(page, "w.growthShown.texts")).toEqual(expect.arrayContaining(["SỬA XE", "Chú Tư", "THAY NHỚT · VÁ XE · RỬA XE"]));

  // --- ngày 71: tiệm bánh (chị Vy đồng nghiệp cũ nghỉ việc mở tiệm thì mang tên chị) ---
  await G(page, "(t.set(71, H(9)), b.growthTick(), b.growthTick(), 0)");
  expect(await G(page, "w.growthShown.bakery")).toBe("Tiệm bánh Hiên Nhà");
  await G(page, "(E.mark('c2-vy-quit', true), b.growthTick(), 0)");
  expect(await G(page, "[w.growthShown.bakery, w.growthShown.texts.includes('TIỆM BÁNH CHỊ VY')]")).toEqual(["Tiệm bánh chị Vy", true]);
  await G(page, "(w.step(1), 0)");
  await page.waitForTimeout(300);
  await page.screenshot({ path: shot(info, "pho_doi_thay") });

  // --- bản đồ khu phố có mục "Phố đổi thay" ---
  await G(page, "(b.mapPanel.show(), 0)");
  const ch = page.locator('[data-name="Map"] [data-map="changes"] li');
  await expect(ch).toHaveCount(9);
  await expect(ch.first()).toContainText("Ngày 71: Có thêm tiệm bánh");
  await G(page, "(b.mapPanel.close(), 0)");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 59: ván cũ vào lại thì đổi thay đã qua ghi lặng lẽ; tắt tính năng thì phố không đổi", async ({ page }, info) => {
  test.setTimeout(300_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, events: true, ...({ growth: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  // ván mới còn việc sau khi vào màn chơi (đổi dáng nhân vật, lời gợi ý): chờ xong hẳn rồi mới thao tác (ảnh dáng nhiều hơn nên lâu hơn)
  await expect(page.locator(".toast")).toContainText("Chạm vỉa hè", { timeout: 30_000 });
  await G(page, "(cs.autoSpawn = false, t.set(80, H(10)), b.growthPrimed = false, b.growthTick(), 0)");
  await page.waitForTimeout(800);
  expect(await G(page, "[P.due(80).length, P.treeStage(80), P.moved, w.growthShown.trees]")).toEqual([0, 3, ["vy"], 3]);
  await expect(ev(page)).toBeHidden();
  await G(page, "(P.enabled = false, b.growthTick(), 0)");
  expect(await G(page, "[P.treeStage(80), w.growthShown.visible, P.moved]")).toEqual([0, false, []]);
  expect(errors, errors.join("\n")).toEqual([]);
});
