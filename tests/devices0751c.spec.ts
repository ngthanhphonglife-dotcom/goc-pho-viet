import { test, type Page } from "@playwright/test";
import { boot } from "./helpers";

// Bản 0.75.1: menu, hội thoại (dọc) và quầy pha + bảng (ngang) vừa mọi iPhone.
const DEVICES: [string, number, number, number, number][] = [
  ["SE", 375, 667, 20, 0], ["11", 414, 896, 48, 34], ["11 Pro", 375, 812, 44, 34], ["12 mini", 375, 812, 50, 34],
  ["14", 390, 844, 47, 34], ["16", 393, 852, 59, 34], ["16 Pro", 402, 874, 62, 34], ["16 Pro Max", 440, 956, 62, 34],
];
const G = (page: Page, fn: string) => page.evaluate(`(() => { const g = window.__gpv, b = g.boot, w = g.world, L = w.life, s = g.state.value; return ${fn}; })()`) as Promise<any>;
test.beforeEach(async ({}, info) => { test.skip(info.project.name !== "iPhone 15 (390x844@3)", "chỉ chạy dưới cấu hình iPhone 15"); });

for (const [name, pw, ph, st, sb] of DEVICES) {
  for (const land of [false, true]) {
    const [w, h] = land ? [ph, pw] : [pw, ph];
    const top = land ? 0 : st, bot = land ? Math.min(sb, 21) : sb;
    test(`menu/hội thoại/pha: iPhone ${name} ${land ? "ngang" : "dọc"} ${w}x${h}`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await boot(page, { top, bottom: bot }, { hud: true });
      const problems: string[] = [];
      const rects = (sel: string) => page.evaluate((s) => [...document.querySelectorAll<HTMLElement>(s)].filter((e) => e.offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return { c: e.className.toString().slice(0, 30), l: r.left, t: r.top, r: r.right, b: r.bottom }; }), sel);
      const check = (what: string, rs: { c: string; l: number; t: number; r: number; b: number }[], strict = true) => {
        for (const r of rs) {
          if (r.l < -0.5 || r.r > w + 0.5) problems.push(`${what} ${r.c}: tràn ngang`);
          if (r.t < top - 0.5 && strict) problems.push(`${what} ${r.c}: lấn tai thỏ (top ${Math.round(r.t)} < ${top})`);
          if (r.b > h - bot + 0.5 && strict) problems.push(`${what} ${r.c}: lấn thanh Home (${Math.round(r.b)} > ${h - bot})`);
        }
      };
      check("menu", await rects(".menu .btn, .menu .logo"));
      await page.locator('[data-menu="new"]').tap();
      await page.locator('[data-panel="start"]').tap();
      await page.waitForFunction(() => (window as any).__gpv.screen === "game");
      await page.waitForTimeout(600);
      // hội thoại có lựa chọn
      await G(page, `(void b.talk(L.get("coba")), 0)`);
      await page.waitForFunction(() => (window as any).__gpv.dialogue.state.open);
      await G(page, "g.dialogue.advance()");
      await page.waitForTimeout(250);
      check("hội thoại", await rects(".dlg-box, .dlg-choice"));
      await G(page, "g.dialogue.close()");
      await page.waitForTimeout(200);
      // quầy pha + bảng kết quả
      for (const id of ["den", "xoi"]) {
        await page.evaluate((id) => { const b = (window as any).__gpv.boot; b.brewPanel.show(b.biz.recipe(id), { look: "chunam", name: "Chú Năm" }); }, id);
        await page.waitForTimeout(350);
        const m = await page.evaluate(() => {
          const stage = document.querySelector<HTMLElement>(".brew-stage")!, desk = stage.querySelector<HTMLElement>(".brew-desk")!;
          const hint = stage.querySelector(".brew-hint")!.getBoundingClientRect(), sr = stage.getBoundingClientRect();
          return { over: desk.scrollHeight - desk.clientHeight, hintB: hint.bottom, hintT: hint.top, sw: document.scrollingElement!.scrollWidth - document.scrollingElement!.clientWidth, deco: stage.scrollWidth - stage.clientWidth, sl: sr.left, sr: sr.right };
        });
        if (m.over > 0) problems.push(`pha ${id}: bàn pha tràn ${m.over}px`);
        if (m.hintB > h - bot + 0.5) problems.push(`pha ${id}: gợi ý lấn thanh Home (${Math.round(m.hintB)} > ${h - bot})`);
        if (m.sw > 0) problems.push(`pha ${id}: trang cuộn ngang được ${m.sw}px`);
        if (m.deco > 4) problems.push(`pha ${id}: tràn ngang ${m.deco}px`);   // đầu ván kệ vẽ nhô ra vài điểm là cố ý, không có nút nào bị lệch
        const tools = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".brew-stage .bd-tool, .brew-stage .bs-cancel, .brew-stage .bs-help")].map((e) => { const r = e.getBoundingClientRect(); return { c: e.className.toString().slice(0, 30), l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
        check("pha", tools.filter((t) => t.r > 0 && t.b > 0), false);
        for (const t of tools) if (t.b > h - bot + 1 && t.t < h) problems.push(`pha ${id}: ${t.c} chạm đáy (${Math.round(t.b)} > ${h - bot})`);
        await page.locator(".bs-cancel").tap().catch(() => problems.push(`pha ${id}: không bấm được Huỷ`));
        await page.waitForTimeout(250);
      }
      await ctx.close();
      if (problems.length) throw new Error([...new Set(problems)].join("\n"));
    });
  }
}
