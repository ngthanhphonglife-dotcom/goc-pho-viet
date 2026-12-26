import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 50 — Giấc mơ có mặt bằng: điều kiện, ký hợp đồng thuê, sửa sang, khai trương, màn kết, chơi tiếp, tiền thuê hằng tuần.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, D = b.dream, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 50: giấc mơ có mặt bằng — ký thuê, sửa sang, khai trương, màn kết, chơi tiếp", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(w.customers.autoSpawn = false, w.customers.clear(), t.set(1, H(9)), 0)");
  const panel = page.locator('[data-name="Dream"]');

  // --- mặt bằng cho thuê: chưa đủ điều kiện ---
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'forrent')), 0)");
  await expect(panel.locator('[data-dream="pic"]')).toHaveAttribute("data-stage", "dream");
  await expect(panel.locator('[data-req="rep"]')).toHaveAttribute("data-ok", "false");
  await expect(panel.locator('[data-req="paper"]')).toHaveAttribute("data-ok", "false");
  await expect(panel.locator('[data-req="money"]')).toHaveAttribute("data-ok", "false");
  await expect(panel.locator('[data-dream="sign"]')).toBeDisabled();
  await expect(panel.locator('[data-dream="save"]')).toContainText("/ 2.000.000đ");

  // --- đủ uy tín Lv.4, đã đăng ký hộ kinh doanh, dành dụm đủ 10 triệu → ký hợp đồng ---
  await G(page, "(st.update((d) => { d.reputation = 170; d.repLevel = 4; d.money = 12_000_000; d.papers = { docs: { biz: { issued: 1, readyDay: 1 } } }; }), b.dreamPanel.render(), 0)");
  for (const r of ["rep", "paper", "money"]) await expect(panel.locator(`[data-req="${r}"]`)).toHaveAttribute("data-ok", "true");
  await page.screenshot({ path: shot(info, "mat_bang_cho_thue") });
  await panel.locator('[data-dream="sign"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã ký hợp đồng thuê mặt bằng");
  expect(await G(page, "[s.money, D.stage, D.signedDay, D.daysLeft(1)]")).toEqual([10_000_000, "signed", 1, 2]);
  await expect(panel.locator('[data-dream="build"]')).toContainText("Còn 2 ngày nữa là xong");
  await expect(panel.locator('[data-dream="open"]')).toBeDisabled();
  await G(page, "step(3)");
  expect(await G(page, "w.shopShown")).toEqual({ stage: "signed", visible: true, texts: [] });
  await panel.locator('[data-panel="close"]').tap();

  // --- Kế hoạch lớn cũng có thẻ giấc mơ ---
  await G(page, "(b.plansPanel.show(), 0)");
  await page.locator('[data-name="Plans"] [data-plan="dream-open"]').tap();
  await expect(panel.locator('[data-dream="build"]')).toBeVisible();
  await panel.locator('[data-panel="close"]').tap();

  // --- 2 ngày sau sửa xong: khai trương, lời chúc, màn kết, chơi tiếp ---
  await G(page, "(t.set(3, H(9)), b.dreamPanel.show(), 0)");
  await expect(panel.locator('[data-dream="build"]')).toContainText("Thợ đã sửa sang xong");
  const rep0 = await G(page, "s.reputation");
  await panel.locator('[data-dream="open"]').tap();
  await expect(panel.locator('[data-dream="ceremony"]')).toContainText("KHAI TRƯƠNG");
  await expect(panel.locator('[data-dream="ceremony"]')).toContainText("Chú Tư");
  await expect(panel.locator('[data-dream="ceremony"]')).toContainText("Mẹ (gọi điện)");
  await page.screenshot({ path: shot(info, "khai_truong") });
  await panel.locator('[data-dream="next"]').tap();
  await expect(panel.locator('[data-dream="end"]')).toContainText("Màn kết: Góc phố của mình");
  await expect(panel.locator('[data-stat="days"]')).toContainText("3");
  await page.screenshot({ path: shot(info, "man_ket") });
  await panel.locator('[data-dream="continue"]').tap();
  await expect(panel).toBeHidden();
  await expect(page.locator(".toast")).toContainText("Chơi tiếp thôi");
  expect(await G(page, "[D.stage, D.openedDay, D.ended, s.reputation - " + rep0 + ", D.rateMul(3), D.rateMul(4), D.patienceMul]")).toEqual(["open", 3, true, 10, 1.5, 1.25, 1.3]);

  // --- quán mới trên phố (0.101.108): căn nhà cho thuê đổi thành quán, bảng gỗ có tên quán, không vẽ thêm bằng mã ---
  await G(page, "(w.setLimit(3600), w.placePlayer({ x: 2960, y: 1420 }), step(30), 0)");
  const shop = await G(page, "w.shopShown");
  expect(shop.stage).toBe("open");
  expect(shop.texts).toEqual([(await G(page, "b.achievements.profile.shop")).toUpperCase()]);
  expect(await G(page, "w.hotspots.find((h) => h.id === 'forrent').name")).toBe("Quán của bạn");
  expect(shop.visible).toBe(false);
  await page.waitForTimeout(400);
  await page.screenshot({ path: shot(info, "quan_moi") });

  // --- vào lại mặt bằng: thông tin quán, xem lại màn kết ---
  await G(page, "(b.visit(w.hotspots.find((h) => h.id === 'forrent')), 0)");
  await expect(panel.locator('[data-dream="opened"]')).toContainText("đã khai trương ngày 3");
  await expect(panel.locator('[data-dream="gains"]')).toContainText("đông hơn tới 25%");
  await panel.locator('[data-dream="ending"]').tap();
  await expect(panel.locator('[data-dream="end"]')).toBeVisible();
  await panel.locator('[data-dream="continue"]').tap();
  await expect(panel).toBeHidden();

  // --- tiền thuê mặt bằng: sáng thứ Hai trả cho tuần trước; thiếu thì ghi nợ, tuần sau trả bù ---
  expect(await G(page, "D.rentDue(7, 9e6)")).toBe(null);   // không phải thứ Hai
  expect(await G(page, "D.rentDue(8, 300000)")).toEqual({ paid: 300_000, owed: 100_000 });
  expect(await G(page, "D.rentDue(8, 9e6)")).toBe(null);   // mỗi tuần một lần
  expect(await G(page, "D.rentDue(15, 2_000_000)")).toEqual({ paid: 500_000, owed: 0 });
  expect(errors, errors.join("\n")).toEqual([]);
});
