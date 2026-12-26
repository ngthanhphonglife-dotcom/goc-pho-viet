import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 13 — Trang trí & Tuỳ biến.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, dc = b.decor, t = g.time, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
}

/** Toạ độ phố → toạ độ trang (có tính lề khi cột game nằm giữa màn hình rộng). */
async function screenOf(page: Page, wx: number, wy: number) {
  return page.evaluate(([x, y]) => { const w = (window as any).__gpv.world; const p = w.toScreen(x, y); const r = document.querySelector("#world canvas")!.getBoundingClientRect(); return { x: p.x + r.left, y: p.y + r.top, scale: w.toScreen(1, 0).x - w.toScreen(0, 0).x }; }, [wx, wy]);
}

test("Phase 13: trang trí — mua, đặt, sắp xếp (dời/xoay/cất), sức hút, kiểu quầy, lưu", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await newGame(page);
  await page.evaluate(() => (window as any).__gpv.boot.papers.grantAll()); // Phase 17: giấy tờ kiểm tra ở bài riêng
  const panel = page.locator('[data-name="Decorate"]');
  const bar = page.locator('[data-name="EditBar"]');
  const vp = page.viewportSize()!;

  // --- bảng Trang trí ---
  await page.locator('[data-action="decorate"]').tap();
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-decor="charm"]')).toContainText("Sức hút: 0/25");
  await expect(panel.locator(".dc-card")).toHaveCount(9);
  await expect(panel.locator(".dc-style")).toHaveCount(3);
  await expect(panel.locator('[data-panel="arrange"]')).toBeDisabled(); // chưa có gì để sắp xếp
  const card = (await panel.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(0);
  expect(card.y + card.height, "Bảng Trang trí tràn màn hình").toBeLessThanOrEqual(vp.height + 0.5);
  const cut = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-name="Decorate"] .dc-card, [data-name="Decorate"] .dc-style')].filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(cut, "Thẻ trang trí bị tràn ngang").toBe(0);
  await page.screenshot({ path: shot(info, "decorate_panel") });

  // --- mua Chậu hoa: trừ tiền, vào kho; rồi Đặt → vào chế độ sắp xếp, món được chọn sẵn ---
  await expect(panel.locator('[data-place="pot_flower"]')).toBeDisabled();
  await panel.locator('[data-buy="pot_flower"]').tap();
  expect(await G(page, "[s.money, dc.owned('pot_flower'), dc.inStock('pot_flower'), dc.placed.length]")).toEqual([860_000, 1, 1, 0]);
  await expect(panel.locator('[data-item="pot_flower"]')).toContainText("Có 1/3 · trong kho 1");
  await panel.locator('[data-place="pot_flower"]').tap();
  await expect(panel).toBeHidden();
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("Chậu hoa");
  let snap = await G(page, "w.decorSnapshot");
  expect(snap.length).toBe(1);
  expect([snap[0].id, snap[0].x, snap[0].y, snap[0].shown, snap[0].flipped]).toEqual(["pot_flower", 1020, 1545, true, false]);
  const uid = snap[0].uid;
  expect(await G(page, "[w.editMode, w.selectedDecor, dc.inStock('pot_flower'), dc.charm, dc.rateMul]")).toEqual([true, uid, 0, 2, 1.02]);
  expect(await G(page, "(t.forced = 'sunny', t.set(s.day, 7 * 60), cs.rate())")).toBeCloseTo(3.2 * 1.02 * 1.05 * 1.03, 5); // ×1,05: đủ giấy khám + cam kết ATTP (Phase 17); ×1,03: tài khoản ngân hàng (Phase 36)
  await expect(page.locator("#controls")).toHaveClass(/hidden/);

  // --- sắp xếp: đồng hồ dừng, chạm vỉa hè = dời món đang chọn (chủ quầy không đi) ---
  const before = await G(page, "[s.minuteOfDay, w.player.c.wx, w.player.c.wy]");
  const barTop = (await bar.boundingBox())!.y;
  const to = await screenOf(page, 760, 1660);
  expect(to.y, "Điểm thử nằm dưới thanh sắp xếp").toBeLessThan(barTop - 10);
  await page.mouse.click(to.x, to.y);
  await G(page, "w.step(3)");
  expect(await G(page, "[s.minuteOfDay, w.player.c.wx, w.player.c.wy]")).toEqual(before);
  let p = await G(page, "dc.placed[0]");
  expect(Math.abs(p.x - 760)).toBeLessThanOrEqual(2);
  expect(Math.abs(p.y - 1660)).toBeLessThanOrEqual(2);
  snap = await G(page, "w.decorSnapshot");
  expect([snap[0].x, snap[0].y, snap[0].z]).toEqual([p.x, p.y, p.y]);

  // --- kéo món đồ sang phải 90 px ---
  const grab = await screenOf(page, p.x, p.y - 40);
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(grab.x + 45, grab.y, { steps: 3 });
  await page.mouse.move(grab.x + 90, grab.y, { steps: 3 });
  await page.mouse.up();
  const p2 = await G(page, "dc.placed[0]");
  expect(Math.abs(p2.x - (p.x + 90 / grab.scale)), `kéo 90px phải dời ${Math.round(90 / grab.scale)} đơn vị`).toBeLessThanOrEqual(4);
  expect(Math.abs(p2.y - p.y)).toBeLessThanOrEqual(3);
  await page.screenshot({ path: shot(info, "decorate_edit") });

  // --- giới hạn vùng đặt ---
  expect(await G(page, `(dc.move(${uid}, -500, 99999), [dc.placed[0].x, dc.placed[0].y])`)).toEqual([80, 1800]);
  await G(page, `(dc.move(${uid}, 1500, 1500), b.showDecor())`);

  // --- Xoay (lật ngang) ---
  await bar.locator('[data-edit="flip"]').tap();
  expect(await G(page, "[dc.placed[0].flip, w.decorSnapshot[0].flipped]")).toEqual([true, true]);

  // --- Cất đi: về kho, không mất tiền ---
  await bar.locator('[data-edit="store"]').tap();
  expect(await G(page, "[dc.placed.length, dc.inStock('pot_flower'), w.decorSnapshot.length, s.money, dc.charm]")).toEqual([0, 1, 0, 860_000, 0]);
  await expect(bar.locator('[data-edit="flip"]')).toBeDisabled();
  await expect(bar.locator('[data-edit="store"]')).toBeDisabled();

  // --- Xong: thoát chế độ sắp xếp, đồng hồ chạy lại ---
  await bar.locator('[data-edit="done"]').tap();
  await expect(bar).toBeHidden();
  expect(await G(page, "w.editMode")).toBe(false);
  await expect(page.locator("#controls")).not.toHaveClass(/hidden/);
  await G(page, "w.step(4)");
  expect(await G(page, "s.minuteOfDay")).toBeGreaterThan(before[0]);

  // --- giới hạn: mỗi món 3 cái, trên phố 12 món; sức hút tối đa 25 ---
  await G(page, "st.update({ money: 9_000_000 })");
  expect(await G(page, "[dc.buy('pot_flower'), dc.buy('pot_flower'), dc.buy('pot_flower'), dc.owned('pot_flower')]")).toEqual([true, true, false, 3]);
  const placedN = await G(page, `(() => { let n = 0; for (const id of ["bike_flower", "light_pole", "tree_pot", "lantern_stand", "bench_wood"]) for (let i = 0; i < 3; i++) { dc.buy(id); if (dc.place(id)) n++; } return n; })()`);
  expect(placedN).toBe(12);
  expect(await G(page, "[dc.placed.length, dc.place('pot_flower'), dc.charm, dc.rateMul]")).toEqual([12, null, 25, 1.25]);
  expect(new Set((await G(page, "dc.placed.map((q) => q.uid)")) as number[]).size).toBe(12);
  await G(page, "b.showDecor()");
  expect((await G(page, "w.decorSnapshot")).filter((d: any) => d.shown).length).toBe(12);

  // --- kiểu quầy: mua một lần, đổi qua lại tự do ---
  const m0 = await G(page, "s.money");
  await page.locator('[data-action="decorate"]').tap();
  await panel.locator('[data-style="1"]').tap();
  expect(await G(page, "[dc.style, s.money, w.shownVariants.includes('cart_style_1')]")).toEqual([1, m0 - 120_000, true]);
  await expect(panel.locator('[data-style="1"]')).toContainText("Đang dùng");
  await panel.locator('[data-style="0"]').tap();
  expect(await G(page, "[dc.style, s.money, w.shownVariants.some((v) => v.startsWith('cart_style'))]")).toEqual([0, m0 - 120_000, false]);
  await panel.locator('[data-style="1"]').tap(); // đã có → không mất tiền nữa
  expect(await G(page, "[dc.style, s.money]")).toEqual([1, m0 - 120_000]);
  await expect(panel.locator('[data-decor="charm"]')).toContainText("Sức hút: 25/25");
  await panel.locator('[data-panel="arrange"]').tap();
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("Chạm một món đồ");
  // chạm vào một món trên phố để chọn
  const tgt = await G(page, "dc.placed[0]");
  await G(page, `w.centerOn(${tgt.x}, false)`);
  await page.waitForTimeout(500);   // bảng Trang trí đóng hẳn (0.102.1: máy chạy nhẹ hơn nên tới đây sớm hơn)
  const at = await screenOf(page, tgt.x, tgt.y - 30);
  await page.mouse.click(at.x, at.y);
  expect(await G(page, "w.selectedDecor")).not.toBeNull();
  await page.screenshot({ path: shot(info, "decorate_street") });
  await bar.locator('[data-edit="done"]').tap();

  // --- lưu / tải lại ---
  const saved = await G(page, "(b.saveNow(), JSON.stringify([dc.placed, dc.style, dc.data.styles, dc.data.owned]))");
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; });
  await page.locator('[data-menu="continue"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(600);
  expect(await G(page, "JSON.stringify([dc.placed, dc.style, dc.data.styles, dc.data.owned])")).toBe(saved);
  expect(await G(page, "[w.decorSnapshot.filter((d) => d.shown).length, w.shownVariants.includes('cart_style_1'), w.editMode]")).toEqual([12, true, false]);

  // --- save cũ: chưa có đồ, kiểu quầy ban đầu ---
  await G(page, "g.demo()");
  await page.waitForTimeout(600);
  expect(await G(page, "[dc.placed.length, dc.style, w.decorSnapshot.length, w.shownVariants.some((v) => v.startsWith('cart_style'))]")).toEqual([0, 0, 0, false]);
  expect(errors, errors.join("\n")).toEqual([]);
});
