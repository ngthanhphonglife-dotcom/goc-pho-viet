import { expect, test } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.101.108 — người chơi báo: mở mặt bằng xong phố vẫn như cũ (nhà vẫn đóng cửa cuốn, treo "CHO THUÊ").
test("0.101.108: khai trương thì tranh căn nhà trên phố đổi thật, chưa thuê thì vẫn là nhà cho thuê", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  // chụp điểm ảnh của ô tranh phố ở chỗ cửa nhà: đổi giai đoạn thì tranh phải khác, đóng lại thì về như cũ
  const door = (stage: string) => page.evaluate(async (stage) => {
    const g = (window as any).__gpv, w = g.world;
    w.setLimit(3600); await w.loadChunks();
    g.state.update((d: any) => { d.dream = { stage, signed: 1, opened: 1, paidWeek: 1, ended: true }; });
    w.setShop(stage, "Quán Thử");
    const rs = w.rasterScale, sp = w.layerBoxes.get("main").children.find((c: any) => c.label === "main" && c.position.x <= 3050 * rs && c.position.x + c.width > 3050 * rs);
    const cv = sp.texture.source.resource as HTMLCanvasElement, k = cv.width / sp.width;
    const d = cv.getContext("2d")!.getImageData((3000 * rs - sp.position.x) * k, (1100 * rs - sp.position.y) * k, 90 * rs * k, 90 * rs * k).data;
    
    return { px: Array.from(d), name: w.hotspots.find((h: any) => h.id === "forrent").name, texts: w.shopShown.texts };
  }, stage);
  const rent = await door("dream"), open = await door("open"), back = await door("dream");
  const diff = (a: number[], b: number[]) => a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) / a.length;
  expect(diff(open.px, rent.px)).toBeGreaterThan(12);
  expect(diff(back.px, rent.px)).toBeLessThan(1);
  expect([rent.name, open.name]).toEqual(["Mặt bằng cho thuê", "Quán của bạn"]);
  expect(open.texts).toEqual(["QUÁN THỬ"]);
  expect(rent.texts).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});
