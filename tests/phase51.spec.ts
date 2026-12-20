import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 51 — Quán có bàn ghế: khách nhận ly xong ngồi lại, gọi thêm, mang ra bàn / pha cho bàn, bàn bẩn phải dọn.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, cs = w.customers, biz = b.biz, P = b.brewPanel, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m;
  const step = (n = 5) => { for (let i = 0; i < n; i++) w.step(0.1); };
  const cu = () => cs.seated[0];
  const ask = (r) => { const c = cu(); c.more = r; c.recipe = r; c.mood = null; c.moodT = 0; c.asked = true; c.max = c.patience = 28; cs.refresh(c.uid); return c.uid; };
  return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 51: quán có bàn ghế — ngồi lại, gọi thêm, mang ra bàn, pha cho bàn, dọn bàn", async ({ page }, info) => {
  test.setTimeout(600_000);
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, ...({ seats: true, dream: true } as object) });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(cs.autoSpawn = false, cs.clear(), t.set(1, H(9)), 0)");
  const panel = page.locator('[data-name="Orders"]');

  // --- chỗ ngồi theo bàn ghế đã có: 2 ghế quanh bàn đỏ; nâng cấp thêm bàn; quán có mặt bằng thêm 4 ghế ---
  expect(await G(page, "b.seatList().length")).toBe(2);
  expect(await G(page, "(st.update((d) => { d.upgrades = { ...(d.upgrades ?? {}), seats: 1 }; }), b.seatList().length)")).toBe(4);
  expect(await G(page, "(st.update((d) => { d.upgrades = { ...(d.upgrades ?? {}), seats: 3 }; }), b.seatList().length)")).toBe(6);
  expect(await G(page, "(st.update((d) => { d.dream = { stage: 'open', opened: 1 }; }), b.seatList().length)")).toBe(10);
  await G(page, "(st.update((d) => { d.upgrades = { ...(d.upgrades ?? {}), seats: 0 }; delete d.dream; }), 0)");

  // --- khách nhận ly xong thì đi tới ghế, ngồi xuống ---
  await G(page, "(cs.sitChance = () => 1, 0)");
  const uid = await G(page, "cs.spawn('casual', 'sua', false, { x: 1720 + cs.dx, y: 1592 }).uid");
  await page.waitForFunction((u) => (window as any).__gpv.world.customers.front?.uid === u, uid);
  await G(page, `(biz.addReady('sua', 3), b.serveReady(${uid}), 0)`);
  await G(page, `(() => { for (let i = 0; i < 400 && cs.seated[0]?.state !== "seated"; i++) w.step(0.1); return 0; })()`);   // tua nhanh: máy test chậm thì khách đi rất lâu
  expect(await G(page, "cs.seated[0]?.state")).toBe("seated");
  const snap = await G(page, `cs.snapshot().find((c) => c.uid === ${uid})`);
  expect([snap.state, snap.seat, snap.anim]).toEqual(["seated", 0, "idle"]);
  expect(await G(page, "[cs.queue.length, cs.freeSeat(), s.today.tables.sat]")).toEqual([0, 1, 1]);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: shot(info, "khach_ngoi_ban") });

  // --- gọi thêm: chưa có ly trên khay thì chưa mang ra được; có ly thì mang ra bàn ---
  await G(page, "ask('den')");
  await G(page, "(b.ordersPanel.show(), 0)");
  const row = panel.locator('[data-seat="0"]');
  await expect(row).toContainText("Gọi thêm: Cà phê đen");
  await expect(row.locator('[data-table="serve"]')).toBeDisabled();
  await expect(panel.locator('[data-seat="1"]')).toContainText("Trống");
  await page.screenshot({ path: shot(info, "goi_them") });
  const m0 = await G(page, "s.money");
  await G(page, "(biz.addReady('den', 3), b.ordersPanel.render(), 0)");
  await row.locator('[data-table="serve"]').tap();
  await expect(page.locator(".toast")).toContainText("Mang ra bàn: +25.000đ");
  expect(await G(page, `[s.money - ${m0} >= 25000, cu().more, s.today.tables.served, biz.ready.length]`)).toEqual([true, null, 1, 0]);
  await expect(row).toContainText("Khách đang ngồi uống");

  // --- pha ngay cho bàn: khách nói "Cho thêm một ly … nha!" ---
  await G(page, "(ask('sua'), b.ordersPanel.render(), 0)");
  await row.locator('[data-table="brew"]').tap();
  const brew = page.locator('[data-name="Brew"]');
  await expect(brew.locator(".bs-bubble")).toContainText("Cho thêm một ly cà phê sữa nha!");
  await expect(brew.locator(".bs-who")).toContainText("Khách ngồi bàn");
  await page.waitForTimeout(400);
  await G(page, "(P.hit(), P.hit(), P.hit(), P.hit(), 0)");
  await expect(panel).toBeVisible({ timeout: 10_000 });
  expect(await G(page, "[cu().more, s.today.tables.served]")).toEqual([null, 2]);

  // --- khách đứng dậy ra về: bàn còn ly bẩn, khách mới ngại; dọn bàn ---
  await G(page, "(b.ordersPanel.close(), cu().sitT = 0.05, step(3), 0)");
  expect(await G(page, "[cs.seated.length, [...cs.dirty], cs.freeSeat()]")).toEqual([0, [0], 1]);
  expect(await G(page, "Math.round(cs.patienceMul() / b.upgrades.patienceMul * 100)")).toBe(90);
  await G(page, "(b.ordersPanel.show(), 0)");
  await expect(row).toContainText("Còn ly bẩn");
  await page.screenshot({ path: shot(info, "ban_ban") });
  await row.locator('[data-table="clean"]').tap();
  await expect(page.locator(".toast")).toContainText("Đã dọn bàn");
  expect(await G(page, "[[...cs.dirty], s.today.tables.cleaned, Math.round(cs.patienceMul() / b.upgrades.patienceMul * 100)]")).toEqual([[], 1, 100]);
  await expect(row).toContainText("Trống");
  await panel.locator('[data-panel="close"]').tap();

  // --- gọi thêm mà chờ lâu quá thì bỏ về (không mất uy tín), bàn bẩn; hết ghế sạch thì khách không ngồi ---
  const uid2 = await G(page, "cs.spawn('casual', 'den', false, { x: 1720 + cs.dx, y: 1592 }).uid");
  await page.waitForFunction((u) => (window as any).__gpv.world.customers.front?.uid === u, uid2);
  await G(page, `(biz.addReady('den', 3), b.serveReady(${uid2}), 0)`);
  await G(page, `(() => { for (let i = 0; i < 400 && cs.seated[0]?.state !== "seated"; i++) w.step(0.1); return 0; })()`);   // tua nhanh: máy test chậm thì khách đi rất lâu
  expect(await G(page, "cs.seated[0]?.state")).toBe("seated");
  const rep0 = await G(page, "s.reputation");
  await G(page, "(ask('tratac'), cu().patience = 0.05, step(3), 0)");
  expect(await G(page, `[cs.seated.length, cs.dirty.size, s.reputation - ${rep0}]`)).toEqual([0, 1, 0]);
  await G(page, "(cs.dirty.add(1), 0)");
  expect(await G(page, "cs.freeSeat()")).toBe(-1);
  const uid3 = await G(page, "cs.spawn('casual', 'den', false, { x: 1720 + cs.dx, y: 1592 }).uid");
  await page.waitForFunction((u) => (window as any).__gpv.world.customers.front?.uid === u, uid3);
  await G(page, `(biz.addReady('den', 3), b.serveReady(${uid3}), 0)`);
  expect(await G(page, `cs.list.find((c) => c.uid === ${uid3}).state`)).toBe("leaving");

  // --- tổng kết ngày có dòng bàn ghế; sang ngày mới bàn đã dọn ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(cs.clear(), cs.dirty.add(0), t.set(1, 23 * 60 + 58), w.step(4))");
  await expect(sum).toBeVisible();
  await expect(sum.locator('[data-sum="tables"]')).toContainText("Khách ngồi lại: 2 · mang ra bàn 2 ly · dọn 1 bàn");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "cs.dirty.size")).toBe(0);
  expect(errors, errors.join("\n")).toEqual([]);
});
