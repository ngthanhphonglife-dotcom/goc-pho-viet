import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// BẢN 0.67 — Sửa theo nhận xét App Store: (1) "hướng dẫn làm nước khó hiểu, bị chê pha dở"; (2) "hướng dẫn đầu nhiều chi tiết quá, hay quên".
// Quầy pha: dòng gợi ý báo ngay khi rót tới vạch / quá vạch, đồ không dùng làm mờ, nút "?" xem lại cách pha, ly chưa đạt thì giữ lại
// lời khuyên cụ thể, 10 ly đầu dễ tính hơn. Hướng dẫn: lời ngắn, Chú Tư nói ít, mẹo một câu, mẹo cách pha lần đầu mở quầy.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, P = b.brewPanel; return ${fn}; })()`) as Promise<any>;
const mid = async (page: Page, sel: string) => { const r = (await page.locator(sel).first().boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
const T = (t: string) => `[data-name="Brew"] .bd-tool[data-tool="${t}"]`, S = (s: string) => `[data-name="Brew"] [data-spot="${s}"]`;
async function drag(page: Page, from: string, to: string) {
  const a = await mid(page, from), b = await mid(page, to);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(a.x + 20, a.y + 20, { steps: 3 }); await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(150);
}

test("0.67: quầy pha dễ hiểu hơn cho người mới", async ({ page }, info) => {
  test.setTimeout(400_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { ...({ beginner: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const panel = page.locator('[data-name="Brew"]');
  await G(page, "(window.__q = undefined, P.show(b.biz.recipe('sua'), { look: 'chunam', name: 'Chú Năm' }).then((q) => window.__q = q), 0)");
  await expect(panel).toBeVisible();

  // người mới (chưa bán ly nào): vạch rót rộng hơn
  expect(await G(page, "P.beginner()")).toBe(true);
  // đồ món này không dùng thì mờ đi; đồ cần dùng thì không
  await expect(panel.locator('.bd-tool[data-tool="tea"]')).toHaveClass(/bd-unused/);
  await expect(panel.locator('.bd-tool[data-tool="kumquat"]')).toHaveClass(/bd-unused/);
  await expect(panel.locator('.bd-tool[data-tool="condensed"]')).not.toHaveClass(/bd-unused/);
  await expect(panel.locator('.bd-tool[data-tool="spoon"]')).not.toHaveClass(/bd-unused/);

  // nút "?" mở / đóng khung cách pha
  await panel.locator('[data-panel="howto"]').click();
  await expect(panel.locator(".brew-howto")).toContainText("thả ra khi mực chạm vạch vàng");
  await panel.locator('[data-panel="howto"]').click();
  await expect(panel.locator(".brew-howto")).toHaveCount(0);

  // giữ tay rót sữa đặc: dòng gợi ý đổi "giữ tay" → "tới vạch, thả tay" → "quá vạch"
  await drag(page, T("cup"), S("mat"));
  const a = await mid(page, T("condensed")), c = await mid(page, S("cup"));
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(a.x + 20, a.y + 20, { steps: 3 }); await page.mouse.move(c.x, c.y, { steps: 6 });
  const hint = panel.locator(".brew-hint");
  await expect(hint).toHaveAttribute("data-mode", "pour", { timeout: 10_000 });
  await expect(hint).toContainText("Giữ tay");
  await expect(hint).toHaveAttribute("data-mode", "stop", { timeout: 20_000 });
  await expect(hint).toHaveText("Tới vạch rồi, thả tay ra!");
  await expect(panel.locator(".bs-gauge")).toHaveClass(/at-mark/);
  await expect(hint).toHaveAttribute("data-mode", "over", { timeout: 20_000 });
  await page.mouse.up();
  await expect(hint).not.toHaveAttribute("data-mode", /./, { timeout: 5_000 });
  await expect(hint).toContainText("Tiếp theo");

  // giao luôn (rót quá vạch, thiếu bước): ly chưa đạt → khung lời khuyên ở lại, chưa đóng bảng
  await drag(page, '[data-name="Brew"] .bd-glass', S("tray"));
  const review = panel.locator(".brew-review");
  await expect(review).toBeVisible({ timeout: 10_000 });
  await expect(review).toContainText("Lần sau");
  await expect(review).toContainText("thả tay khi mực vừa chạm vạch vàng");
  await expect(review).toContainText("Thiếu bước");
  await page.waitForTimeout(2000);
  expect(await G(page, "window.__q")).toBeUndefined();   // vẫn đang đọc
  await review.locator('[data-review="ok"]').click();
  await page.waitForFunction(() => (window as any).__q !== undefined);
  expect(await G(page, "window.__q")).toBe(1);
  await expect(panel).toBeHidden();

  // độ lệch cho phép: người mới rộng hơn 1,5 lần; bán đủ 10 ly thì như cũ
  const tol0 = await G(page, "P.tolerance()");
  await G(page, "(g.state.update((d) => { d.lifetime = { ...(d.lifetime ?? {}), cups: 10 }; }), 0)");
  expect(await G(page, "P.beginner()")).toBe(false);
  const tol1 = await G(page, "P.tolerance()");
  expect(tol0 / tol1).toBeCloseTo(1.5, 5);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("0.67: hướng dẫn đầu game ngắn gọn, mẹo cách pha khi mở quầy lần đầu", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { tutorial: true, ...({ beginner: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  // Chú Tư mở đầu: tối đa 3 câu thoại, mỗi câu ngắn
  const lens = await G(page, `(() => { const d = g.dialogue; const out = []; for (let k = 0; k < 20 && d.state.open; k++) { if (d.state.typing) { d.advance(); continue; } out.push(d.state.text?.length ?? 0); if (d.state.choices.length) { d.choose(0); break; } d.advance(); } return out; })()`);
  console.log("ĐỘ DÀI CÂU THOẠI", JSON.stringify(lens));
  expect(lens.length).toBeGreaterThan(0);
  expect(lens.length).toBeLessThanOrEqual(3);
  for (const n of lens) expect(n).toBeLessThan(95);
  // mở quầy pha lần đầu: có mẹo cách pha một câu, bấm Đã hiểu là ẩn, lần sau không hiện lại
  await G(page, "(P.show(b.biz.recipe('den'), null), 0)");
  const tip = page.locator('[data-name="Brew"] .tip');
  await expect(tip).toContainText("thả ra khi mực chạm vạch vàng");
  await G(page, "(document.querySelector('[data-name=\"Brew\"] .tip-ok').click(), 0)");   // bảng nhiệm vụ (nói chuyện với Chú Tư) có thể đang che
  await expect(tip).toHaveCount(0);
  await G(page, "(P.close(), 0)");
  await page.waitForTimeout(400);
  await G(page, "(P.show(b.biz.recipe('den'), null), 0)");
  await page.waitForTimeout(400);
  await expect(page.locator('[data-name="Brew"] .tip')).toHaveCount(0);
  await G(page, "(P.close(), 0)");
  expect(errors, errors.join("\n")).toEqual([]);
});
