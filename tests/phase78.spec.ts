import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 78 — Phố nhìn chéo cả lúc chưa có quán: mặt bằng cho thuê (cửa cuốn, bảng CHO THUÊ), đứng trước cửa mở bảng thuê mặt bằng.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, it = w.interior, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  return ${fn}; })()`) as Promise<any>;

test("Phase 78: chưa có quán vẫn là phố nhìn chéo; mặt bằng cho thuê → sắp khai trương → quán", async ({ page }, info) => {
  test.setTimeout(240_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ dream: true, preiso: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(10)), 0)");
  await page.waitForFunction(() => (window as any).__gpv.world.outIso === true, undefined, { timeout: 40_000 });
  await page.waitForFunction(() => !(window as any).__gpv.world.isPaused());
  await G(page, "(step(5), 0)");
  expect(await G(page, "[it.shop, it.signT.text]")).toEqual(["rent", "CHO THUÊ"]);
  // chưa có quán: không có nút Vào quán
  expect(await G(page, "b.insideBtn.hidden")).toBe(true);
  // đứng trước cửa cuốn: nút là "Mặt bằng cho thuê" và mở bảng thuê mặt bằng
  await G(page, "(it.hp = { gx: 7.6, gy: 3.5 }, it.free = true, step(3), 0)");
  expect(await G(page, "b.insideNear")).toEqual({ kind: "door", label: "Mặt bằng cho thuê" });
  await G(page, "(b.interiorInteract(), 0)");
  expect(await G(page, "b.dreamPanel.isOpen")).toBe(true);
  await G(page, "(b.dreamPanel.close(), 0)");
  // đã ký hợp đồng, đang sửa
  await G(page, "(st.update((d) => { d.dream = { stage: 'signed', signed: 1 }; }), step(3), 0)");
  expect(await G(page, "[it.shop, it.signT.text]")).toEqual(["soon", "SẮP KHAI TRƯƠNG"]);
  // khai trương: mặt tiền quán, bảng tên quán, nút Vào quán
  await G(page, "(st.update((d) => { d.dream = { stage: 'open', signed: 1, opened: 1, paidWeek: 1 }; }), step(3), 0)");
  expect(await G(page, "it.shop")).toBe("open");
  expect(await G(page, "it.signT.text")).not.toBe("CHO THUÊ");
  await G(page, "(it.hp = { gx: 7.6, gy: 3.5 }, it.free = true, step(3), 0)");
  expect(await G(page, "b.insideNear")).toEqual({ kind: "door", label: "Vào quán" });
  expect(errors).toEqual([]);
});
