import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// PHASE 41 — Người phụ quán: tuyển người phụ (tính cách, điểm mạnh), xếp ca, trả công theo ca, pha phụ + giao ly, lên tay nghề.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, SF = b.staff, biz = b.biz, cs = w.customers, t = g.time, st = g.state, s = g.state.value; const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
/** Khách tới đứng chờ trước quầy, gọi món `recipe`. */

test("Phase 41: người phụ quán — xếp ca, pha phụ, giao ly, giữ khách, tiền công, lên tay nghề", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(500);
  await G(page, "(st.update((d) => { d.reputation = 40; d.repLevel = 2; d.money = 2_000_000; }), t.set(1, H(7, 30)), 0)");

  // --- mở từ Kế hoạch lớn; bốn người, Mai và chị Hạnh cần uy tín cao hơn ---
  await G(page, "(b.plansPanel.show(), 0)");
  await page.locator('[data-name="Plans"] [data-plan="staff-open"]').tap();
  const panel = page.locator('[data-name="Staff"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator(".staff-card")).toHaveCount(4);
  await expect(panel.locator('[data-staff="hanh"]')).toContainText("Cần uy tín Lv.4");
  await expect(panel.locator('[data-staff="hanh"] [data-shift="sang"]')).toBeDisabled();
  await expect(panel.locator('[data-staff="tu"]')).toContainText("Pha nhanh nhất");
  await expect(panel.locator('[data-staff="ngan"]')).toContainText("Giữ khách");

  // --- xếp ca: Tú, Ngân ca sáng; xe nhỏ nên người thứ ba cùng giờ thì không được ---
  await panel.locator('[data-staff="tu"] [data-shift="sang"]').tap();
  await expect(page.locator(".toast")).toContainText("Tú nhận ca sáng");
  await panel.locator('[data-staff="ngan"] [data-shift="sang"]').tap();
  await G(page, "(st.update((d) => { d.reputation = 120; d.repLevel = 4; }), b.staffPanel.show(), 0)");
  await panel.locator('[data-staff="hanh"] [data-shift="ca"]').tap();
  await expect(page.locator(".toast")).toContainText("cùng lúc chỉ đứng được 2");
  await panel.locator('[data-staff="hanh"] [data-shift="chieu"]').tap();
  expect(await G(page, "[SF.shiftOf('tu'), SF.shiftOf('ngan'), SF.shiftOf('hanh'), SF.shiftOf('mai')]")).toEqual(["sang", "sang", "chieu", "off"]);
  await expect(panel.locator('[data-staff="tu"]')).toHaveClass(/on/);
  await page.screenshot({ path: shot(info, "nguoi_phu_quan") });
  await panel.locator('[data-panel="close"]').tap();

  // --- trong ca sáng: Tú và Ngân đứng cạnh xe; Ngân giữ khách (khách bớt sốt ruột) ---
  await G(page, "(() => { for (let i = 0; i < 4; i++) w.step(0.1); })()");
  const shown = await G(page, "w.staffView.shown.map((x) => x.look).sort()");
  expect(shown).toEqual(["sv1", "sv2"]);
  expect(await G(page, "[cs.drainMul(), SF.onDuty(H(15)).map((d) => d.id), (() => { const m = s.minuteOfDay; return SF.calmMul(H(15)); })()]")).toEqual([0.6, ["hanh"], 1]);

  // --- khách gọi món khay chưa có: người phụ tự pha (theo tay nghề) rồi giao ---
  await G(page, "(SF.rng = () => 0, 0)");
  const m0 = await G(page, "s.money");
  const u = await G(page, `(() => { const c = cs.spawn("casual", "den", false); c.patience = c.max = 999; w.step(0.2); w.step(0.2); return c.uid; })()`);
  const brewing = await G(page, "Object.entries(b.staffRun).filter(([, r]) => r.brewing).map(([id, r]) => [id, r.brewing])");
  expect(brewing.length).toBe(1);
  expect(brewing[0][1]).toBe("den");
  expect(await G(page, "w.staffView.shown.some((x) => x.anim === 'brew')")).toBe(true);
  await page.screenshot({ path: shot(info, "nguoi_phu_pha") });
  await G(page, "(() => { for (let i = 0; i < 1200 && cs.queue.some((c) => c.uid === " + u + "); i++) w.step(0.1); })()");
  expect(await G(page, `[cs.queue.some((c) => c.uid === ${u}), s.today.cups, s.money > ${m0}]`)).toEqual([false, 1, true]);
  const pay = await G(page, "s.today.staffPay");
  expect(Object.keys(pay).sort().length).toBeGreaterThanOrEqual(1);
  for (const [id, v] of Object.entries(pay)) expect(v).toBe(id === "tu" ? 72_000 : 78_000);   // ca nửa ngày = 60% lương

  // --- không pha trùng món người chơi đang pha; khay không có món thì không giao ---
  expect(await G(page, "Object.values(b.staffRun).every((r) => !r.brewing)")).toBe(true);

  // --- lên tay nghề: pha nhanh hơn, ly ngon hơn; báo một lần ---
  const t1 = await G(page, "SF.brewTime('tu')");
  expect(await G(page, "[SF.addXp('tu', 15), SF.level('tu')]")).toEqual([2, 2]);
  expect(await G(page, "SF.brewTime('tu')")).toBeLessThan(t1);
  expect(await G(page, "SF.addXp('tu', 1)")).toBeNull();

  // --- hết ca sáng: Tú, Ngân về; chị Hạnh vào ca chiều ---
  await G(page, "(t.set(1, H(14, 30)), (() => { for (let i = 0; i < 4; i++) w.step(0.1); })(), 0)");
  expect(await G(page, "w.staffView.shown.map((x) => x.look)")).toEqual(["kh_vp2"]);
  expect(await G(page, "cs.drainMul()")).toBe(1);

  // --- tổng kết cuối ngày: dòng tiền công người phụ = tổng công những người có làm ---
  const sum = page.locator('[data-name="DaySummary"]');
  await G(page, "(cs.clear(), t.set(1, 23 * 60 + 57), w.step(4))");
  await expect(sum).toBeVisible();
  const wage = Object.values(pay as Record<string, number>).reduce((a, b) => a + b, 0);
  await expect(sum.locator('[data-sum="wage"]')).toContainText("−" + wage.toLocaleString("en-US").replace(/,/g, ".") + "đ");
  await expect(sum.locator('[data-sum="wage"]')).toContainText("Tiền công người phụ");
  await sum.locator('[data-panel="next"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.state.value.day === 2);
  expect(await G(page, "[s.history[0].wage, SF.shiftOf('tu')]")).toEqual([wage, "sang"]);
  expect(await G(page, "SF.get('tu').xp")).toBeGreaterThanOrEqual(16.5);   // 16 + pha / giao ly hôm nay

  // --- cho nghỉ ---
  await G(page, "(b.setStaffShift('tu', 'off'), 0)");
  expect(await G(page, "SF.shiftOf('tu')")).toBe("off");
  expect(errors, errors.join("\n")).toEqual([]);
});
