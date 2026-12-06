import { test, type Page } from "@playwright/test";
import { boot } from "./helpers";

// Bản 0.75.1: HUD và các bảng vừa màn hình trên mọi iPhone từ SE tới 16 Pro Max (dọc), cỡ nút mặc định.
const DEVICES: [string, number, number, number, number][] = [
  ["SE", 375, 667, 20, 0], ["11", 414, 896, 48, 34], ["11 Pro", 375, 812, 44, 34], ["12 mini", 375, 812, 50, 34],
  ["14", 390, 844, 47, 34], ["16", 393, 852, 59, 34], ["16 Pro", 402, 874, 62, 34], ["16 Pro Max", 440, 956, 62, 34],
];
const HUD = ['.calendar', ".weather", ".money", ".reputation", ".settings-btn", ".quest", '[data-action="map"]', '[data-action="quests"]', '[data-action="inventory"]', '[data-action="shop"]', ".bottom-nav"];
const PANELS: [string, string][] = [["Stall", "b.stallPanel.show()"], ["Ingredients", "b.ingredientsPanel.show()"], ["Upgrade", "b.upgradePanel.show()"], ["Decorate", "b.decoratePanel.show()"],
  ["QuestLog", "b.questLog.show()"], ["Journal", "b.journalPanel.show()"], ["Bag", "b.bagPanel.show('papers')"], ["Offices", "b.officesPanel.show()"], ["Reputation", "b.reputationPanel.show(s)"],
  ["Shop", "b.shopPanel.show()"], ["SettingsPanel", "b.settingsPanel.show(null)"]];
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, s = g.state.value; return ${fn}; })()`) as Promise<any>;

test.beforeEach(async ({}, info) => { test.skip(info.project.name !== "iPhone 15 (390x844@3)", "chỉ chạy dưới cấu hình iPhone 15"); });

for (const [name, w, h, st, sb] of DEVICES) {
  test(`HUD + bảng: iPhone ${name} ${w}x${h}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await boot(page, { top: st, bottom: sb }, { hud: true });
    await page.locator('[data-menu="new"]').tap();
    await page.locator('[data-panel="start"]').tap();
    await page.waitForFunction(() => (window as any).__gpv.screen === "game");
    await page.waitForTimeout(600);
    const problems: string[] = [];
    problems.push(...(await page.evaluate(([sels, sb, st]) => {
      const vw = innerWidth, vh = innerHeight, out: string[] = [];
      const boxes = (sels as string[]).map((s) => { const e = document.querySelector<HTMLElement>("#ui " + s); return e ? { s, r: e.getBoundingClientRect() } : null; }).filter(Boolean) as { s: string; r: DOMRect }[];
      if (boxes.length !== sels.length) out.push("thiếu khối HUD " + boxes.length + "/" + sels.length);
      for (const { s, r } of boxes) {
        if (r.left < -0.5 || r.top < -0.5 || r.right > vw + 0.5 || r.bottom > vh + 0.5) out.push(`${s} tràn màn hình`);
        if (s === ".bottom-nav" && r.bottom > vh - (sb as number) + 0.5) out.push(`${s} lấn thanh Home (${Math.round(r.bottom)} > ${vh - (sb as number)})`);
        if (r.top < (st as number) - 0.5 && s !== ".bottom-nav") out.push(`${s} lấn tai thỏ (top ${Math.round(r.top)} < ${st})`);
      }
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].r, b = boxes[j].r;
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(`${boxes[i].s} đè ${boxes[j].s}`);
      }
      return out;
    }, [HUD, sb, st] as any)));
    for (const [pn, open] of PANELS) {
      await G(page, `(${open}, 0)`);
      await page.waitForTimeout(280);
      const r = await page.evaluate((n) => {
        const c = document.querySelector<HTMLElement>(`[data-name="${n}"] .card`); if (!c) return null;
        const b = c.getBoundingClientRect(), x = document.querySelector<HTMLElement>(`[data-name="${n}"] .x`)?.getBoundingClientRect();
        return { t: b.top, b: b.bottom, l: b.left, r: b.right, xt: x?.top ?? 0, xb: x?.bottom ?? 0, xr: x?.right ?? 0, vw: innerWidth, vh: innerHeight };
      }, pn);
      if (!r) problems.push(`${pn}: không mở`);
      else {
        if (r.t < st - 0.5) problems.push(`${pn}: bảng lấn tai thỏ (top ${Math.round(r.t)} < ${st})`);
        if (r.b > h - sb + 0.5) problems.push(`${pn}: bảng lấn thanh Home (${Math.round(r.b)} > ${h - sb})`);
        if (r.l < -0.5 || r.r > w + 0.5) problems.push(`${pn}: bảng tràn ngang`);
        if (r.xt < st - 0.5 || r.xr > w + 0.5) problems.push(`${pn}: nút đóng ✕ ngoài vùng an toàn`);
      }
      await page.locator(`[data-name="${pn}"] .x`).click({ timeout: 3000 }).catch(() => problems.push(`${pn}: không bấm được ✕`));
      await page.waitForTimeout(220);
    }
    await ctx.close();
    if (problems.length) throw new Error(problems.join("\n"));
  });
}
