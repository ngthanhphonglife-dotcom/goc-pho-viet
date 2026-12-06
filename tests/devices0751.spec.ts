import { test, expect } from "@playwright/test";
import { boot } from "./helpers";

// Bản 0.75.1: màn pha chế dọc phải vừa khít mọi iPhone từ SE tới 16 Pro Max (tai thỏ + thanh Home),
// với cả món có nhãn dài / thẻ công thức dài. Chạy 1 project là đủ (tự đặt khung máy).
const DEVICES: [string, number, number, number, number][] = [
  ["SE", 375, 667, 20, 0], ["11", 414, 896, 48, 34], ["11 Pro", 375, 812, 44, 34], ["12 mini", 375, 812, 50, 34],
  ["14", 390, 844, 47, 34], ["16", 393, 852, 59, 34], ["16 Pro", 402, 874, 62, 34], ["16 Pro Max", 440, 956, 62, 34],
];
const RECIPES = ["den", "banhmitrung", "tradao", "com", "xoi"];

test.describe("0.75.1 màn pha chế vừa mọi iPhone", () => {
  test.beforeEach(({}, info) => { test.skip(!info.project.name.startsWith("iPhone 15 ("), "chỉ chạy ở 1 project"); });
  for (const [name, w, h, st, sb] of DEVICES) {
    test(`iPhone ${name} ${w}x${h}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = await boot(page, { top: st, bottom: sb });
      await page.locator('[data-menu="new"]').tap();
      await page.locator('[data-panel="start"]').tap();
      await page.waitForFunction(() => (window as any).__gpv.screen === "game");
      for (const id of RECIPES) {
        await page.evaluate((id) => { const b = (window as any).__gpv.boot; b.brewPanel.show(b.biz.recipe(id), { look: "chunam", name: "Chú Năm" }); }, id);
        await page.waitForTimeout(350);
        const m = await page.evaluate(() => {
          const stage = document.querySelector(".brew-stage")!, desk = stage.querySelector(".brew-desk")!;
          const dr = desk.getBoundingClientRect(), last = desk.lastElementChild!.getBoundingClientRect();
          const card = stage.querySelector(".bs-card")!.getBoundingClientRect();
          const btn = stage.querySelector(".bs-cancel")!.getBoundingClientRect();
          return {
            deskOver: desk.scrollHeight - desk.clientHeight, slack: Math.round(dr.bottom - last.bottom),
            verdictBottom: stage.querySelector(".brew-verdict")!.getBoundingClientRect().bottom, vh: innerHeight,
            btnBelowCard: btn.top >= card.bottom - 1,
          };
        });
        expect(m.deskOver, `${id}: bàn pha tràn`).toBeLessThanOrEqual(0);
        expect(m.slack, `${id}: hàng cuối lòi khỏi bàn`).toBeGreaterThanOrEqual(0);
        expect(m.verdictBottom, `${id}: thanh gợi ý chạm đáy`).toBeLessThanOrEqual(h - sb);
        expect(m.btnBelowCard, `${id}: nút Huỷ/? đè thẻ công thức`).toBe(true);
        await page.locator(".bs-cancel").tap();
        await page.waitForTimeout(250);
      }
      expect(errors).toEqual([]);
      await ctx.close();
    });
  }
});
