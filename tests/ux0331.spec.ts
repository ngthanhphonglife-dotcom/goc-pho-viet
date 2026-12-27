import { expect, test, type Page } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.33.1 — Góp ý 07/10: bảng nhiệm vụ thu gọn / mở rộng có nhiệm vụ phụ; tên trên xe theo tên đặt; âm thanh trở lại sau khi thoát đa nhiệm; cụm đèn đặt hợp lý.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, st = g.state, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await page.waitForTimeout(500);
}

test("0.33.1: bảng nhiệm vụ — gọn / nhiệm vụ chính / đủ (thêm nhiệm vụ phụ), nhớ lựa chọn, không che phần khác", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { hud: true });
  await newGame(page);
  const q = page.locator('[data-name="QuestPanel"]'), tog = q.locator('[data-action="quest-toggle"]');
  const box = async () => (await q.boundingBox())!;
  // mặc định: nhiệm vụ chính như trước
  await expect(q).toHaveAttribute("data-mode", "main");
  await expect(q.locator("[data-quest]")).toHaveCount(2);
  await expect(q.locator("[data-daily]")).toHaveCount(0);
  const hMain = (await box()).height;
  const tb = (await tog.boundingBox())!;
  expect(Math.min(tb.width, tb.height), "nút đổi cách hiện đủ lớn để bấm").toBeGreaterThanOrEqual(19);
  // mở đủ: thêm ba nhiệm vụ phụ của hôm nay, có tiến độ
  await tog.tap();
  await expect(q).toHaveAttribute("data-mode", "full");
  await expect(q.locator("[data-daily]")).toHaveCount(3);
  await expect(q.locator(".quest-sub")).toHaveText("Nhiệm vụ phụ hôm nay");
  const daily = await G(page, "s.daily.items.map((d) => [d.id, d.title])");
  await expect(q.locator("[data-daily]").first()).toContainText(daily[0][1]);
  await page.waitForTimeout(300);
  const full = await box(), vp = page.viewportSize()!;
  expect(full.height).toBeGreaterThan(hMain + 50);
  expect(full.x + full.width, "bảng không tràn ngang").toBeLessThanOrEqual(vp.width + 0.5);
  expect(await q.locator(".qrow").evaluateAll((els) => { const p = els[0].parentElement!.parentElement!.getBoundingClientRect(); return els.every((e) => { const r = e.getBoundingClientRect(); return r.top >= p.top - 1 && r.bottom <= p.bottom + 1; }); }), "mọi dòng nằm trong bảng").toBe(true);
  // tiến độ nhiệm vụ phụ cập nhật theo việc bán hàng
  await G(page, "(st.update((d) => { d.daily.items[0].current = d.daily.items[0].target; }), 0)");
  await expect(q.locator("[data-daily]").first()).toHaveClass(/done/);
  await page.screenshot({ path: shot(info, "nhiem_vu_day_du") });
  // thu gọn: chỉ còn một thanh tiêu đề + tiến độ nhiệm vụ chính, trả lại chỗ cho màn hình
  await tog.tap();
  await expect(q).toHaveAttribute("data-mode", "mini");
  await expect(q.locator(".qrow")).toHaveCount(0);
  await expect(q.locator('[data-quest="summary"]')).toHaveText("0/20");
  await page.waitForTimeout(300);
  const mini = await box();
  expect(mini.height, "bảng gọn thấp hơn hẳn").toBeLessThan(hMain * 0.45);
  await page.screenshot({ path: shot(info, "nhiem_vu_gon") });
  // chạm vào tiêu đề cũng đổi được; lựa chọn được nhớ khi tải lại
  await q.locator(".title").tap();
  await expect(q).toHaveAttribute("data-mode", "main");
  await page.waitForTimeout(400);
  expect(Math.abs((await box()).height - hMain)).toBeLessThan(40);
  await tog.tap();
  await tog.tap();
  expect(await page.evaluate(() => localStorage.getItem("gpv.questbox"))).toBe("mini");
  expect(await G(page, "b.ui.questMode")).toBe("mini");
  expect(errors).toEqual([]);
});

