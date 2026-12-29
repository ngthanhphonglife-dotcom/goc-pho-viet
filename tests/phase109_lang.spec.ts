import { expect, test, type Page } from "@playwright/test";
import { readFileSync, mkdirSync } from "node:fs";
import { boot, type Safe } from "./helpers";

// PHASE 109 — sáu ngôn ngữ: Việt, Anh, Nhật, Hàn, Pháp, Đức.
const OUT = process.env.LANG_SHOTS;   // đặt thư mục để lưu ảnh từng bảng
if (OUT) mkdirSync(OUT, { recursive: true });
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, t = g.time, st = g.state, s = g.state.value;
  const H = (h, m = 0) => h * 60 + m; return ${fn}; })()`) as Promise<any>;
const NEW: Record<string, string> = { ja: "はじめから", ko: "새 게임", fr: "Nouvelle partie", de: "Neues Spiel" };
const LOCALE: Record<string, string> = { ja: "ja-JP", ko: "ko-KR", fr: "fr-FR", de: "de-DE" };

/** Chữ bị cắt: phần tử không cho xuống dòng hoặc giấu phần tràn mà nội dung rộng hơn khung. */
const cut = (page: Page, sel: string) => page.evaluate((q) => {
  const out: string[] = [];
  for (const root of document.querySelectorAll(q)) for (const e of root.querySelectorAll<HTMLElement>("*")) {
    if (!e.offsetParent || !e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim())) continue;
    const c = getComputedStyle(e), r = document.createRange(); r.selectNodeContents(e);
    const b = r.getBoundingClientRect(), o = e.getBoundingClientRect();
    let bad = c.overflowX !== "visible" ? e.scrollWidth > e.clientWidth + 1 : c.display !== "inline" && b.width > o.width - parseFloat(c.borderLeftWidth) / 2 - parseFloat(c.borderRightWidth) / 2 + 1;
    for (let a = e.parentElement; !bad && a && a !== root.parentElement; a = a.parentElement) { const q = a.getBoundingClientRect(); bad = getComputedStyle(a).overflowX !== "visible" && (b.right > q.right + 1 || b.left < q.left - 1); }
    if (bad) out.push(e.className + ": " + e.textContent!.trim().slice(0, 50));
  }
  return [...new Set(out)];
}, sel);

for (const lang of ["ja", "ko", "fr", "de"] as const) test.describe(lang, () => {
  test.use({ locale: LOCALE[lang] });
  test(`Phase 109: ${lang} — tự nhận theo máy, menu, HUD, các bảng, hội thoại`, async ({ page }, info) => {
    const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true, zones: true, basicSettings: true } as any);
    const snap = async (n: string) => { if (OUT) await page.screenshot({ path: `${OUT}/${lang}_${info.project.name.replace(/[^\w]+/g, "_")}_${n}.png` }); };
    const clipped: string[] = [];
    expect(await G(page, "[g.getLang(), document.documentElement.lang, b.settings.value.lang]")).toEqual([lang, lang, lang]);
    await expect(page.locator('[data-menu="new"]')).toContainText(NEW[lang]);
    await snap("00_menu");
    clipped.push(...await cut(page, "#screens"));

    // mọi câu gốc trong tệp dịch đều ra đúng thứ tiếng (không rơi về tiếng Việt hay tiếng Anh)
    const dict = JSON.parse(readFileSync(`src/i18n/${lang}.json`, "utf8")) as Record<string, string>;
    const plain = Object.keys(dict).filter((k) => !/\{\d\}/.test(k));
    const same: string[] = await page.evaluate((ks) => ks.filter((k) => (window as any).__gpv.tr(k) === k), plain.filter((k) => dict[k] !== k));
    expect(same.filter((k) => !/^[\d+\s.đK%/:★♥–-]+$/.test(k)), "không dịch được").toEqual([]);
    if (lang === "ko") {
      const left: string[] = await page.evaluate((ks) => ks.map((k) => (window as any).__gpv.tr(k)).filter((v) => /을\(를\)|이\(가\)|은\(는\)|와\(과\)|\(으\)로|\(이\)/.test(v)), Object.keys(dict).map((k) => k.replace(/\{(\d)\}/g, "Lan")));
      expect(left).toEqual([]);
    }

    await page.locator('[data-menu="new"]').tap();
    await page.waitForTimeout(400);
    await snap("01_new");
    clipped.push(...await cut(page, '[data-name="NewGamePanel"]'));
    await page.locator('[data-panel="start"]').tap();
    await page.waitForFunction(() => (window as any).__gpv.screen === "game");
    await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy, null, { timeout: 15_000 });
    await page.waitForTimeout(700);
    await snap("02_hud");
    clipped.push(...await cut(page, "#ui"));

    await G(page, "(st.update({ reputation: 170, repLevel: 4, money: 3_000_000 }), b.applyZones(), t.set(5, H(9)), b.applySeason(), 0)");
    const open: [string, string][] = [
      ["stall", `document.querySelector('[data-action="stall"]').click()`], ["ingredients", `document.querySelector('[data-action="ingredients"]').click()`],
      ["upgrade", `document.querySelector('[data-action="upgrade"]').click()`], ["decorate", `document.querySelector('[data-action="decorate"]').click()`],
      ["quests", `document.querySelector('[data-action="quests"]').click()`], ["map", `document.querySelector('[data-action="map"]').click()`],
      ["weather", `document.querySelector('[data-action="weather"]').click()`], ["settings", `document.querySelector('[data-action="settings"]').click()`],
      ["bag", `document.querySelector('[data-action="inventory"]').click()`], ["season", `document.querySelector('[data-name="CalendarPanel"]').click()`],
      ["reputation", "b.reputationPanel.show(s)"], ["offices", "b.officesPanel.show()"], ["shop", "b.shopPanel.show()"], ["orders", "b.ordersPanel.show()"],
      ["brew", "b.brewPanel.show(b.biz.recipe('den'))"],
    ];
    for (const [n, js] of open) {
      await G(page, `(${js}, 0)`);
      await page.waitForTimeout(450);
      await snap("1_" + n);
      clipped.push(...(await cut(page, ".overlay.modal.open")).map((x) => n + " · " + x));
      if (n === "bag") for (const tab of await page.locator('[data-name="Bag"] .seg-btn').all()) { await tab.tap(); await page.waitForTimeout(200); await snap("1_bag_" + (await tab.getAttribute("data-tab") ?? "x")); }
      if (n === "brew") await page.locator('[data-name="Brew"] [data-panel="cancel"]').tap();
      for (let i = 0; i < 6; i++) { if (!(await page.locator(".overlay.modal.open").count())) break; await page.keyboard.press("Escape"); await page.waitForTimeout(350); }
    }
    await G(page, "(b.talk(w.life.get('chutu')), 0)");
    await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open, null, { timeout: 15_000 });
    await G(page, "g.dialogue.advance()");
    await page.waitForTimeout(300);
    await snap("2_dialogue");
    const d = await G(page, "g.dialogue.state");
    expect(d.speaker).not.toBe("Chú Tư");
    expect(d.text).not.toContain("sửa xe");

    if (OUT && clipped.length) console.log(lang, [...new Set(clipped)]);
    expect(await G(page, "[...g.untranslated]"), "còn tiếng Việt").toEqual([]);
    expect(await G(page, "[...g.fallbacks]"), "còn dùng tạm tiếng Anh").toEqual([]);
    expect([...new Set(clipped)], "chữ bị cắt").toEqual([]);
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

for (const lang of ["ja", "ko", "fr", "de"] as const) test.describe(lang + " về sau", () => {
  test.use({ locale: LOCALE[lang] });
  test(`Phase 109: ${lang} giai đoạn sau — chuỗi quán, người phụ, tiền, luật, chuyện dài, trong quán, tổng kết ngày`, async ({ page }, info) => {
    const errors = await boot(page, info.project.metadata?.safe as Safe, { seasons: true, zones: true, basicSettings: true, dream: true, vips: true, debt: true, law: true, roles: true, arcs: true, fair: true } as any);
    const snap = async (n: string) => { if (OUT) await page.screenshot({ path: `${OUT}/${lang}_${info.project.name.replace(/[^\w]+/g, "_")}_${n}.png` }); };
    const clipped: string[] = [];
    await page.locator('[data-menu="new"]').tap();
    await page.locator('[data-panel="start"]').tap();
    await page.waitForFunction(() => (window as any).__gpv.screen === "game" && !(window as any).__gpv.boot.fader.busy);
    await G(page, `(() => { st.update((d) => { d.money = 90_000_000; d.reputation = 900; d.repLevel = 7; d.upgrades = { canopy: 2, machine: 2, menu: 2, seats: 2 }; d.tips = ["Counter"]; d.cafe = { owned: ["pastry"], waiter: true };
      d.dream = { stage: "open", signed: 1, opened: 1, paidWeek: 1, ended: true }; for (const k of Object.keys(d.stock)) d.stock[k] = 600; }); t.forced = "sunny"; b.applyZones(); t.set(5, 9 * 60); })()`);
    for (const n of ["chainPanel", "staffPanel", "plansPanel", "cart2Panel", "debtPanel", "lawPanel", "rolesPanel", "arcsPanel", "journalPanel", "mentorPanel", "brandPanel", "roomPanel", "chillPanel", "fairPanel", "dreamPanel", "rivalPanel", "cafePanel", "specialsPanel", "savesPanel", "wholesalePanel", "roastPanel", "quizPanel", "albumPanel"]) {
      const ok = await G(page, `(() => { try { const p = b.${n}; if (!p) return false; void Promise.resolve(p.show()).catch(() => {}); return true; } catch { return false; } })()`);
      if (!ok) continue;
      await page.waitForTimeout(400);
      if (!(await page.locator(".overlay.modal.open").count())) continue;
      await snap("3_" + n);
      clipped.push(...(await cut(page, ".overlay.modal.open")).map((x) => n + " · " + x));
      for (let i = 0; i < 6; i++) { if (!(await page.locator(".overlay.modal.open").count())) break; await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
      await G(page, `(() => { const p = b.${n}; if (p.isOpen) p.close(); return 0; })()`);
    }
    await G(page, "(void b.enterCafe(), 0)");
    await page.waitForFunction(() => (window as any).__gpv.boot.counterPanel.isOpen, null, { timeout: 30_000 });
    await page.waitForTimeout(3500);
    await snap("4_counter");
    clipped.push(...(await cut(page, ".ct-root, .counter")).map((x) => "counter · " + x));
    await G(page, "(b.counterPanel.close?.(), void b.summaryPanel.show(s, false), 0)");
    await page.waitForTimeout(900);
    await snap("5_summary");
    clipped.push(...(await cut(page, ".overlay.modal.open")).map((x) => "summary · " + x));
    if (OUT && clipped.length) console.log(lang, [...new Set(clipped)]);
    expect(await G(page, "[...g.untranslated]"), "còn tiếng Việt").toEqual([]);
    expect(await G(page, "[...g.fallbacks]"), "còn dùng tạm tiếng Anh").toEqual([]);
    expect([...new Set(clipped)], "chữ bị cắt").toEqual([]);
    expect(errors, errors.join("\n")).toEqual([]);
  });
});

test.describe("chọn ngôn ngữ theo máy", () => {
  for (const [locale, timezoneId, want] of [["en-US", "America/New_York", "en"], ["en-US", "Asia/Ho_Chi_Minh", "vi"], ["vi-VN", "Asia/Ho_Chi_Minh", "vi"], ["es-ES", "Europe/Madrid", "en"]] as const) {
    test.describe(locale + " " + timezoneId, () => {
      test.use({ locale, timezoneId });
      test(`→ ${want}`, async ({ page }) => {
        await boot(page);
        expect(await G(page, "g.getLang()")).toBe(want);
      });
    });
  }
});
