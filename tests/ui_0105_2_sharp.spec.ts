import { expect, test } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.105.2 — nhà trên phố đủ nét: tranh không bị phóng to quá cỡ, iPhone 12 trở lên vẽ phố ở 2,5; máy XS giữ 2.
test("0.105.2: tranh nhà đủ điểm ảnh ở mức hình Cao", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe);
  const soft = await page.evaluate(() => {
    const w = (window as any).__gpv.world, out: string[] = [], rs = w.scale * 3;
    for (const l of w.meta.layers) for (const s of l.sprites ?? []) {
      const im = w.images.get("spr:" + s.file);
      if (im && /^(h\d+|ubnd|yte|congan|cho)\.(png|webp)$/.test(s.file) && (s.w * rs) / im.width > 1.05) out.push(`${s.file} ${((s.w * rs) / im.width).toFixed(2)}`);
    }
    return out;
  });
  expect(soft).toEqual([]);
});

test("0.105.2: mức Vừa nét hơn trên iPhone 12 trở lên, máy XS giữ nguyên", async ({ page }, info) => {
  await boot(page, info.project.metadata?.safe as Safe);
  const res = (w: number, h: number) => page.evaluate(([w, h]) => {
    Object.defineProperty(window.screen, "width", { configurable: true, get: () => w });
    Object.defineProperty(window.screen, "height", { configurable: true, get: () => h });
    Object.defineProperty(navigator, "userAgent", { configurable: true, get: () => "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" });
    const R = (window as any).__gpv.world.constructor.resolutionFor;
    return [R("low"), R("med"), R("high")];
  }, [w, h]);
  expect(await res(390, 844)).toEqual([1.5, 2.5, 3]);   // iPhone 12–14
  expect(await res(440, 956)).toEqual([1.5, 2.5, 3]);   // 17 Pro Max
  expect(await res(375, 812)).toEqual([1.5, 2, 3]);     // X, XS
  expect(await res(414, 896)).toEqual([1.5, 2, 3]);     // XS Max
});
