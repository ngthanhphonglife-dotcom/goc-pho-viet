import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 45 — Khách quen nói "như mọi khi": ghé 3 lần thành khách quen, chọn món ruột (đúng / sai), Sổ tay khách quen, thân hơn thì boa thêm, dẫn bạn tới.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, R = b.regulars, biz = b.biz, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const come = (id, usual) => { const d = { thu: ["cn2", "casual", "sua"], tai: ["kh_ship1", "shipper", "den"] }[id]; return cs.spawn(d[1], d[2], false, { look: d[0], reg: id, usual, x: 1720 + cs.dx, y: 1592 }).uid; };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 45: khách quen — thành khách quen, như mọi khi, sổ tay, thân hơn, dẫn bạn", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(8)), 0)");
  const panel = page.locator('[data-name="Orders"]');
  const front = (uid: number) => page.waitForFunction((u) => (window as any).__gpv.world.customers.front?.uid === u, uid);

  // --- ghé 3 lần (gọi món rõ ràng) thì thành khách quen ---
  for (let i = 1; i <= 3; i++) {
    const uid = await G(page, "come('thu', false)");
    await front(uid);
    await G(page, "(biz.addReady('sua', 2), b.ordersPanel.show(), 0)");
    const row = panel.locator(`[data-order="${uid}"]`);
    await expect(row).toContainText("Chị Thu");
    await expect(row).toContainText("Cà phê sữa");
    await expect(row.locator('[data-reg="thu"]')).toContainText(i === 1 ? "Mới ghé" : "Mới ghé");
    await row.locator('[data-serve="ready"]').tap();
    await page.waitForFunction((u) => !(window as any).__gpv.world.customers.queue.some((c: any) => c.uid === u), uid);
    await G(page, "(b.ordersPanel.close(), 0)");
  }
  await expect(page.locator(".toast")).toContainText("Chị Thu giờ là khách quen");
  expect(await G(page, "[R.known('thu'), R.get('thu').visits, R.get('thu').bond]")).toEqual([true, 3, 0]);

  // --- lần sau chỉ nói "Như mọi khi nha!": món ẩn, không giao ly sẵn được, phải chọn món ---
  let uid = await G(page, "come('thu', true)");
  await front(uid);
  await G(page, "(biz.addReady('sua', 2), b.ordersPanel.show(), 0)");
  let row = panel.locator(`[data-order="${uid}"]`);
  await expect(row).toContainText("Như mọi khi nha!");
  await expect(row.locator(".ord-drink")).not.toContainText("Cà phê sữa");
  await expect(row.locator(".ord-price")).toHaveCount(0);
  await expect(row.locator('[data-serve="ready"]')).toHaveCount(0);
  await expect(row.locator('[data-guess="den"]')).toBeVisible();
  await page.screenshot({ path: shot(info, "nhu_moi_khi") });
  // giở sổ tay
  await row.locator('[data-serve="notebook"]').tap();
  const book = page.locator('[data-name="Regulars"]');
  await expect(book.locator('[data-regular="thu"]')).toContainText("Món ruột: Cà phê sữa");
  await expect(book.locator('[data-regular="thu"]')).toContainText("Khách quen");
  await expect(book.locator('[data-regular="luc"]')).toContainText("Chị Thu sẽ dẫn một người bạn tới");
  await page.screenshot({ path: shot(info, "so_tay_khach_quen") });
  await book.locator('[data-panel="close"]').tap();
  // chọn sai: khách nhắc lại món, mất chút thân thiết
  await row.locator('[data-guess="den"]').tap();
  await expect(page.locator(".toast")).toContainText("Không phải đâu, mình hay uống cà phê sữa mà!");
  expect(await G(page, "[cs.front.guessed, cs.front.right, R.get('thu').wrong, R.get('thu').bond]")).toEqual([true, false, 1, 0]);
  await expect(row.locator(".ord-drink")).toContainText("Cà phê sữa");
  await row.locator('[data-serve="ready"]').tap();
  await page.waitForFunction((u) => !(window as any).__gpv.world.customers.queue.some((c: any) => c.uid === u), uid);
  expect(await G(page, "R.get('thu').bond")).toBe(0);   // nhầm món thì phục vụ xong cũng không thân thêm

  // --- chọn đúng: thân hơn; pha tại quầy thì khách nói "Như mọi khi nha!" ---
  uid = await G(page, "come('thu', true)");
  await front(uid);
  row = panel.locator(`[data-order="${uid}"]`);
  await expect(row.locator('[data-guess="sua"]')).toBeVisible();
  await row.locator('[data-guess="sua"]').tap();
  await expect(page.locator(".toast")).toContainText("Đúng rồi! Chị Thu cười tít mắt");
  expect(await G(page, "[R.get('thu').right, R.get('thu').bond]")).toEqual([1, 8]);
  await row.locator('[data-serve="brew"]').tap();
  const brew = page.locator('[data-name="Brew"]');
  await expect(brew.locator(".bs-bubble")).toContainText("Như mọi khi nha!");
  await expect(brew.locator(".bs-who")).toContainText("Chị Thu");
  await page.waitForTimeout(600);
  await brew.locator('[data-panel="cancel"]').tap();
  await page.waitForTimeout(600);
  await G(page, "(biz.addReady('sua', 3), b.ordersPanel.show(), 0)");
  await panel.locator(`[data-order="${uid}"] [data-serve="ready"]`).tap();
  await page.waitForFunction((u) => !(window as any).__gpv.world.customers.queue.some((c: any) => c.uid === u), uid);
  expect(await G(page, "R.get('thu').bond")).toBe(14);   // +8 nhớ đúng, +4 phục vụ, +2 ly hoàn hảo

  // --- đủ mốc "Thân": boa nhiều hơn, quán đông hơn chút ---
  await G(page, "(st.update((d) => { d.regulars.thu.bond = 18; }), 0)");
  uid = await G(page, "come('thu', true)");
  await front(uid);
  await G(page, `(b.guessUsual(${uid}, 'sua'), biz.addReady('sua', 3), b.serveReady(${uid}), 0)`);
  await expect(page.locator(".toast")).toContainText("Chị Thu giờ thân với quán");
  expect(await G(page, "[R.tier('thu'), R.tipMul('thu'), R.rateMul]")).toEqual(["close", 1.25, 1.02]);

  // --- đủ thân thì dẫn bạn tới: Anh Lực (bánh mì ốp la, uy tín Lv.2) thành người quen mới ---
  await G(page, "(st.update((d) => { d.regulars.thu.bond = 46; d.regulars.thu.last = 0; }), 0)");
  uid = await G(page, "come('thu', true)");
  await front(uid);
  await G(page, `(b.guessUsual(${uid}, 'sua'), biz.addReady('sua', 3), b.serveReady(${uid}), 0)`);
  await expect(page.locator(".toast")).toContainText("Chị Thu dẫn Anh Lực tới quán");
  expect(await G(page, "[R.get('thu').brought, R.unlocked('luc'), R.get('luc').met]")).toEqual([true, true, true]);

  // --- chọn khách quen sẽ ghé: chỉ người đã mở, món ruột đang bán, hôm nay chưa ghé ---
  await G(page, "(R.rng = () => 0, 0)");
  const ids = await G(page, "(() => { const out = []; for (let i = 0; i < 8; i++) { const v = cs.pickRegular(); if (!v) break; out.push(v.id + (v.usual ? '*' : '')); } return out; })()");
  expect(ids.sort()).toEqual(["hoa", "thu*", "vy"]);   // Lực chưa có bánh mì ốp la; anh Tài là shipper, uy tín Lv.3 mới ghé; Thu đã quen nên "như mọi khi"
  expect(await G(page, "cs.pickRegular()")).toBe(null);

  // --- khách quen bỏ về vì chờ lâu: bớt thân ---
  const b0 = await G(page, "R.get('thu').bond");
  await G(page, "(R.lost('thu'), 0)");
  expect(await G(page, "R.get('thu').bond")).toBe(b0 - 8);
  // sổ tay hiện số lần nhớ đúng / nhầm
  await G(page, "(b.regularsPanel.show(), 0)");
  await expect(page.locator('[data-name="Regulars"] [data-regular="thu"]')).toContainText("Nhớ đúng 3 lần · nhầm 1 lần");
  await expect(page.locator('[data-name="Regulars"] [data-regular="luc"]')).toContainText("Món ruột: Bánh mì ốp la (quán chưa bán)");
  expect(errors, errors.join("\n")).toEqual([]);
});
