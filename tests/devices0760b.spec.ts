import { test } from "@playwright/test";
import { boot } from "./helpers";

// Bản 0.76.0: màn mở đầu (5 cảnh, chọn nhân vật, đặt tên xe) vừa màn hình trên mọi iPhone, dọc và ngang.
const DEVICES: [string, number, number, number, number][] = [
  ["SE", 375, 667, 20, 0], ["11", 414, 896, 48, 34], ["12 mini", 375, 812, 50, 34], ["14", 390, 844, 47, 34], ["16 Pro Max", 440, 956, 62, 34],
];
test.beforeEach(async ({}, info) => { test.skip(info.project.name !== "iPhone 15 (390x844@3)", "chỉ chạy dưới cấu hình iPhone 15"); });

for (const [name, pw, ph, pst, psb] of DEVICES) for (const land of [true, false]) {
  const [w, h, st, sb] = land ? [ph, pw, 0, Math.min(psb, 21)] : [pw, ph, pst, psb];
  test(`màn mở đầu: iPhone ${name} ${land ? "ngang" : "dọc"} ${w}x${h}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await boot(page, { top: st, bottom: sb }, { hud: true, prologue: true });
    await page.locator('[data-menu="new"]').tap();
    await page.locator('[data-panel="start"]').tap();
    const problems: string[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const info = await page.evaluate(() => {
        const o = document.querySelector<HTMLElement>('[data-name="Prologue"]');
        if (!o || o.getBoundingClientRect().height < 10 || getComputedStyle(o).display === "none") return null;
        const q = (s: string) => { const e = o.querySelector<HTMLElement>(s); if (!e || e.offsetParent === null) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; };
        return { scene: o.dataset.scene ?? "?", card: q(".pro-card"), next: q(".pro-next"), skip: q(".pro-skip"), art: q(".pro-artbox"), text: q(".pro-text"), over: (() => { const c = o.querySelector<HTMLElement>(".pro-card"); return c ? c.scrollHeight - c.clientHeight : 0; })(), choices: [...o.querySelectorAll<HTMLElement>(".pro-choices button")].filter((e) => e.offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; }) };
      });
      if (!info) { if (i > 3) break; await page.waitForTimeout(300); continue; }
      const key = `${info.scene}`;
      const chk = (what: string, r: { t: number; b: number; l: number; r: number } | null) => {
        if (!r) return;
        if (r.l < -0.5 || r.r > w + 0.5) problems.push(`${key} ${what}: tràn ngang`);
        if (r.t < st - 0.5) problems.push(`${key} ${what}: lấn tai thỏ (${Math.round(r.t)} < ${st})`);
        if (r.b > h - sb + 0.5) problems.push(`${key} ${what}: lấn thanh Home (${Math.round(r.b)} > ${h - sb})`);
      };
      chk("card", info.card); chk("nút Tiếp", info.next); chk("Bỏ qua", info.skip);
      for (const c of info.choices) chk("lựa chọn", c);
      if (info.over > 1) problems.push(`${key}: thẻ tràn dọc ${info.over}px`);
      seen.add(key);
      const choice = page.locator('[data-name="Prologue"] .pro-choices button:visible').first();
      if (await choice.count()) await choice.tap({ timeout: 2000 }).catch(() => problems.push(`${key}: không bấm được lựa chọn`));
      else await page.locator('[data-name="Prologue"] .pro-next:visible').tap({ timeout: 2000 }).catch(() => problems.push(`${key}: không bấm được Tiếp`));
      await page.waitForTimeout(250);
    }
    if (seen.size < 3) problems.push(`chỉ thấy ${seen.size} cảnh: ${[...seen].join(",")}`);
    await ctx.close();
    if (problems.length) throw new Error([...new Set(problems)].join("\n"));
  });
}
