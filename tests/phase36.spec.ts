import { expect, test, type Page } from "@playwright/test";
import { boot, inRoom, type Safe } from "./helpers";

// PHASE 36 — Cơ quan, đơn vị: ngân hàng, điện lực, quản lý thị trường, trường học — trụ sở, giờ làm, việc cần tới đó.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, P = b.papers, up = b.upgrades, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

test("Phase 36: ngân hàng, điện lực, quản lý thị trường, trường học — giờ làm, giấy tờ, tiết kiệm, tiền điện, ủng hộ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { law: true, forces: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  const off = page.locator('[data-name="Offices"]');

  // --- giờ làm: ngân hàng mở cả sáng Thứ Bảy (Ngày 6), các nơi khác nghỉ cuối tuần ---
  const open = (day: number, h: number, m = 0) => G(page, `["nganhang", "dienluc", "qltt", "truong"].map((id) => P.isOpen(id, ${day}, H(${h}, ${m})))`);
  expect(await open(1, 7, 45)).toEqual([false, true, false, true]);
  expect(await open(1, 9)).toEqual([true, true, true, true]);
  expect(await open(1, 12, 30)).toEqual([true, false, false, false]);
  expect(await open(6, 9)).toEqual([true, false, false, false]);
  expect(await open(6, 12)).toEqual([false, false, false, false]);
  expect(await open(7, 9)).toEqual([false, false, false, false]);

  // --- bảng cơ quan: 8 nơi, phần "các đơn vị khác" có trụ sở ---
  await G(page, "(t.set(1, H(9)), st.update({ money: 2_000_000 }), b.officesPanel.show())");
  await expect(off.locator(".of-card")).toHaveCount(8);
  await expect(off.locator('[data-office="others"]')).toBeVisible();

  // --- ngân hàng: chưa mở tài khoản thì chưa gửi được; mở tài khoản → khách ghé đông hơn 3% ---
  await expect(off.locator('[data-apply^="deposit"]')).toHaveCount(0);   // Phase 103: gửi, rút ở quầy trong ngân hàng
  await G(page, "(b.officesPanel.close(), b.enterRoom('nganhang'))");
  await expect(page.locator('[data-name="Inside"] [data-task="deposit100000"]')).toBeDisabled();
  await G(page, "b.closeRoom()");
  const m0 = await G(page, "s.money");
  const trust0 = await G(page, "P.trustMul");
  await inRoom(page, "nganhang", "account");
  expect(await G(page, "[P.status('account'), s.money]")).toEqual(["valid", m0]);
  expect(await G(page, "Math.round(P.trustMul / " + trust0 + " * 1000)")).toBe(1030);
  await inRoom(page, "nganhang", "deposit500000");
  expect(await G(page, "[P.savings, s.money]")).toEqual([500_000, m0 - 500_000]);
  await page.screenshot({ path: shot(info, "co_quan_ngan_hang") });

  // --- quản lý thị trường: đăng ký niêm yết giá (miễn phí, 30 ngày) → kiểm tra thì được ghi nhận tốt, +2 uy tín, không phải giải trình ---
  await G(page, "b.officesPanel.show()");
  await off.locator('[data-apply="price"]').tap();
  expect(await G(page, "[P.status('price'), P.doc('price').until]")).toEqual(["valid", 30]);
  await G(page, "b.officesPanel.close()");
  const rep0 = await G(page, "s.reputation");
  expect(await G(page, "[b.marketCheck(0.99), s.reputation, !!b.events.pending]")).toEqual(["player", rep0 + 2, false]);

  // --- điện lực: hợp đồng mua điện (200k, chờ 1 ngày); máy pha chạy điện cần cả phòng cháy và hợp đồng điện ---
  await inRoom(page, "ubnd", "power");
  expect(await G(page, "P.status('power')")).toBe("pending");
  expect(await G(page, "(st.update((d) => { d.papers.docs.fire = { issued: 1 }; d.papers.docs.biz = { issued: 1 }; }), P.upgradeNeeds('machine', 2))")).toBe("Cần Hợp đồng mua điện (Điện lực)");

  // --- trường học: ủng hộ quỹ khuyến học mỗi tuần một lần, +2 uy tín ---
  const r1 = await G(page, "s.reputation");
  await G(page, "b.officesPanel.show()");
  await off.locator('[data-apply="donate"]').tap();
  expect(await G(page, "[s.reputation, P.data.donatedWeek, P.donateBlocked()]")).toEqual([r1 + 2, 0, "Tuần này đã ủng hộ rồi"]);
  await expect(off.locator('[data-apply="donate"]')).toBeDisabled();

  // --- sang tuần mới (Ngày 8): có hợp đồng điện và máy pha mức 2 → tự trả tiền điện; tiền gửi có lãi; được ủng hộ lại ---
  await G(page, "(b.officesPanel.close(), st.update((d) => { d.upgrades = { ...(d.upgrades ?? {}), machine: 2 }; }), P.onNewDay(2))");
  const m1 = await G(page, "s.money");
  const notes: string[] = await G(page, "(t.set(8, H(6)), P.onNewDay(8))");
  expect(notes.join("|")).toContain("Tiền điện tuần trước: 35.000đ");
  expect(notes.join("|")).toContain("Tiền lãi tiết kiệm tuần này: +2.500đ");
  expect(await G(page, "[s.money, P.savings, P.data.powerPaid, P.data.interest]")).toEqual([m1 - 35_000, 502_500, 35_000, 2_500]);
  await G(page, "t.set(8, H(9))");
  expect(await G(page, "P.donateBlocked()")).toBeNull();

  // --- rút tiền gửi khi ngân hàng mở ---
  await inRoom(page, "nganhang", "withdraw");
  expect(await G(page, "[P.savings, s.money]")).toEqual([0, m1 - 35_000 + 502_500]);

  // --- trên phố: có trụ sở ngân hàng và đội quản lý thị trường để chạm vào ---
  expect(await G(page, "['nganhang', 'qltt'].map((id) => w.meta.hotspots.find((h) => h.id === id)?.action)")).toEqual(["offices", "offices"]);
  expect(errors).toEqual([]);
});