test("0.33.1: tên trên thân xe là tên đã đặt; âm thanh trở lại sau khi ứng dụng bị đưa xuống nền; cụm đèn không chắn trước quầy", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, lights: true, traffic: true });
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-name="NewGamePanel"] [data-field="shop"]').fill("Kairo Cafe");
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 60_000 });
  await page.waitForTimeout(500);
  // --- xe ngoài phố viết đúng "KAIRO CAFE", một dòng, vừa thân xe; đổi tên thì chữ đổi theo ---
  const br = await G(page, "[w.brandShown, w.player.home.x]");
  expect([br[0].label, br[0].visible]).toEqual(["KAIRO CAFE", true]);
  expect(br[0].width).toBeLessThanOrEqual(228);
  expect(Math.abs(br[0].x - br[1] - 66)).toBeLessThan(1);
  await G(page, "(w.centerOn(w.player.home.x, false), w.step(0.05), 0)");
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot(info, "ten_xe_theo_ten_dat") });
  expect(await G(page, "(b.achievements.rename({ shop: 'Tiệm Nắng Sớm' }), b.applyLook(), w.brandShown.label)")).toBe("TIỆM NẮNG SỚM");
  expect((await G(page, "w.brandShown")).width, "tên dài chia hai dòng, vẫn vừa thân xe").toBeLessThanOrEqual(228);

  // --- cụm đèn: vạch người đi bộ chỉ có một cụm ở phía không có quầy; ngã ba mỗi trụ đứng ngay vạch dừng của hướng nó điều khiển ---
  const lay = await G(page, "[g.CROSSING.pole, w.player.home.x, g.CROSSING.x1, w.signals.state.poles.map((p) => [p.x, p.y]), g.JUNCTION]");
  expect(lay[0], "cụm đèn nằm bên phải vạch qua đường, cách xa quầy").toBeGreaterThan(lay[2] + 40);
  expect(lay[0] - lay[1]).toBeGreaterThan(350);
  expect(lay[3]).toEqual([[lay[4].stopNear - 4, 1818], [lay[4].stopFar + 4, 1818], [lay[4].x0 - 26, lay[4].sideStop + 6]]);

  // --- âm thanh: bị tạm ngưng khi xuống nền → quay lại là kêu tiếp; AudioContext bị đóng hẳn → lần chạm kế tiếp tạo lại ---
  await page.locator("#world").click({ position: { x: 30, y: 400 }, force: true });
  await page.waitForFunction(() => (window as any).__gpv.sfx?.context?.state === "running", null, { timeout: 15_000 });
  const a = await page.evaluate(async () => { const g = (window as any).__gpv, sfx = g.sfx, ctx = sfx.context; await ctx.suspend(); const before = ctx.state, w0 = sfx.wakes; document.dispatchEvent(new Event("visibilitychange")); await new Promise((r) => setTimeout(r, 400)); return [before, ctx.state, sfx.wakes - w0, sfx.rebuilds]; });
  expect(a).toEqual(["suspended", "running", 1, 0]);
  const c = await page.evaluate(async () => { const g = (window as any).__gpv, sfx = g.sfx, old = sfx.context; await old.close(); const st0 = old.state; window.dispatchEvent(new Event("pageshow")); const afterShow = sfx.context === old; document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); await new Promise((r) => setTimeout(r, 600)); const now = sfx.context; sfx.play("tap"); await new Promise((r) => setTimeout(r, 900)); return [st0, afterShow, now !== old, now.state, sfx.rebuilds, g.music.state.running, (sfx.log.slice(-8).includes("tap") ? "tap" : sfx.log[sfx.log.length - 1])]; });
  expect(c).toEqual(["closed", true, true, "running", 1, true, "tap"]);
  expect(errors).toEqual([]);
});

test("0.33.1: Cài đặt chỉ còn phần cơ bản — âm nhạc, hiệu ứng, âm môi trường, rung, ngôn ngữ và các nút; nút không bị cắt", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { hud: true, basicSettings: true } as any);
  await newGame(page);
  await page.locator('[data-name="SettingsButton"]').tap();
  const body = page.locator(".modal-body[data-basic]");
  await expect(body).toBeVisible();
  await page.waitForTimeout(450);   // bảng mở xong (đang phóng ra thì nút đo được nhỏ hơn thật)
  const seen = await body.evaluate((b) => [...b.querySelectorAll(".set-label")].filter((e) => (e as HTMLElement).offsetParent).map((e) => e.textContent));
  expect(seen).toEqual(["Âm nhạc", "Hiệu ứng", "Âm môi trường", "Rung", "Tiết kiệm pin", "Ngôn ngữ"]);
  for (const hidden of ["[data-hud]", "[data-quality]", "[data-fps]", '[data-setting="contrast"]', '[data-panel="benchmark"]', "[data-text]"]) await expect(body.locator(hidden).first()).toBeHidden();
  await expect(body.locator("[data-lang]")).toHaveCount(2);
  const vp = page.viewportSize()!, mb = (await body.boundingBox())!;
  for (const p of ["save-now", "replay-tutorial", "to-menu", "close"]) {
    const bb = (await body.locator(`[data-panel="${p}"]`).boundingBox())!;
    expect(bb.x, p).toBeGreaterThanOrEqual(mb.x - 0.5);
    expect(bb.x + bb.width, `${p}: không tràn khỏi bảng`).toBeLessThanOrEqual(mb.x + mb.width + 0.5);
    expect(bb.y + bb.height, `${p}: thấy được mà không phải cuộn`).toBeLessThanOrEqual(vp.height);
    expect(bb.height).toBeGreaterThanOrEqual(40);
  }
  expect(await body.evaluate((b) => b.scrollHeight - b.clientHeight), "không cần cuộn").toBeLessThanOrEqual(1);
  await page.screenshot({ path: shot(info, "cai_dat_gon") });
  await body.locator('[data-panel="close"]').tap();
  await expect(body).toBeHidden();
  expect(errors).toEqual([]);
});
