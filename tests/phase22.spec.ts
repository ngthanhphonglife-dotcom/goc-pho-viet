import { expect, test, type Page } from "@playwright/test";
import { boot, screen, type Safe } from "./helpers";

// PHASE 22 — Lưu game nâng cao: 3 ô lưu + ảnh thu nhỏ, tải game, xuất / nhập file, sao lưu theo ngày, xoá dữ liệu.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, S = g.saves, P = b.savesPanel, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const shot = (info: any, n: string) => `docs/screens/${n}_${info.project.name.replace(/[^\w]+/g, "_")}.png`;
const idle = (page: Page) => page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 15_000 });

async function toMenu(page: Page) {
  await page.locator('[data-action="settings"]').tap();
  await page.waitForTimeout(350);
  await page.locator('[data-panel="to-menu"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "menu");
  await idle(page);
  await page.waitForTimeout(300);
}
async function openSaves(page: Page) {
  await page.locator('[data-menu="saves"]').tap();
  await expect(page.locator('[data-name="Saves"]')).toBeVisible();
  await page.waitForTimeout(350);
}
async function waitGame(page: Page) {
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await idle(page);
  await page.waitForTimeout(400);
}

test("Phase 22: ba ô lưu, ảnh thu nhỏ, tải game, lưu tay, sao lưu theo ngày", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  const panel = page.locator('[data-name="Saves"]');

  // --- chưa có gì: 3 ô trống ---
  await expect(page.locator('[data-menu="saves"]')).toBeVisible();
  expect(await G(page, "[S.slot, S.list().map((x) => x.status)]")).toEqual([1, ["empty", "empty", "empty"]]);
  await openSaves(page);
  await expect(panel.locator(".sv-slot")).toHaveCount(3);
  await expect(panel.locator(".sv-slot.empty")).toHaveCount(3);
  await expect(panel.locator("[data-new]")).toHaveCount(3);
  await page.screenshot({ path: shot(info, "saves_trong") });

  // --- ván mới ở ô 2 ---
  await panel.locator('[data-new="2"]').tap();
  await page.waitForTimeout(350);
  await page.locator('[data-panel="start"]').tap();
  await waitGame(page);
  expect(await G(page, "[S.slot, S.hasSave(2), S.hasSave(1), localStorage.getItem('gpv.save'), !!localStorage.getItem('gpv.save.2')]")).toEqual([2, true, false, null, true]);
  // ảnh thu nhỏ được chụp ngay khi bắt đầu
  const thumb: string = await G(page, "S.info(2).thumb ?? ''");
  expect(thumb.startsWith("data:image/jpeg")).toBe(true);
  expect(thumb.length).toBeGreaterThan(1500);

  // --- lưu tay trong Cài đặt ---
  await G(page, "st.update({ money: 1_234_000, reputation: 12 })");
  await page.locator('[data-action="settings"]').tap();
  const save = page.locator('[data-panel="save-now"]');
  await expect(save).toBeVisible();
  await page.waitForTimeout(350);
  await save.tap();
  await expect(page.locator(".toast")).toContainText("Đã lưu vào ô 2");
  expect(await G(page, "[S.info(2).money, S.info(2).reputation]")).toEqual([1_234_000, 12]);
  await page.locator('[data-name="SettingsPanel"] [data-panel="close"]').tap();
  await page.waitForTimeout(350);

  // --- sang ngày mới: tự giữ bản sao lưu; chỉ giữ 3 ngày gần nhất ---
  for (const d of [2, 3, 4, 5]) await G(page, `(st.update({ money: 1_000_000 + ${d} * 1000 }), t.set(${d - 1}, H(12)), t.startNewDay(), 0)`);
  await page.waitForTimeout(1200);
  await idle(page);
  expect(await G(page, "S.dailies(2).map((x) => [x.day, x.money])")).toEqual([[5, 1_005_000], [4, 1_004_000], [3, 1_003_000]]);
  expect(await G(page, "S.dailies(1)")).toEqual([]);

  // --- về Menu: nút Tiếp tục ghi rõ ô; bảng có ảnh, thông tin, nhãn "Đang chơi" ---
  await G(page, "st.update({ money: 2_500_000 })");
  await toMenu(page);
  await expect(page.locator('[data-menu="continue"]')).toContainText("Ô 2 · Ngày 5 · 2.500.000đ");
  await openSaves(page);
  const s2 = panel.locator('.sv-slot[data-slot="2"]');
  await expect(s2).toHaveClass(/active/);
  await expect(s2).toContainText("Đang chơi");
  await expect(s2).toContainText("Ngày 5 · 2.500.000đ");
  await expect(s2).toContainText("Lưu lúc");
  expect(await s2.locator(".sv-thumb img").evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth === 150 && e.naturalHeight === 200)).toBe(true);
  await expect(s2.locator('[data-backups="2"]')).toHaveText(/Sao lưu \(3\)/);
  // bảng nằm gọn trong màn hình, không tràn ngang
  const vp = page.viewportSize()!;
  const card = (await panel.locator(".card").boundingBox())!;
  expect(card.y).toBeGreaterThanOrEqual(-0.5);
  expect(card.y + card.height).toBeLessThanOrEqual(vp.height + 0.5);
  for (const c of await panel.locator(".sv-slot").all()) { const bb = (await c.boundingBox())!; expect(bb.x).toBeGreaterThanOrEqual(card.x - 0.5); expect(bb.x + bb.width).toBeLessThanOrEqual(card.x + card.width + 0.5); }
  await page.screenshot({ path: shot(info, "saves_o2") });

  // --- khôi phục bản sao lưu sáng ngày 4 (phải bấm xác nhận) ---
  await s2.locator('[data-backups="2"]').tap();
  await expect(s2.locator(".sv-bk")).toHaveCount(3);
  const restore = s2.locator(".sv-bk").nth(1).locator("[data-restore]");
  await restore.scrollIntoViewIfNeeded();
  await restore.tap();
  expect(await G(page, "S.info(2).day"), "bấm một lần chưa được khôi phục").toBe(5);
  await page.screenshot({ path: shot(info, "saves_khoiphuc") });
  await s2.locator(".sv-bk").nth(1).locator("[data-restore]").tap();
  await expect(panel.locator(".sv-note")).toContainText("Đã khôi phục ô 2 về sáng ngày 4");
  expect(await G(page, "[S.info(2).day, S.info(2).money]")).toEqual([4, 1_004_000]);
  // bản vừa bị thay vẫn còn làm dự phòng
  expect(await G(page, "JSON.parse(localStorage.getItem('gpv.save.2.bak')).state.money")).toBe(2_500_000);

  // --- ván mới ở ô 1, rồi đổi qua lại giữa hai ô ---
  await panel.locator('[data-new="1"]').tap();
  await page.waitForTimeout(350);
  await page.locator('[data-panel="start"]').tap();
  await waitGame(page);
  expect(await G(page, "[S.slot, s.day, s.money]")).toEqual([1, 1, 1_000_000]);
  await toMenu(page);
  await expect(page.locator('[data-menu="continue"]')).toContainText("Ngày 1 · 1.000.000đ");
  await expect(page.locator('[data-menu="continue"]')).not.toContainText("Ô 1");
  await openSaves(page);
  await expect(panel.locator(".sv-slot.ok")).toHaveCount(2);
  await panel.locator('[data-play="2"]').tap();
  await waitGame(page);
  expect(await G(page, "[S.slot, s.day, s.money]")).toEqual([2, 4, 1_004_000]);
  // tự lưu ghi vào đúng ô đang chơi, không đụng ô kia
  await G(page, "(st.update({ money: 777_000 }), b.saveNow())");
  expect(await G(page, "[S.info(2).money, S.info(1).money]")).toEqual([777_000, 1_000_000]);
  expect(await screen(page)).toBe("game");
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 22: xuất / nhập file, file hỏng, xoá một ô, xoá toàn bộ", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  const panel = page.locator('[data-name="Saves"]');
  // chuẩn bị: một ván ở ô 1
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await waitGame(page);
  await G(page, "(st.update({ money: 3_210_000, reputation: 45, day: 9 }), b.saveNow(true))");
  await toMenu(page);
  await openSaves(page);

  // --- xuất file: tải xuống thật, tên và nội dung đúng ---
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 15_000 }), panel.locator('[data-export="1"]').tap()]);
  expect(dl.suggestedFilename()).toBe("goc-pho-viet-o1-ngay9.json");
  const exported = await G(page, "P.lastExport");
  const file = JSON.parse(exported.text);
  expect([file.app, file.state.money, file.state.day, typeof file.check, file.check.length]).toEqual(["goc-pho-viet", 3_210_000, 9, "string", 8]);
  await expect(panel.locator(".sv-note")).toContainText("Đã xuất ô 1 ra file goc-pho-viet-o1-ngay9.json");

  // --- nhập file vào ô 3 (ô trống) bằng nút chọn file ---
  await G(page, "P.importSlot = 3");   // (nút "Nhập file" của ô 3 mở hộp chọn file của máy; test đưa file thẳng vào ô nhập)
  await panel.locator('input[type="file"]').setInputFiles({ name: "save.json", mimeType: "application/json", buffer: Buffer.from(exported.text) });
  await expect(panel.locator(".sv-note")).toContainText("Đã nhập file vào ô 3 (ngày 9)");
  expect(await G(page, "[S.info(3).status, S.info(3).money, S.info(3).day]")).toEqual(["ok", 3_210_000, 9]);
  await page.screenshot({ path: shot(info, "saves_nhap") });

  // --- file hỏng / sai loại: báo lỗi rõ, không ghi gì ---
  const bad = async (text: string) => { await G(page, `P.importText(${JSON.stringify(text)}, 2)`); return (await panel.locator(".sv-note").innerText()).trim(); };
  expect(await bad("đây không phải json")).toContain("không đọc được");
  expect(await bad(JSON.stringify({ hello: 1 }))).toContain("không phải file lưu của Góc Phố Việt");
  expect(await bad(JSON.stringify({ ...file, state: { ...file.state, money: 999_999_999 } }))).toContain("không khớp mã kiểm tra");
  expect(await bad(JSON.stringify({ ...file, state: { day: 1 } }))).toContain("thiếu dữ liệu");
  expect(await bad(JSON.stringify({ ...file, version: 99 }))).toContain("bản game mới hơn");
  await expect(panel.locator(".sv-note")).toHaveClass(/bad/);
  expect(await G(page, "S.info(2).status")).toBe("empty");

  // --- nhập đè lên ô đang có ván: phải xác nhận; bản cũ thành dự phòng ---
  await G(page, "(S.slot = 3, b.state.replace(S.load(3).file.state), 0)");
  const other = JSON.parse(exported.text);
  other.state.money = 50_000;
  other.check = await G(page, `g.checksum(${JSON.stringify(JSON.stringify(other.state))})`);
  await G(page, `P.importText(${JSON.stringify(JSON.stringify(other))}, 3)`);
  expect(await G(page, "[S.info(3).money, JSON.parse(localStorage.getItem('gpv.save.3.bak')).state.money]")).toEqual([50_000, 3_210_000]);
  await G(page, "(S.slot = 1, 0)");

  // --- xoá một ô: bấm hai lần ---
  await G(page, "P.render()");
  const del = panel.locator('[data-delete="3"]');
  await del.scrollIntoViewIfNeeded();
  await del.tap();
  expect(await G(page, "S.info(3).status"), "bấm một lần chưa được xoá").toBe("ok");
  await expect(panel.locator('[data-delete="3"]')).toHaveText(/Bấm lần nữa để xoá/);
  await panel.locator('[data-delete="3"]').tap();
  await expect(panel.locator(".sv-note")).toContainText("Đã xoá ô 3");
  expect(await G(page, "[S.info(3).status, localStorage.getItem('gpv.save.3'), localStorage.getItem('gpv.save.3.bak')]")).toEqual(["empty", null, null]);
  expect(await G(page, "S.info(1).status")).toBe("ok");

  // --- ô bị hỏng: hiện "Lỗi", xoá hoặc nhập file được ---
  await G(page, "(localStorage.setItem('gpv.save.2', '{hỏng'), P.render(), 0)");
  await expect(panel.locator('.sv-slot[data-slot="2"]')).toHaveClass(/corrupt/);
  await expect(panel.locator('.sv-slot[data-slot="2"]')).toContainText("bị lỗi");
  await expect(panel.locator('.sv-slot[data-slot="2"] [data-play]')).toHaveCount(0);

  // --- xoá toàn bộ: bấm hai lần; Cài đặt vẫn giữ ---
  await G(page, "b.settings.set({ music: 35 })");
  const wipe = panel.locator('[data-panel="wipe"]');
  await wipe.scrollIntoViewIfNeeded();
  await wipe.tap();
  expect(await G(page, "S.info(1).status")).toBe("ok");
  await panel.locator('[data-panel="wipe"]').tap();
  await expect(panel.locator(".sv-note")).toContainText("Đã xoá toàn bộ");
  expect(await G(page, "[S.list().map((x) => x.status), S.slot, Object.keys(localStorage).filter((k) => k.startsWith('gpv.save') || k.startsWith('gpv.meta') || k.startsWith('gpv.daily')), b.settings.value.music]"))
    .toEqual([["empty", "empty", "empty"], 1, [], 35]);
  await page.waitForTimeout(350);
  await panel.locator(".btn.x").tap();
  await expect(page.locator('[data-menu="continue"]')).toBeDisabled();
  expect(errors, errors.join("\n")).toEqual([]);
});

