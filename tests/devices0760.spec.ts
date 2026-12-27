import { test, type Page } from "@playwright/test";
import { boot } from "./helpers";

// Bản 0.76.0: rà thêm các bảng chưa kiểm (Bản đồ, Mùa, Kế hoạch, Người phụ, Dạy nghề, Xe 2, Rang, Khách quen, Giấc mơ, Sổ ảnh, Lưu game, Đơn hàng) và màn mở đầu trên mọi iPhone, dọc và ngang.
const DEVICES: [string, number, number, number, number][] = [
  ["SE", 375, 667, 20, 0], ["11", 414, 896, 48, 34], ["12 mini", 375, 812, 50, 34], ["14", 390, 844, 47, 34], ["16 Pro Max", 440, 956, 62, 34],
];
const PANELS: [string, string][] = [
  ["Map", "b.mapPanel.show()"], ["Season", "b.seasonPanel.show()"], ["Plans", "b.plansPanel.show()"], ["Staff", "b.staffPanel.show()"],
  ["Mentor", "b.mentorPanel.show()"], ["Cart2", "b.cart2Panel.show()"], ["Roast", "b.roastPanel.show()"], ["Regulars", "b.regularsPanel.show()"],
  ["Dream", "b.dreamPanel.show()"], ["Album", "b.bagPanel.show('album')"], ["Saves", "b.savesPanel.show()"], ["Orders", "b.ordersPanel.show()"],
];
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, s = g.state.value; return ${fn}; })()`) as Promise<any>;

test.beforeEach(async ({}, info) => { test.skip(info.project.name !== "iPhone 15 (390x844@3)", "chỉ chạy dưới cấu hình iPhone 15"); });

for (const [name, pw, ph, pst, psb] of DEVICES) for (const land of [true, false]) {
  const [w, h, st, sb] = land ? [ph, pw, 0, Math.min(psb, 21)] : [pw, ph, pst, psb];
  test(`bảng bổ sung: iPhone ${name} ${land ? "ngang" : "dọc"} ${w}x${h}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await boot(page, { top: st, bottom: sb }, { hud: true, beginner: true });
    await page.locator('[data-menu="new"]').tap();
    await page.locator('[data-panel="start"]').tap();
    await page.waitForFunction(() => (window as any).__gpv.screen === "game");
    await page.waitForTimeout(600);
    const problems: string[] = [];
    for (const [pn, open] of PANELS) {
      try { await G(page, `(${open}, 0)`); } catch (e) { problems.push(`${pn}: lỗi mở (${String(e).slice(0, 60)})`); continue; }
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const cards = [...document.querySelectorAll<HTMLElement>("#ui .overlay .card, .overlay .card")].filter((c) => c.offsetParent !== null && getComputedStyle(c).visibility !== "hidden" && c.getBoundingClientRect().height > 20);
        const c = cards[cards.length - 1]; if (!c) return null;
        const b = c.getBoundingClientRect(), body = c.querySelector<HTMLElement>(".modal-body, .body");
        return { t: b.top, b: b.bottom, l: b.left, r: b.right, sw: Math.max(0, ...[...c.children].filter((k) => !k.matches(".head")).map((k) => k.getBoundingClientRect().right - b.right)),   /* dải ruy băng tiêu đề nhô ra hai bên là cố ý */ name: c.closest<HTMLElement>("[data-name]")?.dataset.name ?? "?", ob: body ? body.scrollWidth - body.clientWidth : 0 };
      });
      if (!r) { problems.push(`${pn}: không thấy bảng`); continue; }
      if (r.t < st - 0.5) problems.push(`${pn}(${r.name}): lấn tai thỏ (top ${Math.round(r.t)} < ${st})`);
      if (r.b > h - sb + 0.5) problems.push(`${pn}(${r.name}): lấn thanh Home (${Math.round(r.b)} > ${h - sb})`);
      if (r.l < -0.5 || r.r > w + 0.5) problems.push(`${pn}(${r.name}): tràn ngang`);
      if (r.sw > 1 || r.ob > 1) problems.push(`${pn}(${r.name}): nội dung tràn ngang ${Math.max(r.sw, r.ob)}px`);
      const x = page.locator(".overlay .x:visible").last();
      await x.click({ timeout: 2500 }).catch(() => problems.push(`${pn}: không bấm được ✕`));
      await page.waitForTimeout(220);
      await G(page, "(g.dialogue.state.open ? g.dialogue.close() : 0, 0)");
    }
    await ctx.close();
    if (problems.length) throw new Error([...new Set(problems)].join("\n"));
  });
}
