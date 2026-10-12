import { expect, test, type Page } from "@playwright/test";
import { boot } from "./helpers";

// Cỡ nút (Nhỏ / Vừa / Lớn) và chơi ngang.

const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, s = g.state.value; return ${fn}; })()`) as Promise<any>;
const shot = (n: string) => `docs/screens/${n}.png`;
// bài này tự đặt cỡ màn hình → chạy một lần (dưới cấu hình iPhone 15) là đủ
test.beforeEach(async ({}, info) => { test.skip(info.project.name !== "iPhone 15 (390x844@3)", "chỉ chạy dưới cấu hình iPhone 15"); });

async function newGame(page: Page) {
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(600);
}

const HUD = ['[data-name="CalendarPanel"], .calendar', ".weather", ".money", ".reputation", ".settings-btn", ".quest", '[data-action="map"]', '[data-action="quests"]', '[data-action="inventory"]', '[data-action="shop"]', ".bottom-nav"];
/** Các khối HUD: nằm trong màn hình và không đè lên nhau. Trả về danh sách lỗi. */
async function hudProblems(page: Page): Promise<string[]> {
  return page.evaluate((sels) => {
    const vw = window.innerWidth, vh = window.innerHeight, out: string[] = [];
    const boxes = sels.map((s) => { const e = document.querySelector<HTMLElement>("#ui " + s.split(",").pop()!.trim()); return e ? { s, r: e.getBoundingClientRect() } : null; }).filter(Boolean) as { s: string; r: DOMRect }[];
    if (boxes.length !== sels.length) out.push("thiếu khối HUD: " + boxes.length + "/" + sels.length);
    for (const { s, r } of boxes) if (r.left < -0.5 || r.top < -0.5 || r.right > vw + 0.5 || r.bottom > vh + 0.5) out.push(`${s} tràn màn hình`);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].r, b = boxes[j].r;
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(`${boxes[i].s} đè ${boxes[j].s}`);
    }
    return out;
  }, HUD);
}
async function cardFits(page: Page, name: string) {
  const vp = page.viewportSize()!;
  const card = (await page.locator(`[data-name="${name}"] .card`).boundingBox())!;
  expect(card.y, `${name}: bảng tràn phía trên`).toBeGreaterThanOrEqual(-0.5);
  expect(card.y + card.height, `${name}: bảng tràn phía dưới`).toBeLessThanOrEqual(vp.height + 0.5);
  expect(card.x, `${name}: bảng tràn bên trái`).toBeGreaterThanOrEqual(-0.5);
  expect(card.x + card.width, `${name}: bảng tràn bên phải`).toBeLessThanOrEqual(vp.width + 0.5);
}

test.describe("Chơi dọc", () => {
  test("Cỡ nút: mặc định Vừa, đổi Nhỏ / Lớn trong Cài đặt, lưu lại", async ({ page }) => {
    const errors = await boot(page, undefined, { hud: true });
    await newGame(page);
    const sell = page.locator('[data-name="SellButton"]');
    const width = async () => (await sell.boundingBox())!.width;
    const u = 390 / 1080;
    expect(await G(page, "b.settings.value.hud")).toBe("m");
    expect(await width()).toBeCloseTo(278 * u * 0.86, 0);
    expect(await hudProblems(page)).toEqual([]);
    await page.screenshot({ path: shot("hud_vua_doc") });
    // nút bấm vẫn đủ lớn để chạm (≥ 44 px) ở cỡ Vừa
    for (const sel of ['[data-action="map"]', '[data-action="stall"]', '[data-action="decorate"]']) {
      const r = (await page.locator(sel).boundingBox())!;
      expect(Math.min(r.width, r.height), sel + " quá nhỏ để chạm").toBeGreaterThanOrEqual(44);
    }
    await page.locator('[data-action="settings"]').tap();
    const panel = page.locator('[data-name="SettingsPanel"]');
    await expect(panel.locator('[data-hud="m"]')).toHaveClass(/on/);
    await cardFits(page, "SettingsPanel");
    await panel.locator('[data-hud="l"]').tap();
    await expect(panel.locator('[data-hud="l"]')).toHaveClass(/on/);
    await panel.locator('[data-panel="close"]').tap();
    expect(await width()).toBeCloseTo(278 * u, 0);
    expect(await hudProblems(page)).toEqual([]);
    await page.locator('[data-action="settings"]').tap();
    await panel.locator('[data-hud="s"]').tap();
    await panel.locator('[data-panel="close"]').tap();
    expect(await width()).toBeCloseTo(278 * u * 0.74, 0);
    expect(await hudProblems(page)).toEqual([]);
    await page.screenshot({ path: shot("hud_nho_doc") });
    // bảng không đổi cỡ theo cỡ nút
    await page.locator('[data-action="stall"]').tap();
    await page.waitForTimeout(400); // chờ hiệu ứng mở bảng
    expect((await page.locator('[data-name="Stall"] .card').boundingBox())!.width).toBeCloseTo(860 * u, 0);
    await page.locator('[data-name="Stall"] .x').tap();
    // lưu qua lần mở sau
    await page.evaluate(() => sessionStorage.setItem("gpv.test.keep", "1"));
    await page.reload();
    await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
    expect(await G(page, "[b.settings.value.hud, getComputedStyle(document.documentElement).getPropertyValue('--hud').trim()]")).toEqual(["s", "0.74"]);
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

for (const [label, vw, vh] of [["điện thoại ngang 844×390", 844, 390], ["máy tính 1366×768", 1366, 768]] as const) {
  test.describe("Chơi ngang — " + label, () => {
    test.use({ viewport: { width: vw, height: vh }, deviceScaleFactor: vw > 1000 ? 1 : 3 }); // máy tính: 1x (máy test vẽ 3x ở cỡ này quá chậm)
    test("menu, HUD, khung nhìn phố, bảng và hội thoại đều vừa màn hình", async ({ page }) => {
      const errors = await boot(page, undefined, { hud: true });
      const tag = vw + "x" + vh;
      // --- menu chính ---
      const menu = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".menu .btn, .menu .logo")].map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, r.width]; }));
      expect(menu.length).toBeGreaterThanOrEqual(4);
      for (const [top, bottom, width] of menu) { expect(top).toBeGreaterThanOrEqual(0); expect(bottom).toBeLessThanOrEqual(vh + 0.5); expect(width).toBeGreaterThan(20); }
      expect(await page.evaluate(() => getComputedStyle(document.getElementById("rotate")!).display)).toBe("none");
      expect((await page.locator("#app").boundingBox())!.width).toBeCloseTo(vw, 0); // khung game phủ kín bề ngang
      await page.screenshot({ path: shot("ngang_menu_" + tag) });
      await newGame(page);

      // --- phố: nhìn rộng (gần hết chiều dài phố), không hở nền ---
      const cam = await G(page, "[w.landscape, w.camera.viewWidth, w.camera.worldWidth]");
      expect(cam[0]).toBe(true);
      expect(cam[1]).toBeGreaterThan(2000);
      expect(cam[1]).toBeLessThanOrEqual(cam[2] + 1);
      // chủ quầy và xe cà phê nằm trong màn hình, phía trên thanh dưới
      const me = await page.evaluate(() => { const w = (window as any).__gpv.world; const p = w.toScreen(w.player.c.wx, w.player.c.wy); const nav = document.querySelector(".bottom-nav")!.getBoundingClientRect(); return { x: p.x, y: p.y, navTop: nav.top }; });
      expect(me.x).toBeGreaterThan(0);
      expect(me.x).toBeLessThan(vw);
      expect(me.y, "Chủ quầy bị thanh dưới che").toBeLessThan(me.navTop);
      expect(me.y).toBeGreaterThan(vh * 0.3);

      // --- HUD: trong màn hình, không đè nhau, đủ lớn để chạm ---
      expect(await hudProblems(page)).toEqual([]);
      for (const sel of ['[data-action="map"]', '[data-action="stall"]', '[data-name="SellButton"]']) {
        const r = (await page.locator(sel).boundingBox())!;
        expect(Math.min(r.width, r.height), sel + " quá nhỏ để chạm").toBeGreaterThanOrEqual(vh <= 400 ? 36 : 44);
      }
      const joy = await page.evaluate(() => { const j = document.querySelector(".joystick")!.getBoundingClientRect(), n = document.querySelector(".bottom-nav")!.getBoundingClientRect(); return { overlap: j.right > n.left + 1 && j.left < n.right - 1 && j.bottom > n.top + 1, inside: j.left >= 0 && j.bottom <= window.innerHeight + 0.5 }; });
      expect(joy).toEqual({ overlap: false, inside: true });
      await page.screenshot({ path: shot("ngang_game_" + tag) });

      // --- các bảng đều vừa màn hình ---
      const panels: [string, string][] = [["Stall", "b.stallPanel.show()"], ["Ingredients", "b.ingredientsPanel.show()"], ["Upgrade", "b.upgradePanel.show()"], ["Decorate", "b.decoratePanel.show()"],
        ["QuestLog", "b.questLog.show()"], ["Journal", "b.journalPanel.show()"], ["Bag", "b.bagPanel.show('papers')"], ["Offices", "b.officesPanel.show()"], ["Reputation", "b.reputationPanel.show(s)"],
        ["Shop", "b.shopPanel.show()"], ["SettingsPanel", "b.settingsPanel.show(null)"]];
      for (const [name, open] of panels) {
        await G(page, `(${open}, 0)`);
        await expect(page.locator(`[data-name="${name}"]`)).toBeVisible();
        await page.waitForTimeout(260);
        await cardFits(page, name);
        if (name === "Bag") await page.screenshot({ path: shot("ngang_bang_" + tag) });
        await page.locator(`[data-name="${name}"] .x`).click();
        await expect(page.locator(`[data-name="${name}"]`)).toBeHidden();
      }
      // nút "Đóng" cuối bảng dài vẫn bấm tới được (cuộn trong bảng)
      await G(page, "(b.bagPanel.show('achievements'), 0)");
      await page.locator('[data-name="Bag"] [data-panel="close"]').scrollIntoViewIfNeeded();
      await page.locator('[data-name="Bag"] [data-panel="close"]').click();
      await expect(page.locator('[data-name="Bag"]')).toBeHidden();

      // --- hội thoại ---
      await G(page, `(void b.talk(L.get("coba")), 0)`);
      await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open);
      await G(page, "g.dialogue.advance()");
      await page.waitForTimeout(200);
      const dlg = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".dlg-box, .dlg-choice")].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
      expect(dlg.length).toBeGreaterThanOrEqual(2);
      for (const [l, t, r, bt] of dlg) { expect(l).toBeGreaterThanOrEqual(-0.5); expect(t, "Hội thoại tràn phía trên").toBeGreaterThanOrEqual(-0.5); expect(r).toBeLessThanOrEqual(vw + 0.5); expect(bt).toBeLessThanOrEqual(vh + 0.5); }
      await page.screenshot({ path: shot("ngang_hoithoai_" + tag) });
      await G(page, "g.dialogue.close()");
      await page.waitForTimeout(200);

      // --- chạm nút trên HUD vẫn mở đúng bảng; chạm vỉa hè thì chủ quầy đi ---
      await page.locator('[data-action="stall"]').click();
      await expect(page.locator('[data-name="Stall"]')).toBeVisible();
      await page.locator('[data-name="Stall"] .x').click();

      // --- xoay về dọc: bố cục dọc trở lại ---
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(700);
      expect(await G(page, "[w.landscape, Math.round(w.camera.viewWidth)]")).toEqual([false, 1600]);
      expect(await hudProblems(page)).toEqual([]);
      expect(errors, errors.join("\n")).toEqual([]);
    });
  });
}