test("Phase 22: save của bản cũ (chỉ có gpv.save) vẫn mở được ở ô 1; lưu hỏng thì báo", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe);
  // save kiểu cũ: không có ô, không có ảnh
  await page.evaluate(() => localStorage.setItem("gpv.save", JSON.stringify({ version: 1, savedAt: "2026-09-01T02:00:00.000Z",
    state: { day: 12, minuteOfDay: 600, money: 456_000, reputation: 20, weather: { label: "Nắng nhẹ", temperatureC: 28, icon: "sun" }, quests: [] } })));
  await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
  await page.reload();
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  errors.length = 0;
  await page.evaluate(() => { const g = (window as any).__gpv; g.world.customers.autoSpawn = false; g.world.lifeEnabled = false; g.world.life.crowdEnabled = false; g.world.traffic.enabled = false; g.world.patrol.enabled = false; });
  await expect(page.locator('[data-menu="continue"]')).toContainText("Ngày 12 · 456.000đ");
  expect(await G(page, "[S.slot, S.info(1).status, S.info(1).thumb ?? null, S.info(1).day]")).toEqual([1, "ok", null, 12]);
  await openSaves(page);
  await expect(page.locator('.sv-slot[data-slot="1"] .sv-thumb')).toContainText("Chưa có ảnh");
  await page.locator('[data-play="1"]').tap();
  await waitGame(page);
  expect(await G(page, "[s.day, s.money]")).toEqual([12, 456_000]);

  // bộ nhớ đầy / bị chặn: lưu tay báo lỗi rõ; tự lưu chỉ báo một lần
  await page.evaluate(() => { const orig = Storage.prototype.setItem; (window as any).__orig = orig; Storage.prototype.setItem = function (k: string, v: string) { if (k.startsWith("gpv.save")) throw new Error("QuotaExceededError"); return orig.call(this, k, v); }; });
  expect(await G(page, "b.saveNow()")).toBe(false);
  await expect(page.locator(".toast")).toContainText("không tự lưu được");
  await G(page, "(b.ui.toast('x', 100), 0)");
  await page.waitForTimeout(400);
  expect(await G(page, "b.saveNow()")).toBe(false);
  await expect(page.locator(".toast")).not.toContainText("không tự lưu được");
  await G(page, "(b.saveManually(), 0)");
  await expect(page.locator(".toast")).toContainText("Không lưu được");
  await page.evaluate(() => { Storage.prototype.setItem = (window as any).__orig; });
  expect(await G(page, "b.saveNow()")).toBe(true);
  expect(errors.filter((e) => !e.includes("[Save]")), errors.join("\n")).toEqual([]);
});
